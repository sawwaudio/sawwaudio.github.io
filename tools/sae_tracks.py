"""Build shareable listening pages from the album, credits and published perfume catalog."""
import json
import re
from html import escape as esc
from asset_version import versioned
from sae_release import ROOT, ALBUM

DIR = ROOT / ALBUM.strip("/")
TRACKS = json.loads((DIR / "album.json").read_text())["tracks"]
# Editorial listening suggestions keyed by the original recording ID, separate from credits.
PAIRINGS = {
    21: ("04", "森の葉擦れとキツツキ。木を打つ音に、マリンバがどう応えるか。"),
    17: ("02", "岩を伝う水の音と、ヴィブラフォンの澄んだ響き。"),
    9: ("01", "和歌山の水田に響くカエルの合唱。三部作の始まりを、夜の部屋で。"),
    16: ("03", "竹林を抜ける風と小川の音。ハープとピアノの重なりに耳を澄ます。"),
    20: ("04", "三部作の終わりに、竹林の鳥の声とホルンの響きを聴き比べる。"),
    28: ("03", "高山の川、水田のカエル、暖炉の火。異なる場所の音を一つずつたどる。"),
    3: ("04", "晩夏の森を風が渡る。葉のざわめきとチェロの余韻を聴く。"),
    19: ("01", "京都の庭に降る夜の雨。雨粒の向こうに、低い音を探す。"),
    24: ("03", "カリフォルニアの渓流から東京の路線バスへ。二つの場所を音で行き来する。"),
    18: ("02", "渓流の音に、マリンバとチェロの短い音が跳ねる。"),
    2: ("02", "潮が引く岩場。水の動きと、弦をはじくリズムを追う。"),
    10: ("01", "引き潮の音と鐘の響き。ひとつの音が消えるまでを、静かな部屋で。"),
    22: ("03", "岩を伝う水と、冬の湖で鳴る氷。同じ水の異なる響きを聴く。"),
    13: ("02", "朝の一曲に。高山の川の音に、ピアノとハープが重なる。"),
    7: ("01", "千葉・柏の虫の合唱。夜の気配を残すアルバムの最終曲。"),
}


def perfume_tracks(sku):
    links = "".join(
        f'<a href="{ALBUM}tracks/{n:02}/">{n:02}　{esc(t["title"])} ↗</a>'
        for n, t in enumerate(TRACKS, 1) if PAIRINGS[t["id"]][0] == sku
    )
    return f'<h2>この香りと聴く音楽</h2><p class="note">SAE 2026.12.18　／　各曲20秒試聴</p><div class="links">{links}</div>' if links else ""


def build(perfumes):
    credits = (DIR / "credits.html").read_text()
    policy = credits.split("<!-- /site-policy -->")[0] + "<!-- /site-policy -->"
    store = (DIR / "store/index.html").read_text()
    for i, t in enumerate(TRACKS):
        num = f"{i+1:02}"
        sku, note = PAIRINGS[t["id"]]
        title, ja = esc(t["title"]), esc(t["ja"])
        article = credits.split(f'<article id="track{num}">')[1].split('</article>')[0]
        if f'<h3 lang="en">{title}</h3>' not in article:
            raise ValueError(f"Check track order for {num}")
        instruments = article.split('class="lanes">')[1].split('</p>')[0]
        recordings = re.findall(r'<li><b>(.*?)</b>', article.split('SAE 録音素材')[-1].split('</ul>')[0])
        bars = store.split(f'data-id="{num}" data-bars="')[1].split('"')[0].split(',')
        waveform = ''.join(f'<i style="height:{min(100,int(v)*2)}%"></i>' for v in bars)
        url = f'https://sawwaudio.github.io{ALBUM}tracks/{num}/'
        art = f'{ALBUM}store/art/{num}.jpg'
        minutes, seconds = divmod(t["duration"], 60)
        pairing = ""
        if sku in perfumes:
            name, link, photo = perfumes[sku]
            pairing = f'''<a class="scent" href="{link}"><img src="{photo}" width="74" height="90" alt="" loading="lazy">
<span>この曲に合わせる香りの提案<strong>saw　{sku} {esc(name)}</strong></span><b>→</b></a>'''
        neighbors = ""
        for offset, label in ((-1,"← 前の曲"), (1,"次の曲 →")):
            j = (i + offset) % len(TRACKS)
            neighbors += f'<a href="../{j+1:02}/"><small>{label}</small>{esc(TRACKS[j]["title"])}</a>'
        page = f'''{policy}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · SAE {num}</title>
<link rel="canonical" href="{url}"><meta name="description" content="{ja}。{note}">
<meta property="og:type" content="music.song"><meta property="og:title" content="{title} · SAE {num}">
<meta property="og:description" content="{ja}。{note}"><meta property="og:url" content="{url}">
<meta property="og:image" content="https://sawwaudio.github.io{art}"><meta property="og:image:alt" content="{title}">
<meta name="twitter:card" content="summary_large_image"><meta name="apple-mobile-web-app-title" content="{title}">
<link rel="icon" href="{art}"><link rel="apple-touch-icon" href="{art}">
<link rel="stylesheet" href="{versioned('/assets/sae-track.css')}"><script defer src="{versioned('/assets/sae-track.js')}"></script>
</head><body>
<header><a href="/saww/#album"><img src="../../store/art/kamon.png" alt="" width="29" height="29">saww</a>
<a href="../../store/#track{num}">全15曲を聴く ↗</a></header>
<main><div class="hero">
<div><img class="art" src="{art}" width="320" height="180" alt="{title}"><div class="meta"><a href="../../">SAE 2026.12.18</a><span>{num} / 15</span></div></div>
<section><h1 lang="en">{title}</h1><div class="meta"><span>{ja}</span><span>{minutes}:{seconds:02} · {t["bpm"]} BPM</span></div>
<div class="player"><small>20秒試聴</small><audio controls preload="none" src="../../store/art/{num}.mp3"></audio>
<div class="transport" hidden><button id="play" aria-label="試聴する">▶</button><div class="wave"><div aria-hidden="true">{waveform}</div><input type="range" min="0" max="20" value="0" step="0.1" aria-label="試聴位置"></div>
<span id="clock">0:00</span></div></div>
<div class="actions"><a href="../../?track={num}">この曲の映像 ↗</a><button hidden id="share">この曲を共有 ↑</button></div>
<div id="status" role="status"></div><input id="url" aria-label="曲のURL" readonly hidden value="{url}">
</section></div>
<div class="details"><section><small>FIELD NOTES　/　{num}</small><p>{note}</p>
<details><summary>録音素材と楽器</summary><p>{"、".join(recordings)}</p><p lang="en">{instruments}</p><a href="../../credits.html#track{num}">録音者・出典・ライセンス ↗</a></details></section>
<div>{pairing}<a class="commission" href="/saww/album-production/">楽曲制作の相談・料金 →</a></div></div>
<nav aria-label="曲を移動">{neighbors}</nav>
</main></body></html>
'''
        directory = DIR / "tracks" / num
        directory.mkdir(parents=True, exist_ok=True)
        (directory / "index.html").write_text(page)
