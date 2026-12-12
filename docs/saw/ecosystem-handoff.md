# saw / saww / sawww / 颯｜引き継ぎと検証

2026-12-12 JST。起点は `saw_ecosystem_handoff_v1.zip` と既存のサイト再構築PR #3。独立ブランチでレビューする。Human Sensory Ecosystem は事業構想の作業名。

## ブランドと既存資産

| ブランド | 感覚・活動 | 確認した資産 |
| --- | --- | --- |
| saw | 嗅覚・味覚。香り、スパイスカリー、植物研究、空間、卸・OEM | [現行公式サイト](https://saw-saww-official.com/)、PR #3 の `/saw/`、Readdy の現行販売。公開候補は香り10種 |
| saww | 聴覚。DJ・制作・実録音・音響芸術 | [SAE](https://sawwaudio.github.io/audio-ecosystem/)、[SSA](https://sawwaudio.github.io/sound-archeology/home.html)、[DAWW](https://sawwaudio.github.io/daww/)。既存の価格・権限・ライセンス・配布を継承 |
| sawww | 視覚。絵画、原画、版画、生成芸術、映像・VJ・インスタレーション | [AXIOM VISION](https://sawwaudio.github.io/axiom-vision/) は一製品。ブランド全体の独立URLは確認待ち |
| 颯（ソウ） | 触覚。手技、身体感覚、植物オイル | 独立URL・英字名・色・施術と資格の確認待ち。既存の身体研究URLは研究の紹介に限り、予約・料金の公開は保留 |

現行sawのサイトマップ20 URLと移行先は[新旧対応表](migration.md)を参照。PR #5 で公開されたSAEの日英共通ナビの saw リンク（`/saw/`）を継承した。sawからSAEへの既存リンクにも計測用UTMを設定した。サイト本体とアプリの権限付与はそれぞれのリポジトリで管理する。

公開先は https://sawwaudio.github.io/saw/ 。Claudeの参考試作 `saw-scent-site.zip` から「香り→音→形」の導線を取り入れ、味覚・触覚まで広げた。商品に対応する音の紹介は既存データに紐づくMixを使用し、視覚の例にはSAEの実録音と波形映像をクレジット付きで再利用する。試作の原料、価格、配送・決済設定は別仕様として扱う。

添付の商品マスターとPR #3のカテゴリ・SKU・価格を比較し、10件一致。添付の原料・容量は照合候補で、現物ラベルと製造記録は確認待ち。オーナー決定の送料500円を試算に反映した。税区分の確定前は検証用カートだけを提供する。

## SAE と AXIOM LINK

[SAE の送信部](https://github.com/sawwaudio/audio-ecosystem/blob/main/axiom-link-sender.js)と[受信側の仕様・試験](https://github.com/sawwwvision/axiom-vision/tree/main/docs/axiom-link)を確認。既存のクロスオリジン接続、機能量・スペクトル・許可されたPCM、別窓とインラインプレビューを再利用する。

受信側の `tests/sae_link_e2e.cjs` を公開版に対してCloud Chromiumで実行。別窓のライブ受信、再生停止中の自律描画、再開、送信側を閉じた後の描画継続を観測した。全体判定はSAEのブラウザ例外 `The request was denied.` が2件出たため失敗。Cloudの対向ウィンドウ描画が約1fpsだったため、起動時間・遅延の実機性能は未確定。短縮試験では例外は再現しなかった。受信側の既存仕様を変更する前に、実機で小窓・別窓を区別し、接続成立までと最初の有効フレームまでを測る。出力・PCMの許諾は現実装を維持する。

## 決済と履行の接続

SAEには購読・権限用の[既存Worker](https://github.com/sawwaudio/audio-ecosystem/tree/main/server)と[Sandboxの実装](https://github.com/sawwaudio/audio-ecosystem/tree/main/billing)がある。saw物販には既存の `tools/saw-checkout/` を使い、サーバー側のSKU・数量・価格と国内条件でCheckoutを作る。決済・メールの連携はオーナー側で進める。今回のPRは公開画面と試算カートの検証まで。実サービスへの接続確認にはsaw物販用の独立Sandbox、テスト用送料、テストWebhookが必要。

実接続時は、物販の注文IDでCheckoutと注文台帳を対応づける。注文に `brand=saw`、商品タイプ、SKU、価格・税・送料のスナップショットを保持する。予約・一点物・受注生産・食品・デジタル商品・購読はそれぞれ既存の業務と履行を分離する。

在庫引当は注文台帳と同一トランザクションで行い、Checkout作成の再試行には注文単位の冪等キーを使う。Webhookは生ボディの署名を検証し、イベントIDと注文IDを永続化する。支払済みを確認した注文だけを出荷キューに渡す。非同期失敗・期限切れ・取消は引当の解除、返金は支払状態と出荷状態を別々に照合する。倉庫連携はタイムアウト後の照会と注文単位の重複排除を通過条件にする。

## 物流候補の確認

| 候補 | 公開情報で確認できた内容 | 契約・試験前に確認すること |
| --- | --- | --- |
| OPENLOGI | [公開API](https://api.openlogi.com/doc/api.html)・[料金](https://service.openlogi.com/pricing/)・[化粧品物流](https://page.openlogi.com/cosmetics)・[越境EC](https://page.openlogi.com/cross_border_ec) | 自社10SKUの受入、国内外の危険物配送、追加料金、試験環境 |
| NTTロジスコ | [香水を例示する化粧品物流と危険物倉庫](https://www.nttlogisco.com/service/3pl/cosmetic/)・[物流システム](https://www.nttlogisco.com/service/3pl/system/) | 小口契約、最低料金、受入SKU、API契約、越境配送条件 |
| イー・ロジット | [通販物流代行・コンサルティング](https://www.e-logit.com/) | 受入・危険物、API、国内外配送、料金・最低出荷数 |
| STOCKCREW | [国内・越境の料金表](https://stockcrew.co.jp/pricing)・[連携と対応業務](https://stockcrew.co.jp/overview) | 香水・精油の受入、外部APIの範囲、キャリア別条件と危険物料金 |

第一照会候補はOPENLOGI。香水の受入条件はNTTロジスコも比較する。SDS・引火点・容器と容量・表示・国別規制に基づき、SKU × 国 × キャリアで倉庫と配送会社双方の承認を記録する。許可表は初期状態を全件停止とし、食品・香水・美術品は受入と保管を分ける。公開料金は一般向けの参考で、sawの見積や受入確認には使わない。問い合わせ・契約・出荷の実行は未実施。

## マーケティングと研究資産

素材の共通IDに現物・原資料、採取日・場所、作成者、出典・ライセンス、使用可能なブランドと媒体を記録する。公開用派生物は原資料に戻れるようにする。既存の録音クレジットやライセンス条件は各アプリの台帳を引き継ぐ。

sawからSAEへのリンクのUTMから計測を開始できる。企画→素材・権利確認→日英下書き→承認→投稿ID→集計を接続する。外部投稿・広告・顧客配信の認証と承認は別途。分析へ連絡先を送らず、販促同意と配信停止は用途・ブランド別に管理する。最重要指標は月間限界利益 ÷ 創業者の月間運営時間。期限・例外工数も含めてまず30日を測り、MRR、購入・継続、在庫回転、物流費、ブランド間送客を補助指標にする。

## 再実行

```sh
python3 tools/build_family.py
python3 tools/build_saw.py
python3 -B tools/check_saw_preview.py
node --check saw/assets/saw.js
```

`build_family.py` は既存ページに対して再実行する。`build.py` 単独の生成結果は現行の日英トップと差があるため、この変更の再生成には使わない。受注・返金・在庫のWebhook、倉庫や配信の接続はこのローカル試験の対象外。公開前レビューで現物照合とテスト接続の結果を記録する。
