"""Sync the album entrance without rebuilding unrelated hand-maintained sections."""
from pathlib import Path
import re
import json
from html import escape
from asset_version import versioned

ROOT = Path(__file__).resolve().parents[1]
ALBUM = "/saww/sae-20261218/"


def stylesheet():
    return f'<link rel="stylesheet" href="{versioned("/assets/sae-release.css")}">'


def release_link(lang="ja"):
    studio = "楽曲制作・料金" if lang == "ja" else "Commission music (JP)"
    shop = "各曲を20秒試聴" if lang == "ja" else "20s previews"
    credits = "録音と楽器" if lang == "ja" else "Sounds & instruments"
    label = "映像アルバムを聴く · 全15曲" if lang == "ja" else "Play the film album · 15 tracks"
    return (f'<a class="sae-release" href="{ALBUM}">'
            f'<img src="{ALBUM}cover.jpg" width="68" height="68" alt="">'
            f'<span><strong>SAE 2026.12.18</strong><small>{label}</small></span>'
            '<i aria-hidden="true">▶</i></a>'
            f'<span class="release-links"><a href="{ALBUM}store/">{shop} ↗</a>'
            f'<a href="{ALBUM}credits.html">{credits} ↗</a>'
            f'<a href="/saww/album-production/">{studio} →</a></span>')


def track_shelf():
    tracks = json.loads((ROOT / ALBUM.strip("/") / "album.json").read_text())["tracks"]
    cards = "".join(
        f'<a href="{ALBUM}store/#track{i:02}">'
        f'<img src="{ALBUM}store/art/{i:02}.jpg" loading="lazy" width="320" height="320" alt="">'
        f'<small>{i:02}　/　{escape(song["ja"])}</small><strong lang="en">{escape(song["title"])}</strong></a>'
        for i, song in enumerate(tracks, 1)
    )
    return (f'<div class="shelf-heading"><h3>曲を選んで試聴</h3>'
            f'<a href="{ALBUM}store/">全{len(tracks)}曲・各20秒 ↗</a>'
            '<div class="track-controls" hidden><button type="button" aria-label="前の曲を表示" aria-controls="jackets">←</button>'
            '<button type="button" aria-label="次の曲を表示" aria-controls="jackets">→</button></div></div>'
            f'<div class="track-shelf" id="jackets">{cards}</div>')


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
