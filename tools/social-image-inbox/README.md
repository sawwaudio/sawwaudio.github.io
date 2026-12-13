# Instagram 投稿画像の受け取り

このWorkerは、スマートフォンから投稿順にJPEG・PNGを1〜10枚送るための受け取りページです。各画像は8 MBまでです。受け取ったファイルの内容や順番を保ったまま投稿ツールに渡せます。

## 本番サービス

- Workerは `saw-social-image-inbox`。D1は `saw-social-images`。
- セッションの有効期限は発行から24時間。期限後は読み書きが止まり、定期処理で画像データを削除します。
- 受け取りURLを知っている人だけが画像を送れます。別に発行される画像の取得URLは投稿ツールにだけ渡します。リンク発行結果は運用担当で管理します。
- Workerは画像の受け取り専用です。Instagramへの公開は、画像・投稿先・本文を確認して承認を得たあとに行います。

## 使い方

`wrangler.example.jsonc` から本番用の `wrangler.json` を作成し、実際のD1 IDを設定します。Wranglerは接続済みのCloudflareアカウントで使います。

```sh
npx wrangler d1 migrations apply saw-social-images --remote --config wrangler.json
npx wrangler deploy --config wrangler.json
```

2枚の例。URLを発行するときは同じ構成ファイルを使います。

```sh
python3 manage.py --config wrangler.json issue https://saw-social-image-inbox.saw-checkout.workers.dev 2
```

1. `upload_url` を投稿担当者と共有します。画面では投稿順に画像を選び、「送る」を1回押します。
2. `media_urls` を順番どおりに確認し、画像と投稿先・本文の承認後にアップロードします。
3. 公開を確認したら `python3 manage.py --config wrangler.json close <batch_id>` で、受け取りを終了し画像を削除します。
