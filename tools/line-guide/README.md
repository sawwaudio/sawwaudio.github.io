# saw 公式LINEの自動案内

[友だち追加](https://lin.ee/Qe5cvtY) のアカウント **@066eozng** 用です。友だち追加時に「今日は何をしたいですか？」と表示し、13個の選択肢または自由入力のキーワードで案内します。1対1のトークだけが対象です。注文照会や予約確定は行いません。マッサージの希望日時はスタッフがトークを確認し、返信してください。

## 初回の接続

1. [LINE Official Account Manager](https://manager.line.biz/) で上記IDを確認し、設定 → Messaging API を開きます。未利用なら「Messaging APIを利用する」から運営者のプロバイダーを選びます。プロバイダーは後から変更できません。既存のWebhookがある場合はその処理と統合してから切り替えてください。
2. [LINE Developers](https://developers.line.biz/console/) で同じプロバイダーのMessaging APIチャネルを開きます。「チャネル基本設定」のチャネルシークレットを LINE_CHANNEL_SECRET に、「Messaging API設定」のチャネルアクセストークン（長期）を LINE_CHANNEL_ACCESS_TOKEN に使います。発行済みのものは他の連携に影響するため、むやみに再発行しないでください。値はチャットやリポジトリに貼らず、下記の入力待ち画面へ直接入れます。
3. Node.js 24 でリポジトリのルートから次のコマンドを1行ずつ実行します。Cloudflareで対象アカウントを確認してください。初回は2つのSecretが揃うまで503を返します。決済用Workerとは別のWorkerです。

```sh
cd tools/line-guide
node --test worker.test.mjs
npx wrangler@4 login
npx wrangler@4 whoami
npx wrangler@4 deploy
npx wrangler@4 secret put LINE_CHANNEL_SECRET
npx wrangler@4 secret put LINE_CHANNEL_ACCESS_TOKEN
```

4. デプロイ結果の https://saw-line-guide.サブドメイン.workers.dev に **/line/webhook** を付け、LINE Developers → Messaging API設定 → Webhook URLに登録して「検証」を押します。成功したら「Webhookの利用」をオンにします。管理画面のあいさつメッセージや応答メッセージが二重に届かないように設定し、スタッフ用のチャットは維持してください。
5. 自分のLINEから「メニュー」「香水の送料」「ヨガ予約」を送り、メニュー・送料・レッスン案内が各1回届くか確認します。停止するには「Webhookの利用」をオフにします。

## 更新

返信ルールは answers.mjs にあります。価格や配送条件はサイトのJSONからビルド時に読み込むため、変更時はここで再度テストし、deploy を実行してください。GitHub Pagesの公開だけではWorkerに反映されません。Workerは署名を確認し、受信したトークやユーザーIDを保存しません。LINE側のトーク履歴は別途管理してください。
