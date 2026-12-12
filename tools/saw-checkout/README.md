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

オーナー確認後に Stripe の税区分・商品ラベルと現物を照合する。税込の金額として承認された商品価格、国内送料500円を使用する。別 Worker/D1、専用の本番用制限付きキーと本番署名シークレットを用意し、Webhookの配信を確認する。本番 Worker の URL を `saw/data/site.json` の `sales.checkoutEndpoint` に反映し、`SALES_ENABLED` を有効にしてサイトを再生成する。Worker は税込設定が確認されるまで本番キーを受け付けない。

出荷と返金はStripe Dashboardと既存業務で対応する。D1の状態は注文照会用で、出荷指示には使用しない。
