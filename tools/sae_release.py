"""Sync the album entrance without rebuilding unrelated hand-maintained sections."""
from pathlib import Path
import re
from asset_version import versioned

ROOT = Path(__file__).resolve().parents[1]
ALBUM = "/saww/sae-20261218/"


def stylesheet():
    return f'<link rel="stylesheet" href="{versioned("/assets/sae-release.css")}">'


def release_link(lang="ja"):
    shop = "全曲試聴・価格を見る" if lang == "ja" else "Preview tracks & prices"
    label = "映像アルバムを聴く · 全15曲" if lang == "ja" else "Play the film album · 15 tracks"
    return (f'<a class="sae-release" href="{ALBUM}">'
            f'<img src="{ALBUM}cover.jpg" width="68" height="68" alt="">'
            f'<span><strong>SAE 2026.12.18</strong><small>{label}</small></span>'
            '<i aria-hidden="true">▶</i></a>'
            f'<a href="{ALBUM}store/" style="display:inline-flex;align-items:center;min-height:44px;color:#e9c581;font-size:14px;text-decoration:underline;text-underline-offset:4px">{shop}　↗</a>')


def with_release(html, lang):
    html = re.sub(r'<link rel="stylesheet" href="/assets/sae-release.css[^"]*">', '', html)
    html = re.sub(r'<div class="wrap release-row".*?</div>\n?', '', html)
    main = '<main id="main">'
    assert html.count(main) == 1
    html = html.replace('</head>', stylesheet() + '</head>', 1)
    row = f'<div class="wrap release-row" id="album">{release_link(lang)}</div>'
    return re.sub(r'<main id="main">\n?', main + row + "\n", html, count=1)


if __name__ == "__main__":
    for lang in ("ja", "en"):
        for page in ("index.html", "download/index.html"):
            path = ROOT / ("en" if lang == "en" else "") / page
            path.write_text(with_release(path.read_text(), lang))
