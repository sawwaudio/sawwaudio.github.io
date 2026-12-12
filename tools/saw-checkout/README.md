# saw Stripe Checkout

GitHub Pages は商品カートを表示し、Cloudflare Worker が Checkout Session を生成する。金額・国内送料は `saw/data/` から生成する。カードと配送先の入力は Stripe 上で行う。署名付きの Webhook で支払い状態を D1 に反映する。配送先などの購入者情報は Stripe Dashboard の対象セッションで確認できる。

## Sandbox

1. saw の Stripe Sandbox と Cloudflare D1 を作成する。Sandbox 用 Worker/D1 は既存の SAE・本番環境とは異なる名前を使う。
2. `wrangler.example.jsonc` を作業用に複製し、D1の ID と検証サイトの URL を指定する。URL は HTTPS の `/saw/` まで含める。
3. `npx wrangler d1 migrations apply saw-orders-sandbox --remote --config <設定ファイル>` で初期化する。テスト用制限付きキー（Checkout Sessions の書き込み権限）を `wrangler secret put STRIPE_SECRET_KEY`、Stripe Workbench のイベント送信先の署名シークレットを `wrangler secret put STRIPE_WEBHOOK_SECRET` で登録する。いずれも同じ設定ファイルに対して実行する。
4. Workerをデプロイする。Stripe Workbenchで Worker の `/webhook` に `checkout.session.completed`、`checkout.session.async_payment_succeeded`、`checkout.session.async_payment_failed`、`checkout.session.expired` を配信する。
5. ヤードムと香水を同じカートに入れ、送料が注文につき1回分であることを確認する。検証用チェックアウトで `SAW_SANDBOX_CHECKOUT_URL=https://<sandbox-worker> python3 tools/build_saw.py` を実行してから、手順2のHTTPS検証サイトへ配置する。通常のビルドは試算カートを生成する。検証サイトで注文を作成し、Stripeのテストカードで完了・取消を試す。Workbenchの成功配信と D1 の `paid` を照合する。同じWebhookを再送しても状態が戻らないことを確認する。支払い確認前に出荷しない。

```sh
python3 tools/build_saw.py
python3 -B tools/check_saw_preview.py
node --test tools/saw-checkout/worker.test.mjs
```

## 本番切替

### 1. Cloudflare Worker と D1

リポジトリのルートで `python3 tools/build_saw.py` を実行し、税込設定を含む `worker.js` を生成する。以下の Wrangler 操作は `tools/saw-checkout/` で行う。Node.js と npm を使う。

```sh
cd tools/saw-checkout
npx wrangler login
npx wrangler d1 create saw-orders-live
cp wrangler.example.jsonc wrangler.live.jsonc
```

`wrangler.live.jsonc` に次の値を設定する。

| 項目 | 設定値 |
| --- | --- |
| `name` | `saw-checkout-live` |
| `vars.SITE_URL` | `https://sawwaudio.github.io/saw/` |
| `vars.CHECKOUT_MODE` | `live` |
| `vars.ORDER_MAIL_FROM` | Resendで認証したドメインの送信元。例 `saw <orders@mail.your-domain.example>` |
| `d1_databases[0].binding` | `ORDERS` |
| `d1_databases[0].database_name` | `saw-orders-live` |
| `d1_databases[0].database_id` | D1作成時に出力されたID |
| `migrations_dir` | `migrations` |
| `triggers.crons` | `["*/5 * * * *"]` |

```sh
npx wrangler d1 migrations apply saw-orders-live --remote --config wrangler.live.jsonc
npx wrangler deploy --config wrangler.live.jsonc
```

デプロイ時に出るWorkerのHTTPS URLを控える。公開サイトのURLとWorkerのURLは別。公開カートとの接続は手順4で行う。

### 2. Stripe 本番とWebhook

既存のsaw用Stripeアカウントの本番モードで、専用の制限付きAPIキーを作る。Checkout Sessionsの読み書き、Payment Intents・Chargesの読み取りが必要。WorkbenchのWebhook送信先には、WorkerのURLに `/webhook` を付けて指定する。

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`

```sh
npx wrangler secret put STRIPE_SECRET_KEY --config wrangler.live.jsonc
npx wrangler secret put STRIPE_WEBHOOK_SECRET --config wrangler.live.jsonc
```

各コマンドの入力欄に対応するキーを入力する。Webhookの署名シークレットは該当送信先の `whsec_…` を使う。キーの値をGit、設定ファイル、チャットに記載しない。

### 3. Resend 購入確認メール

ResendのDomainsで、自分がDNSを管理できる送信ドメインまたはサブドメインを追加する。Resendが表示するDNSレコードを追加し、Verifiedを確認する。ResendのAPI Keysで送信専用キーを作り、Workerへ登録する。

```sh
npx wrangler secret put RESEND_API_KEY --config wrangler.live.jsonc
```

`ORDER_MAIL_FROM` のメールアドレスを認証済みドメインに合わせる。値を変えた場合は再デプロイする。Sandboxで送信する場合だけ `ORDER_MAIL_TEST_TO` をテスト受信箱に設定する。

### 4. 公開カートへ接続

商品マスターのすべての公開SKUについて、税込の価格と照合済みの原料・容量が揃っていることを確認する。Stripeは承認済みの税込価格と国内送料500円を使う。D1とWebhookの接続・メール送信設定を揃えたら、WorkerのHTTPS URLを `saw/data/site.json` の `sales.checkoutEndpoint` に登録し、`tools/build_saw.py` の `SALES_ENABLED` を有効にして再生成する。Workerのキーはサイト側に渡さない。

Sandboxで「支払い済み」「Webhook成功」「確認メールと領収書リンク」を確認してから本番を開く。出荷と返金はStripe Dashboardと既存業務で扱う。D1の状態は注文照会用。

## 購入確認メールとStripe領収書

支払い成功のWebhookで、注文と送信待ちをD1に記録する。5分ごとのWorker Cronが、Stripeで確認した購入明細・送料・合計・領収書リンクを1通にまとめて送る。カード情報・住所・メールアドレスはD1に保存しない。Stripe領収書は決済の受領証であり、適格請求書の発行設定は含まない。

- D1のマイグレーションをWorkerのデプロイ前に適用し、設定例の `triggers.crons` を有効にする。
- Resendで送信ドメインを認証し、送信専用の `RESEND_API_KEY` をWorkerのSecretsに登録する。認証済み送信元を `ORDER_MAIL_FROM` に設定する。
- Stripeの制限付きキーにはCheckout Sessionsの読み書きと、領収書取得用のPayment Intents・Chargesの読み取り権限を付ける。
- Sandboxは `ORDER_MAIL_TEST_TO` で指定した受信箱にだけ送る。この設定なしでは送信処理を実行しない。本番ではCheckoutで購入者が入力したメールアドレスに送る。
- 送信が一時的に失敗した場合は自動で再試行する。Resendの重複防止が有効な時間内で解決しない注文は `order_emails` の `needs_review` で確認し、Resendの送信履歴を照合する。
- 領収書は購入確認メールのリンクから取得できる。Stripe Dashboardの「成功した決済」メールを別途有効にすると、Stripeからも領収書メールが届く。
