# saw 公式サイト — エージェント向けガイド（Codex / Claude 共通）

ブランド「saw」（植物は使える）の公式サイト。静的HTMLで、GitHub Pages（このリポジトリ sawwaudio/sawwaudio.github.io）の `/saw/` で配信する。将来は独自ドメイン https://saw-saww-official.com に切り替える予定（未実施。DNS変更はオーナーの最終確認が必要）。

## 役割分担（オーナー指示 2026-12-12）
- **UI・デザイン・見た目・画面の機能**：Claude が統括。`saw/assets/saw.css`、`saw/assets/saw.js`、`tools/build_saw.py` のHTML・レイアウト部分、デザインシステムは Claude が担当する。Codex はここを変えない（変えたい場合は PR の説明に提案として書く）。
- **バックグラウンド**：Codex（ChatGPT）が担当。商品・ブランド情報のデータ（`saw/data/*.json` の中身）、決済サーバー（`tools/saw-checkout/`）、配信・ドメイン・自動化など。
- データの項目を増やす・名前を変えるときは、表示側の対応が要るので PR の説明に書く。

## 作り方
- 生成：`python3 tools/build_saw.py`（リポジトリのルートで）。`saw/` 以下の HTML・`saw/assets/catalog.js`・`saw/sitemap.xml`・旧URLのリダイレクト・`tools/saw-checkout/worker.js` を書き出す。
- **生成物（`saw/**/index.html`、`catalog.js`、`sitemap.xml`、`redirects.json`、`worker.js`）を直接編集しない。** データかビルダーを直して、再生成してコミットする。
- 手で書くファイル：`saw/data/products.json`（商品マスター）、`saw/data/site.json`（問い合わせ・SNS・販売条件・活動実績・取扱店・写真）、`saw/assets/saw.css`、`saw/assets/saw.js`、`tools/build_saw.py`、`tools/saw-checkout/worker.template.js`。
- 確認：`python3 -m http.server` をリポジトリのルートで動かし、`http://localhost:8000/saw/` を開く。
- 公開パス・正規URL・検証モードは `tools/build_saw.py` 冒頭の `BASE` / `CANONICAL` / `STAGING`。`STAGING=True` のあいだは全ページ noindex。

## 商品のルール（オーナー指示 2026-12-12）
- 公開は10SKUのみ：Yadom Premium 13〜18（各¥1,200）、Perfume 01・02・04（各¥2,480）、Perfume 03（¥3,980）。
- CBD関連は商品・画像・説明・カテゴリ・メタデータ・構造化データ・サイトマップのどこにも出さない。
- Yadom 01〜12・19以降・旧セットは掲載しない。旧データは `docs/saw/legacy-products.json`（バックアップ、公開サイトでは使わない）。
- 価格・商品名・原料を変えるときは `products.json` だけを直す。一覧・詳細・カート・合計・構造化データ・決済サーバーの価格に自動で反映される。
- `published:false` にすると公開サイトから消える（サイトマップからも）。

## 書いてはいけないこと
- 確認できていない原料・配合率・容量・ASIN・Amazon URL・活動実績を作らない。`purchaseUrl` は実在が確認できたURLだけ。
- 効能を断定しない（睡眠改善・食欲抑制・除菌・治療など）。「〜のときに」「〜の香り」のような使用シーンの書き方にとどめる。
- 新しい決済サービスを勝手に入れない。`site.json` の `sales.checkoutEndpoint` はオーナーが Stripe の設定を承認するまで `null`。

## ブランド
- デザインシステム v2（`saw/assets/saw.css` 冒頭）。サイト群（SAE・SSA・DAWW・AXIOM VISION）と同じ骨格：上部の「saw のサイト」バー、大きな和文見出し（`.h-ja`）と英字見出し（`.h-en`）、角丸パネル、ピル型ボタン、数字の帯。白・緑・紙色（商品画の地色 `--paper`）が基本で、音の章だけ群の黒（`.night`）。
- 長いページには目次バー（`toc()`、`.toc`、ヘッダーの下に貼り付き、いまの場所を緑で示す）を付ける。Instagram 埋め込みは `ig_tile()` でアカウント行＋正方形の写真だけを切り取って出す（全体を出すと縦に巨大になるため）。活動は `act_cards()`：写真つきカードと文字だけの小カードに分け、スマホでは写真つきを横にめくる。
- 表記は常に小文字の `saw`。ブランドカラー `#138218`、背景 白。
- 英字・数字は Impact（ない環境は同梱の Anton、OFL）。日本語はロダン（Webフォントのライセンスがないため、端末にあれば使い、なければヒラギノ／Noto Sans JP）。
- 植物の幾何学（葉脈・細胞・分子）は `vein_svg()` / `mol_svg()`。装飾だけの植物イラスト、強いグラデーション、ガラス風UI、スピリチュアル風は使わない。
- モバイル優先。タップ領域は44px以上。画像は `loading="lazy"`、alt必須。

## 未確認事項（作業前に読む）
`docs/saw/migration.md` と、PRの説明にある「未確認事項」。とくに：香水の原料（オーナー指示書と現行サイトで違う）、Yadom の容量と注意事項、Readdy 上の画像（メンソールの写真など）の保存。

決定済み（オーナー 2026-12-12）：送料 500円。Perfume 04 の名前は Deep Forest。決済は Stripe で、Codex が進める（`tools/saw-checkout/` と `site.json` の `sales.checkoutEndpoint`）。Instagram の埋め込みとメンソールの写真は使い続ける。
