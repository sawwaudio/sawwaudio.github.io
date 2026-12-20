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

全商品の税込価格・原料と、香水の容量が確認済みであることを確認する。ヤードムは使用目安を掲載する。Stripeは承認済みの税込価格と国内送料500円を使う。D1とWebhookの接続・メール送信設定を揃えたら、WorkerのHTTPS URLを `saw/data/site.json` の `sales.checkoutEndpoint` に登録し、`tools/build_saw.py` の `SALES_ENABLED` を有効にして再生成する。Workerのキーはサイト側に渡さない。

Sandboxで「支払い済み」「Webhook成功」「確認メールと領収書リンク」を確認してから本番を開く。出荷と返金はStripe Dashboardと既存業務で扱う。D1の状態は注文照会用。

## 購入確認メールとStripe領収書

支払い成功のWebhookで、注文と送信待ちをD1に記録する。5分ごとのWorker Cronが、Stripeで確認した購入明細・送料・合計・領収書リンクを1通にまとめて送る。カード情報・住所・メールアドレスはD1に保存しない。Stripe領収書は決済の受領証であり、適格請求書の発行設定は含まない。

- D1のマイグレーションをWorkerのデプロイ前に適用し、設定例の `triggers.crons` を有効にする。
- Resendで送信ドメインを認証し、送信専用の `RESEND_API_KEY` をWorkerのSecretsに登録する。認証済み送信元を `ORDER_MAIL_FROM` に設定する。
- Stripeの制限付きキーにはCheckout Sessionsの読み書きと、領収書取得用のPayment Intents・Chargesの読み取り権限を付ける。
- Sandboxは `ORDER_MAIL_TEST_TO` で指定した受信箱にだけ送る。この設定なしでは送信処理を実行しない。本番ではCheckoutで購入者が入力したメールアドレスに送る。
- 送信が一時的に失敗した場合は自動で再試行する。Resendの重複防止が有効な時間内で解決しない注文は `order_emails` の `needs_review` で確認し、Resendの送信履歴を照合する。
- 領収書は購入確認メールのリンクから取得できる。Stripe Dashboardの「成功した決済」メールを別途有効にすると、Stripeからも領収書メールが届く。

## saww の曲の販売（デジタル）

`/saww/sae-20261218/store/` の購入ボタンも、この Worker を使う（`music.mjs`）。saw の商品と同じ Stripe アカウント・D1・メールで、注文は `orders.shop = 'saww-music'` で分ける。配送はなく、ドル建て（`album.json` の `sale.currency`）。

- 金額と曲目：`saww/sae-20261218/album.json` の `sale`（`album` / `track` は最小単位。USD はセント）。`python3 tools/build_saw.py` が `worker.js` に書き込む。画面の金額（US$10 / US$1）と一致することを `check_saw_preview.py` が確かめる。
- 流れ：購入ページ → `POST /music` → Stripe Checkout（メールアドレスは Stripe が聞く）→ Webhook で `paid` → 購入完了画面が `GET /music/status` でダウンロードを表示 → cron が同じリンクを自動メールで送る（件名「【saww】SAE 2026.12.18 のダウンロード / Your download」、日本語と英語）→ `GET /download?t=…` が R2 から音源を返す。
- 方針（オーナー決定 2026-12-19）：**税込**（`tax_behavior: inclusive`）、**返品不可**（決済画面・購入ページ・メール・特商法の表記に明記）、**ダウンロードのリンクは期限も回数の制限もなし**。
- ダウンロードのリンク：注文・曲・形式を HMAC で署名。支払いが取り消された注文のリンクは使えない。回数は `downloads` 表に記録だけする（リンクが広く出回っていないかの確認用。途中からの再開は数えない）。

### 準備（Sandbox → 本番の順に）

1. D1 に `migrations/0003_music.sql` を適用する（`orders.shop` 列と `downloads` 表）。**この Worker をデプロイする前に**適用する。
2. R2 のバケットを作り、Worker の `MUSIC` に割り当てる（`wrangler.example.jsonc` の `r2_buckets`）。音源の置き場所：

   | 購入 | R2 のキー | 保存されるファイル名 |
   | --- | --- | --- |
   | アルバム WAV | `sae-20261218/album-wav.zip` | `saww audio ecosystem - SAE 2026.12.18 (WAV).zip` |
   | アルバム AIFF | `sae-20261218/album-aiff.zip` | `saww audio ecosystem - SAE 2026.12.18 (AIFF).zip` |
   | 1曲 WAV | `sae-20261218/wav/07.wav`（01〜15） | `07 Tidal Semaphore.wav` |
   | 1曲 AIFF | `sae-20261218/aiff/07.aiff`（01〜15） | `07 Tidal Semaphore.aiff` |

   `npx wrangler r2 object put saww-music-sandbox/sae-20261218/album-wav.zip --file <ZIP> --remote` のように置く。置かれていない音源のリンクは「音源を準備しています」と返す。
3. `npx wrangler secret put DOWNLOAD_SECRET`（32文字以上のランダムな文字列。変えると発行済みのリンクが使えなくなる）。
4. `vars.DOWNLOAD_URL` に、この Worker の公開URL（末尾 `/`）を入れる。メールのリンクに使う。送信元を saw と分けたいときは `vars.MUSIC_MAIL_FROM`（Resend で認証したドメイン）。
5. 検証：`SAW_SANDBOX_CHECKOUT_URL=https://<sandbox-worker> python3 tools/sae_album_nav.py` で購入ページに検証用の決済先を入れ、HTTPS の検証サイトで、アルバムと1曲をテストカードで購入する。購入完了画面とメール（`ORDER_MAIL_TEST_TO`）のリンクから保存できること、キャンセルで料金がかからないことを確かめる。通常のビルドに戻すと購入ボタンは押せなくなる。

### 販売開始

`album.json` の `sale.enabled` を `true` にし、`saw/data/site.json` の `sales.checkoutEndpoint` に本番 Worker の URL が入っていることを確かめて、`python3 tools/build_saw.py && python3 tools/sae_album_nav.py` を実行してコミットする。本番の Worker は `sale.enabled` が `true` の作品しか売らない（`not_on_sale`）。`checkoutEndpoint` を入れても、saw の商品カートは `build_saw.py` の `SALES_ENABLED` が `True` になるまで開かない。

```sh
node --test tools/saw-checkout/worker.test.mjs tools/saw-checkout/music.test.mjs
```
