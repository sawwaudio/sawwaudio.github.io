"""Generate the DAWW listening section, also independently of other product pages."""
from pathlib import Path
import re
from asset_version import versioned

BASE = '/assets/apps/daww/'
TRACKS = [
    ('between-stems', '竹の間', 'Between Stems', 88, 'Tape Echo · 469 ms',
     '竹林の小川に、ピアノの音が少しずつ揺れながら重なる。鍵盤を離したあとの、三つのヘッドの響きに耳を澄ませて。',
     'Three tape heads send gently wavering piano notes back across a stream in a bamboo grove. Listen between the keystrokes.'),
    ('undercurrent', '水脈', 'Undercurrent', 96, 'Ping Pong · 375 ms + DOWW',
     '左右を行き交うピアノの下に、DOWWの低音が入る。曲の途中で低音がふっと抜けると、水の音が近づいてくる。',
     'A DOWW pulse slips under piano echoes bouncing left and right. When the bass drops out, the water comes into focus.'),
    ('leeward', '風の裏', 'Leeward', 104, 'Reverse Delay · 1.45 s',
     '森の風に溶けたピアノが、逆再生でふたたび立ち上がる。最後の一音は、大聖堂の残響の中へ。',
     'Piano notes dissolve into woodland wind, then swell back in reverse. The last note trails off into a cathedral reverb.'),
]


def add_music(html, lang):
    ja = lang == 'ja'
    def tr(a, b):
        return a if ja else b
    rows = []
    for i, (slug, jp, en, duration, effect, desc, translation) in enumerate(TRACKS, 1):
        url = BASE + slug
        title = tr(jp, en)
        rows.append(f'''<article class="study" style="--wave:url('{versioned(url+'.svg')}')">
<div><small>0{i}　{effect}</small><h3>{title}</h3></div>
<div class="listen"><audio controls preload="none" aria-label="{title}" src="{versioned(url+'.mp3')}"></audio>
<button hidden type="button"></button><input hidden type="range" min="0" max="{duration}" value="0" step="0.1" aria-label="{title} {tr('再生位置','position')}"><output hidden aria-live="off">0:00 / {duration//60}:{duration%60:02}</output></div>
<p>{tr(desc, translation)}</p></article>''')
    block = f'''<!-- ambient:start -->
<section id="ambient" class="tight" aria-labelledby="ambient-title"><div class="wrap">
<p class="kicker">Ambient Studies / DAWW</p>
<h2 id="ambient-title">{tr('ディレイを聴く、三つの小品。','Three studies in delay')}</h2>
<p>{tr('SSAのピアノに、SAEの自然音を重ねました。ピアノにかけるDAWWのディレイを、曲ごとに変えています。','Piano from SSA meets field recordings from SAE. Each piece explores a different delay in DAWW.')}</p>
{chr(10).join(rows)}
<details><summary>{tr('音源とクレジット','Sources and credits')}</summary>
<p>SSA · <a href="https://github.com/Tonejs/audio/tree/master/salamander">Salamander Grand Piano</a> — Alexander Holm (<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>) · {tr('サンプルを演奏・加工','samples sequenced and processed')}</p>
<p>SAE · Freesound (<a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>) · 01 <a href="https://freesound.org/people/tomasloos/sounds/843520/">tomasloos</a> / 02 <a href="https://freesound.org/people/ultraaccel/sounds/617253/">ultraaccel</a> / 03 <a href="https://freesound.org/people/kvgarlic/sounds/669113/">kvgarlic</a></p>
<p>02 · <a href="{tr('/doww/','/en/doww/')}">DOWW</a> — {tr('「潮の目」の低音ループ','bass loop from Tidal Seam')}</p>
</details></div></section>
<!-- ambient:end -->
'''
    html = re.sub(r'<!-- ambient:start -->.*?<!-- ambient:end -->\n?', '', html, flags=re.S)
    html = re.sub(r'<link rel="stylesheet" href="/assets/apps/daww/ambient.css[^"]*"><script defer src="/assets/apps/daww/ambient.js[^"]*"></script>', '', html)
    assets = f'<link rel="stylesheet" href="{versioned(BASE+"ambient.css")}"><script defer src="{versioned(BASE+"ambient.js")}"></script>'
    anchor = '<section class="tight" aria-labelledby="ch"'
    assert html.count(anchor) == 1
    return html.replace('</head>', assets+'</head>').replace(anchor, block+anchor)


if __name__ == '__main__':
    for lang, prefix in [('ja', ''), ('en', 'en/')]:
        path = Path(__file__).resolve().parents[1] / prefix / 'daww/index.html'
        path.write_text(add_music(path.read_text(), lang))
