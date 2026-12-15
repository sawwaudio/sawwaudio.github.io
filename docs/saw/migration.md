# saw 公式サイト 新旧対応表（2026-12-12）

旧：https://saw-saww-official.com （Readdy 製。2026-12-12 に全ページを取得して確認）
新：このリポジトリの `saw/`（`tools/build_saw.py` で生成。公開予定URLは https://sawwaudio.github.io/saw/ ）

GitHub Pages は `main` のルートを配信する。承認後に公開用ビルドを取り込み、ルートの `robots.txt` に saw のサイトマップを追加し。SAEからは共通ナビで新しいパスにつながる。プレビュー中は現行公式サイトへの案内とnoindexを維持する。

## ページ対応

| 旧URL | 新URL | 内容の扱い |
|---|---|---|
| / | / | ロゴ・「植物は使える」・思想・Yadom・Perfume・空間・Sound・研究・活動・Business・Instagram |
| /shop | /products/ | 公開10SKUのみ。比較表を追加 |
| /yadom・/yadom/why-yadom | /products/yadom/ | 現行サイトマップ掲載URL。カテゴリと使い方へリダイレクト |
| /yadom/oem | /business/oem/ | 現行サイトマップ掲載URL。OEMの案内へリダイレクト |
| /yadom/brand | /about/ | 現行サイトマップ掲載URL。ブランド紹介へリダイレクト |
| /shop/yadom | /products/yadom/ | 13〜18のみ。使い方3ステップを保持。01〜12は非掲載 |
| /yadom/flavor/(13〜18のslug) | /products/yadom/13/ 〜 18/ | リダイレクト |
| /yadom/flavor/(01〜12のslug) | /products/yadom/ | リダイレクト・noindex・サイトマップ除外 |
| /shop/perfume | /products/perfume/ | 01〜04 |
| /shop/perfume/night・morning・perfume・clean | /products/perfume/01/・02/・03/・04/ | リダイレクト |
| /sound・/space/sound | /saww/ | #0101・#0401（SoundCloudリンク・写真クレジット 8）|
| /saww | https://sawwaudio.github.io/ | saww audio ecosystem 公式サイトへ |
| /cooperation/space | /space/ | 縛華外伝・MAVERICK・SONIC BOOM・WATERMELON・YASKA・TAKE・あーちゃん、料金の目安 |
| /cooperation/event | /space/popup/ | POP-UP + DJ / POP-UP + SCENT |
| /cooperation | /business/（問い合わせは /contact/）| フォームの依頼種別10種を保持 |
| /cooperation/product | /business/oem/ | 最小30個・個別見積もり・4ステップ・伊予柑/Oh!yadom/NON PLEX |
| /cooperation/wholesale | /business/wholesale/ | 70:30・4ステップ |
| /cooperation/web | /business/web/ | 料金表・Early partner・TURNING POINT |
| /cooperation/turning-point | /activities/#turning-point | 要約のみ（詳細ページは未移行） |
| /stockists | /activities/#stockists | 7店舗とInstagramリンク |
| /yadom/origin | /activities/#iyokan（研究ページにも掲載）| 伊予柑 Yadom の話 |
| /research/menthol | /research/#menthol | 要約と参考文献6件。効能は断定しない |
| /body-research | /research/body/ | 身体感覚の取り組みの紹介。施術・予約の公開は資格と適法性の確認後 |
| /about | /about/ | WHY・BETWEEN |
| /about/shinozakisouta | /about/#profile | 経歴・研究・受賞リンク |
| /order-status | /contact/ | 注文状況の照会機能は移行できない（Readdyの機能） |
| /legal/* | /legal/*/ | 同じパス。内容は現行どおり |

リダイレクトの全一覧は `saw/data/redirects.json`。
現行サイトマップの20 URL は、トップを含めすべて再構築版にページまたはリダイレクトがある。サイトマップ外の情報は旧対応表とPR #3 で把握した範囲を保持する。旧商品マスターは今回の配信ツリーから除外した。

## 外部リンク（すべて継承）

Instagram：@saw___official / @souta_shinozaki / @saww_audio_ecosystem / @8_local_freak / @oh_yadom / @dj_yuxi / @sonicboom.japan / @shitara.reina / @aacyandayo / @turningpoint.shonan / 取扱店7件 / 各投稿URL
SoundCloud：from-furniture-to-ambient-01-1、0401a1
メルカリShops：UgcedwXbd74LQdjAW4YZpk
東京大学 修士論文特別奨励賞ページ

## 移行していないもの

- 現行サイトのカード決済（Readdy + Stripe）と注文状況照会。検証用サイトのカートは試算のみ。Stripe Checkout 用サーバーは `tools/saw-checkout/` に用意（未公開、Sandbox用）。
- About ページの gamma.app 埋め込みスライド、修士論文スライド（パスワード付き外部サイト）。
- saww ページの旧版（アプリ紹介は sawwaudio.github.io に一本化）。
- ロゴ・商品画像・研究資料のメンソール結晶と和種ハッカの写真はローカル配信。研究写真の出典は `saw/data/site.json` に記録。活動の写真・映像は確認済みのInstagram投稿を埋め込み、元投稿へのリンクを併記する。
