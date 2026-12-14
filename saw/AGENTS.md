# saw 公式サイト — エージェント向けガイド（Codex / Claude 共通）

ブランド「saw」（植物は使える）の公式サイト。静的HTMLを、このリポジトリの GitHub Pages から https://sawwaudio.github.io/saw/ で配信する。公開はオーナー承認後に行う。

## 役割分担
- UI・デザイン・回遊と画面上の機能は、オーナーが指定した担当がレビュー用ブランチで進める。CodexとClaudeの作業はブランチまたはWorktreeを分ける。
- 決済・メールのバックグラウンドはオーナー側で進める。UIのPRは決済・送信処理と本番設定を変更しない。
- データ項目を追加・変更したときは、表示への影響をPRに記載する。

## 作り方
- 生成：`python3 tools/build_saw.py`（リポジトリのルートで）。`saw/` 以下の HTML・`saw/assets/catalog.js`・`saw/sitemap.xml`・旧URLのリダイレクト・`tools/saw-checkout/worker.js` を書き出す。
- **生成物（`saw/**/index.html`、`catalog.js`、`sitemap.xml`、`redirects.json`、`worker.js`）を直接編集しない。** データかビルダーを直して、再生成してコミットする。
- 手で書くファイル：`saw/data/products.json`（商品マスター）、`saw/data/site.json`（問い合わせ・SNS・販売条件・活動実績・取扱店・写真）、`saw/assets/saw.css`、`saw/assets/saw.js`、`tools/build_saw.py`、`tools/saw-checkout/worker.template.js`。
- 確認：`python3 -m http.server` をリポジトリのルートで動かし、`http://localhost:8000/saw/` を開く。
- 公開パス・正規URL・検証モードは `tools/build_saw.py` 冒頭の `BASE` / `CANONICAL` / `STAGING`。`STAGING=True` のあいだは全ページ noindex。公開時にルートの `robots.txt` に `https://sawwaudio.github.io/saw/sitemap.xml` を追加し、既存 SAE のサイトマップは維持する。受注は `SALES_ENABLED` で別管理し、税区分・送料・商品仕様の確認およびオーナー側の販路設定後に有効化する。

## 商品のルール（オーナー指示 2026-12-12）
- 公開は10SKUのみ：Yadom Premium 13〜18（各¥1,200）、Perfume 01・02・04（各¥2,480）、Perfume 03（¥3,980）。
- CBDへの言及は /saw/about/ のブランド紹介と /yu/ の対面・卸売方針に限る。商品・画像・購入導線・メタデータ・構造化データ・サイトマップには出さない。
- Yadom 01〜12・19以降・旧セットは掲載しない。旧商品マスターを公開リポジトリの配信対象に置かない。
- 価格・商品名・原料を変えるときは `products.json` だけを直す。一覧・詳細・カート・合計・構造化データ・決済サーバーの価格に自動で反映される。
- `published:false` にすると公開サイトから消える（サイトマップからも）。

## 書いてはいけないこと
- 確認できていない原料・配合率・容量・ASIN・Amazon URL・活動実績を作らない。`purchaseUrl` は実在が確認できたURLだけ。
- 効能を断定しない（睡眠改善・食欲抑制・除菌・治療など）。「〜のときに」「〜の香り」のような使用シーンの書き方にとどめる。
- 新しい決済サービスを勝手に入れない。`site.json` の `sales.checkoutEndpoint` はオーナーが Stripe の設定を承認するまで `null`。検証用サイトのカートは試算のみ。

## ブランド
- デザインシステム v2（`saw/assets/saw.css` 冒頭）。サイト群（SAE・SSA・DAWW・AXIOM VISION）と同じ骨格：上部の「saw のサイト」バー、大きな和文見出し（`.h-ja`）と英字見出し（`.h-en`）、角丸パネル、ピル型ボタン、数字の帯。白・緑・紙色（商品画の地色 `--paper`）が基本で、音の章だけ群の黒（`.night`）。
- 長いページには目次バー（`toc()`、`.toc`、ヘッダーの下に貼り付き、いまの場所を緑で示す）を付ける。Instagram 埋め込みは `ig_tile()` で投稿の高さに合わせて全体を表示する（assets/instagram-size.js）。活動は `act_cards()`：写真つきカードと文字だけの小カードに分け、スマホでは写真つきを横にめくる。
- 表記は常に小文字の `saw`。ブランドカラー `#138218`、背景 白。
- 英字・数字は Impact（ない環境は同梱の Anton、OFL）。日本語はロダン（Webフォントのライセンスがないため、端末にあれば使い、なければヒラギノ／Noto Sans JP）。
- 植物の幾何学（葉脈・細胞・分子）は `vein_svg()` / `mol_svg()`。装飾だけの植物イラスト、強いグラデーション、ガラス風UI、スピリチュアル風は使わない。
- モバイル優先。タップ領域は44px以上。画像は `loading="lazy"`、alt必須。

## 未確認事項（作業前に読む）
`docs/saw/migration.md` と、PRの説明にある「未確認事項」。とくに：香水の原料（オーナー指示書と現行サイトで違う）、Yadom の容量と注意事項。

決定済み（オーナー 2026-12-12）：送料 500円。Perfume 04 の名前は Deep Forest。Instagram の埋め込みとメンソールの写真は使い続ける。
