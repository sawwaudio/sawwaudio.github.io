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


def album_tracks():
    return json.loads((ROOT / ALBUM.strip("/") / "album.json").read_text())["tracks"]


def clock(seconds):
    return f"{seconds // 60}:{seconds % 60:02}"


STRIP = "/assets/sae-album-strip.jpg"
THUMB = "/assets/sae-album-cover.jpg"


def build_images():
    """曲の帯（各曲の映像の1コマを、曲の長さの比で横に並べた1枚）と、小さいジャケット。album.json と曲の画像から作る。"""
    from PIL import Image
    tracks = album_tracks()
    total = sum(t["duration"] for t in tracks)
    width, height = 1440, 120
    strip = Image.new("RGB", (width, height))
    x = 0
    for i, track in enumerate(tracks, 1):
        w = round(width * track["duration"] / total) if i < len(tracks) else width - x
        art = Image.open(ROOT / ALBUM.strip("/") / f"store/art/{i:02}.jpg").convert("RGB")
        scale = max(w / art.width, height / art.height)
        art = art.resize((max(w, round(art.width * scale)), max(height, round(art.height * scale))), Image.LANCZOS)
        left, top = (art.width - w) // 2, (art.height - height) // 2
        strip.paste(art.crop((left, top, left + w, top + height)), (x, 0))
        x += w
    strip.save(ROOT / STRIP.lstrip("/"), quality=78, optimize=True, progressive=True)
    cover = Image.open(ROOT / ALBUM.strip("/") / "cover.jpg").convert("RGB").resize((240, 240), Image.LANCZOS)
    cover.save(ROOT / THUMB.lstrip("/"), quality=82, optimize=True, progressive=True)


def release_link(lang="ja"):
    """SAE 公式サイト冒頭のアルバム。曲の帯は各曲の長さの比で並び、押すとその曲から再生する。"""
    ja = lang == "ja"
    tracks = album_tracks()
    total = sum(t["duration"] for t in tracks)
    minutes = round(total / 60)
    kind = "映像アルバム" if ja else "Film album"
    meta = f"{len(tracks)}曲　{minutes}分" if ja else f"{len(tracks)} tracks, {minutes} min"
    play = "アルバムを最初から再生" if ja else "Play the album from the start"
    pick = "曲を選んで再生" if ja else "Tap a track to play it"
    segments = "".join(
        f'<li style="flex-grow:{t["duration"]}"><a href="{ALBUM}?track={i:02}" '
        f'aria-label="{i:02} {escape(t["ja"] if ja else t["title"])}（{clock(t["duration"])}）"'
        f'><span aria-hidden="true">{i:02}　{escape(t["ja"] if ja else t["title"])}<b>{clock(t["duration"])}</b></span></a></li>'
        for i, t in enumerate(tracks, 1)
    )
    actions = (
        (f"{ALBUM}store/", "購入する" if ja else "Buy", "WAV / AIFF"),
        (f"{ALBUM}credits.html", "録音と楽器" if ja else "Sounds & instruments", ""),
        ("/saww/album-production/", "制作を依頼" if ja else "Commission music", ""),
    )
    buttons = "".join(f'<a href="{href}"><span>{label}</span>{f"<small>{note}</small>" if note else ""}</a>'
                      for href, label, note in actions)
    return (f'<section class="sae-album" aria-label="SAE 2026.12.18">'
            f'<a class="sae-release" href="{ALBUM}">'
            f'<img src="{versioned(THUMB)}" width="120" height="120" alt="">'
            f'<span><small>{kind}</small><strong>SAE 2026.12.18</strong><em>{meta}</em></span>'
            f'<i aria-label="{play}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5v13l11-6.5z"/></svg></i></a>'
            f'<div class="sae-strip"><ol style="background-image:url({versioned(STRIP)})">{segments}</ol>'
            f'<p><span>{pick}</span><span>{clock(total)}</span></p></div>'
            f'<nav class="sae-album-actions" aria-label="{"アルバムについて" if ja else "About the album"}">{buttons}</nav>'
            '</section>')


def track_shelf():
    tracks = json.loads((ROOT / ALBUM.strip("/") / "album.json").read_text())["tracks"]
    cards = "".join(
        f'<a href="{ALBUM}?track={i:02}">'
        f'<img src="{ALBUM}store/art/{i:02}.jpg" loading="lazy" width="320" height="320" alt="">'
        f'<small>{i:02}　/　{escape(song["ja"])}</small><strong lang="en">{escape(song["title"])}</strong></a>'
        for i, song in enumerate(tracks, 1)
    )
    return (f'<div class="shelf-heading"><h3>曲を選んで聴く</h3>'
            f'<a href="{ALBUM}">全{len(tracks)}曲を通して聴く →</a>'
            '<div class="track-controls" hidden><button type="button" aria-label="前の曲を表示" aria-controls="jackets">←</button>'
            '<button type="button" aria-label="次の曲を表示" aria-controls="jackets">→</button></div></div>'
            f'<div class="track-shelf" id="jackets">{cards}</div>')


def with_release(html, lang):
    html = re.sub(r'<link rel="stylesheet" href="/assets/sae-release.css[^"]*">', '', html)
    html = re.sub(r'<div class="wrap release-row"[^\n]*\n?', '', html, count=1)  # 1行で書く（改行を含めない）
    main = '<main id="main">'
    assert html.count(main) == 1
    html = html.replace('</head>', stylesheet() + '</head>', 1)
    row = f'<div class="wrap release-row" id="album">{release_link(lang)}</div>'
    return re.sub(r'<main id="main">\n?', main + row + "\n", html, count=1)


if __name__ == "__main__":
    build_images()
    for lang in ("ja", "en"):
        for page in ("index.html", "download/index.html"):
            path = ROOT / ("en" if lang == "en" else "") / page
            path.write_text(with_release(path.read_text(), lang))
