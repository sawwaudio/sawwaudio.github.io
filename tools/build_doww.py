"""Run after build.py and build_products.py. Refresh the family navigation and DOWW."""
from pathlib import Path
from site_policy import protect
from senses import strip_nav

root = Path(__file__).resolve().parents[1]
assets = root / 'assets/apps/doww'
logo = (assets/'wordmark.svg').read_text().split('>',1)[1].split('</svg>')[0]
(assets/'cover.svg').write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="#16191b"/><g transform="translate(80 128) scale(4)">{logo}</g></svg>''')

from build_family import appbar
for lang in ('ja','en'):
    ja = lang == 'ja'
    def tr(a,b):
        return a if ja else b
    path = tr('/doww/', '/en/doww/')
    alt = tr('/en/doww/', '/doww/')
    title = tr('四つ打ちの低音楽器','Four-on-the-floor instrument')
    lead = tr('キックの余韻を、ベースが受け取る。','Where the kick ends, the bass begins.')
    desc = tr('太鼓の一打、チェロの弦、ビブラフォンの響き。実録音からキック、ベース、ミドルを作り、同じテンポでグルーヴを変えていく。','A drum strike, a plucked cello string and a ringing vibraphone. Shape real recordings into kick, bass and midrange, then change the groove without changing tempo.')
    sections = [
        ('01','KICK + BASS',tr('一打の長さを決める','Shape the tail'),tr('「余韻連動」をオンにすると、ベースの入りに合わせてキックの尾が短くなります。原音、深海、弓弦など9つの質感を同じフレーズで聴き比べられます。','Turn on tail linking to shorten the kick as the bass enters. Compare nine textures on the same phrase, from the original recording to a bowed string.')),
        ('02','BREAK',tr('8秒で景色を変える','An eight-second transition'),tr('120 BPMでシーンCからスタート。1小節鳴らし、次の2小節は「残響」で一打を残す。6秒目でBの四つ打ちに着地。6種類のブレイクを使って、8部のセットをつなぎます。','Start scene C at 120 BPM. Play one bar, then let the first hit echo for two bars. At six seconds, land on the pulse of scene B. Six breaks connect the eight parts of a set.')),
        ('03','MATHESIS',tr('反復に揺れを作る','Vary the repetition'),tr('数式の動きを音の変化に使います。演奏の設定を保存し、音声はFLACで書き出せます。','Use mathematical patterns to vary the sound. Save your settings and export audio as FLAC.'))]
    rows = ''.join(f'<article><b>{n}　{tag}</b><h2>{h}</h2><p>{d}</p></article>' for n,tag,h,d in sections)
    out = root/path.strip('/')
    out.mkdir(parents=True, exist_ok=True)
    score = ''
    for bar, (name, color, levels) in enumerate([
        ('C', '#ff814f', [1,.9,1,.9]), ('FX', '#c4a5fa', [1,.75,.56,.42]),
        ('FX', '#c4a5fa', [.32,.24,.18,.13]), ('B', '#83dfca', [1,1,1,1])]):
        strokes = ''
        for beat, level in enumerate(levels):
            x = beat * 64 + 2
            strokes += f'<path transform="translate({x} 36) scale(1 {level})" d="M0 0Q4 -60 10 0T21 0T30 0T39 0T47 0T55 0H64" stroke="{color}" fill="none" stroke-width="2.5" vector-effect="non-scaling-stroke"/>'
        score += f'<div class="measure"><span>0{bar*2}s<br>{name}</span><svg viewBox="0 0 260 72" aria-hidden="true">{strokes}</svg></div>'
    doc = f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DOWW — {title} | saww</title><meta name="description" content="{desc}">
<link rel="canonical" href="https://sawwaudio.github.io{path}"><link rel="alternate" hreflang="{tr('en','ja')}" href="https://sawwaudio.github.io{alt}">
<link rel="icon" href="/assets/apps/doww/favicon.svg"><link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/senses.css">
<style>
body{{background:#151719;color:#f6f4eb}}main,footer{{width:min(1080px,90%);margin:auto}}
.intro,footer{{display:flex;align-items:center;justify-content:space-between;padding:20px 0;border-bottom:1px solid #393c3e}}main a,footer a{{color:#88dfc9;display:inline-flex;align-items:center;min-height:44px}}
.showcase{{display:grid;grid-template-columns:1.45fr 1fr;gap:6%;align-items:center;padding:5% 0}}
.showcase h1{{margin:0 0 32px}}.showcase h1 img{{width:min(100%,460px);height:auto}}
figure{{margin:0;background:#101214;border-radius:20px;border:1px solid #383c40;padding:7%;min-width:0}}
figcaption,.measure{{display:flex;justify-content:space-between;align-items:center;gap:8px;font:bold 14px monospace;color:#e7e7e2}}
.measure{{border-top:1px solid #303538;padding:22px 0;display:grid;grid-template-columns:3em 1fr}}
figure svg{{width:100%;height:auto;display:block}}figcaption{{padding-bottom:24px;color:#83dfca}}.measure:last-child{{padding-bottom:0}}
main p{{font-size:17px;line-height:1.9;color:#c5c8c8;max-width:31em}}.showcase h2{{font-size:clamp(25px,2.4vw,36px);line-height:1.45;letter-spacing:-.04em;text-wrap:balance}}
main .launch{{color:#17191b;background:#ff814f;font-size:16px;font-weight:bold;border-radius:32px;padding:14px 26px;margin-top:18px;text-decoration:none}}main .launch:hover{{background:#ffab80;color:#16191b}}main small{{display:block;margin-top:10px;color:#b4b9b9}}
.details{{display:grid;grid-template-columns:repeat(3,1fr);gap:4%;padding:44px 0;border-block:1px solid #393c3e}}
article b,.intro b{{color:#ff9468;font: bold 14px monospace;letter-spacing:.06em}}article h2{{font-size:23px;margin:16px 0}}article p{{font-size:16px}}
@media(max-width:740px){{.showcase,.details{{grid-template-columns:1fr;gap:32px}}.showcase{{padding:36px 0}}.showcase h1 img{{width:82%}}.intro{{padding:8px 0}}main p{{font-size:16px}}}}
</style></head><body>{strip_nav('saww',lang=lang)}{appbar(lang,'doww')}
<main><div class="intro"><b>saww　/　{title}</b><a href="{alt}">{tr('English','日本語')}</a></div>
<section class="showcase"><div><h1><img src="/assets/apps/doww/wordmark.svg" alt="DOWW" width="460" height="100"></h1>
<h2>{lead}</h2><p>{desc}</p><a class="launch" href="#break">{tr('8秒の演奏例を読む','Explore the eight-second break')} ↓</a>
<small>{tr('開発中の楽器です。一般配布はまだ始まっていません。','In development. The instrument is not yet available to the public.')}</small></div>
<figure><figcaption><span>01 — 04</span><span>120 BPM　4/4</span></figcaption>{score}</figure></section>
<section class="details" id="break">{rows}</section></main><footer><a href="/saww/#doww">← saww</a><a href="{tr('/','/en/')}#connect">{tr('アプリ一覧','All apps')} →</a></footer></body></html>'''
    (out/'index.html').write_text(protect(doc))
    sitemap = root/'sitemap.xml'
    xml = sitemap.read_text()
    loc = f'<loc>https://sawwaudio.github.io{path}</loc>'
    if loc not in xml:
        sitemap.write_text(xml.replace('</urlset>', f'<url>{loc}</url>\n</urlset>'))
