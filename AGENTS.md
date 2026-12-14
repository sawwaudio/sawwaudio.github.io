# sawwaudio.github.io — エージェント向けガイド

saw（屋号）のサイト群。GitHub Pages で main ブランチをそのまま配信する。

- `/`・`/en/`・`/download/`：saww audio ecosystem の紹介サイト。生成は `python3 tools/build.py`（README.md 参照）。
- ブランドの入口は `/saw/`（嗅覚）、`/saww/`（聴覚）、`/sawww/`（視覚）、`/saw/food/`（味覚）、`/sou/`（触覚）、`/yu/`（第六感）。生成は `python3 tools/build_saw.py`。**作業前に `saw/AGENTS.md` を読むこと。**
- `/daww/`・`/axiom-vision/`：各アプリの紹介ページ。

共通ルール：生成物を直接編集しない（データかビルダーを直して再生成）。事実・数字・リンクを作らない。main への反映（=公開）はオーナーの確認後。
