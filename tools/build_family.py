#!/usr/bin/env python3
"""saww のアプリ 5 つ（SAE・SSA・DOWW・DAWW・AXIOM VISION）を、公式サイトのどのページからも行き来できるようにする
（2026-12-12、オーナー「全てのサイト類を見直して綺麗に回遊出来るように俯瞰して再構築」）。

python3 tools/build_products.py && python3 tools/build_family.py   ← この順で流す（何度流しても同じ結果）
- 見出しのすぐ下に「アプリ」バー（スマホでは上のメニューが隠れるため、ここが行き来の入口になる）。いまのページに印。
- 各ページの下（フッターの前）に「saww のアプリ」の欄（画像つき。いまのアプリは除く）。トップは #connect を作り直す。
- フッターの「姉妹アプリ」の列を「アプリ」にして、同じ順で並べる。
- CSS は assets/site.css の末尾（/* family */ 以降）に入れ、読み込みの ?v= を上げる。
"""
import os, re, html, json
from asset_version import versioned
from site_policy import protect
from senses import strip_nav
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = html.escape
SSA = 'https://sawwaudio.github.io/sound-archeology/'
UTM = 'utm_source=sae_site&utm_medium=referral&utm_campaign=family'
SSA_MEDIA = SSA + 'media/01-haydn-emperor-strings.jpg'
CSSV = '9'
APPS = {
 'ja': [
  ('saw', 'saw', 'saw', '植物は使える', '/saw/', '/saw/assets/og.png', '植物から香りをつくるブランド。ヤードムと香水、空間の香り、音楽と研究。saww のアプリはここから生まれました。'),
  ('sae', 'saww audio ecosystem', 'SAE', '自然を楽器にする', '/', '/assets/v/humpback.webp', '自然の録音を、触って鳴らす楽器に。ルーパー・サンプラー・ペダルで音を作ります。'),
  ('ssa', 'sound archeology', 'SSA', '名曲を、実録の楽器で鳴らす', SSA + 'home.html?' + UTM, SSA_MEDIA, '著作権の切れた名曲を、実際に録音された楽器の音で鳴らして、変えて、重ねます。'),
  ('doww', 'DOWW', 'DOWW', '四つ打ちの低音楽器', '/doww/', '/assets/apps/doww/share.png', '太鼓や弦、動物の声から低音を取り出し、キックとベースを作ります。'),
  ('daww', 'DAWW', 'DAWW', '素材を、曲に仕上げる', '/daww/', '/assets/p/daww-session-ja.webp', 'SAE と SSA で作った音を、トラックに並べ、エフェクトとオートメーションで曲にします。'),
  ('axv', 'AXIOM VISION', 'AXIOM VISION', '音を形にする', '/axiom-vision/', '/assets/p/axv-poster.webp', '鳴らしている音を受け取って、目に見える形にします。そのままリール動画に。'),
 ],
 'en': [
  ('saw', 'saw', 'saw', 'Plants are useful', '/saw/', '/saw/assets/og.png', 'The plant and scent brand behind saww: Yadom inhalers, perfume, scent for spaces, music and research (Japanese).'),
  ('sae', 'saww audio ecosystem', 'SAE', 'Nature as an instrument', '/en/', '/assets/v/humpback.webp', 'Field recordings become instruments you can touch. Make sound with the looper, sampler and pedals.'),
  ('ssa', 'sound archeology', 'SSA', 'Masterpieces on real instruments', SSA + 'en/home.html?' + UTM, SSA_MEDIA, 'Play public-domain masterpieces with real recorded instruments, then change and layer them.'),
  ('doww', 'DOWW', 'DOWW', 'Four-on-the-floor instrument', '/en/doww/', '/assets/apps/doww/share.png', 'Draw out the low notes in recorded drums, strings and animal calls to build kicks and bass lines.'),
  ('daww', 'DAWW', 'DAWW', 'Turn your material into a track', '/en/daww/', '/assets/p/daww-session-en.webp', 'Arrange what you make in SAE and SSA on tracks, and finish it with effects and automation.'),
  ('axv', 'AXIOM VISION', 'AXIOM VISION', 'Giving sound a form', '/en/axiom-vision/', '/assets/p/axv-poster.webp', 'Takes the sound you play and turns it into shapes you can see, ready for a reel.'),
 ],
}
TX = {
 'ja': dict(bar='saw のサイト', fam_k='saww のアプリ', fam_h='作る、仕上げる、形にする。', flow=['SAE・SSA・DOWW で音を作る', 'DAWW で曲に仕上げる', 'AXIOM VISION で形にする'], open='くわしく見る', foot='saww のアプリ', here='いまのページ'),
 'en': dict(bar='saw sites', fam_k='saww apps', fam_h='Make it, finish it, give it form.', flow=['Make sound in SAE, SSA and DOWW', 'Finish it in DAWW', 'Give it form in AXIOM VISION'], open='Learn more', foot='saww apps', here='This page'),
}
PAGES = [('index.html', 'ja', 'sae'), ('en/index.html', 'en', 'sae'), ('daww/index.html', 'ja', 'daww'), ('en/daww/index.html', 'en', 'daww'),
         ('axiom-vision/index.html', 'ja', 'axv'), ('en/axiom-vision/index.html', 'en', 'axv'), ('download/index.html', 'ja', None), ('en/download/index.html', 'en', None)]


def appbar(lang, cur):
    t = TX[lang]
    if cur == "axv":
        labels = ("AXIOM VISION", "異常記録舎" if lang == "ja" else "The Anomaly Press", "デザイン" if lang == "ja" else "Design", "絵" if lang == "ja" else "Art")
        targets = ("#axiom", "#press", "#design", "#art")
        entries = [("axv" if i == 0 else target, label, "", "/sawww/" + target)
                   for i, (target, label) in enumerate(zip(targets, labels))]
    else:
        entries = [(k, short, tag, u) for k, _, short, tag, u, _, _ in APPS[lang] if k in ("sae", "ssa", "doww", "daww")]
        entries.append(("dj", "DJ", "DJ Mix", "/saww/#mixes"))
    items = "".join(f'<a href="{e(url)}"{" aria-current=page" if key == cur else ""}><b>{e(label)}</b><span>{e(tag)}</span></a>'
                    for key, label, tag, url in entries)
    js = '<script>(function(){var w=document.querySelector("#appbar .wrap"),a=w&&w.querySelector("[aria-current]");if(a&&a.offsetLeft+a.offsetWidth>w.clientWidth)w.scrollLeft=a.offsetLeft-16})()</script>'
    return '<nav class="appbar" id="appbar" aria-label="%s"><div class="wrap"><span class="appbar-k">%s</span>%s</div></nav>%s' % (e(t['bar']), e(t['bar']), items, js)


def family(lang, cur, sid='family'):
    t = TX[lang]
    cards = ''
    for k, name, short, tag, u, img, d in APPS[lang]:
        if k == cur or k == 'saw':
            continue
        cards += ('<a class="fam-card fam-%s" href="%s"><span class="fam-img"><img src="%s" alt="" width="640" height="360" loading="lazy" decoding="async"></span>'
                  '<span class="fam-txt"><span class="fam-name">%s</span><span class="fam-tag">%s</span><span class="fam-d">%s</span><span class="fam-more">%s →</span></span></a>') % (k, e(u), e(versioned(img) if img.startswith('/assets/') else img), e(name), e(tag), e(d), e(t['open']))
    flow = ''.join('<li>%s</li>' % e(x) for x in t['flow'])
    return ('<section id="%s" class="family tight" aria-labelledby="%s-h"><div class="wrap"><p class="kicker">%s</p><h2 id="%s-h">%s</h2>'
            '<ol class="fam-flow">%s</ol><div class="fam-grid">%s</div></div></section>\n') % (sid, sid, e(t['fam_k']), sid, e(t['fam_h']), flow, cards)


def sound_library(lang):
    if lang == 'ja':
        title = '好きな音を探して、重ねる。'
        search = 'ヒグラシを鳴らしたまま、クロウタドリのさえずりを重ねてみる。音の名前、録音地、録音者から、次の音を探せます。'
        save = '写真の☆でお気に入りに追加。検索欄の★で絞り込めます。「再生中」に並ぶ音の名前を押すと、その音だけ止まります。'
        caption = '音を探す・重ねる・ひとつだけ止める（無音）'
        action = 'ブラウザーで音を重ねる'
    else:
        title = 'Find a sound. Layer it with another.'
        search = 'Keep the evening cicada playing as you add a blackbird’s song. Search for the next sound by name, recording location or recordist.'
        save = 'Tap ☆ on a photo to save it, then ★ by the search box to see your favorites. Tap a name in Playing to stop just that sound.'
        caption = 'Search, layer and stop a single sound · Silent demo'
        action = 'Try it in your browser'
    media = f'/assets/p/sae-find-{lang}'
    return f"""<div class="feat reveal" id="sound-library">
<div><h3>{e(title)}</h3><p>{e(search)}</p><p>{e(save)}</p>
<a class="btn ghost" href="https://sawwaudio.github.io/audio-ecosystem/?lang={lang}">{e(action)}</a></div>
<figure class="fm phone" style="margin:0"><video width="780" height="1360" style="width:344px;height:auto" controls muted playsinline preload="none" poster="{versioned(media + '.webp')}" src="{versioned(media + '.mp4')}" aria-label="{e(caption)}"></video>
<figcaption class="note" style="margin:0;max-width:344px;padding:12px 16px;color:var(--sub)">{e(caption)}</figcaption></figure></div><!-- /sound-library -->
"""


def footcol(lang):
    t = TX[lang]
    label = "楽曲制作・料金" if lang == "ja" else "Commission music (JP)"
    return '<div><h4>%s</h4><nav>%s</nav></div>' % (e(t['foot']), ''.join('<a href="%s">%s</a>' % (e(u), e(name)) for k, name, short, tag, u, img, d in APPS[lang] if k != 'saw') +
        f'<a href="/saww/album-production/">{label}</a>')


CSS = '''/* family（tools/build_family.py が書く。手で直さない） */
.brand[aria-label="AXIOM VISION"]>img{display:block}
.brand img.daww-brand{display:block;width:106px;height:auto;border-radius:0}
.appbar{border-bottom:1px solid var(--line);background:rgba(7,9,10,.55)}
.appbar .wrap{display:flex;gap:6px;align-items:center;min-height:0;padding:8px 0;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}.appbar .wrap::-webkit-scrollbar{display:none}
.appbar-k{flex:none;font:600 11px/1 var(--la);letter-spacing:.2em;color:var(--dim);margin-right:6px}
.appbar a{flex:none;display:flex;flex-direction:column;justify-content:center;min-height:44px;padding:5px 14px;border-radius:12px;border:1px solid var(--line);color:var(--sub);text-decoration:none;line-height:1.25}
.appbar a b{font:700 13px/1.2 var(--la);color:var(--ink);letter-spacing:.02em}.appbar a span{font-size:11px;color:var(--dim)}
.appbar a:hover{border-color:var(--line2);color:var(--ink)}.appbar a[aria-current]{border-color:rgba(232,195,122,.6);background:rgba(232,195,122,.10)}.appbar a[aria-current] b{color:var(--gold2)}
@media (max-width:700px){.appbar-k{display:none}.appbar .wrap{width:100%;padding:8px 14px}}
.family h2{margin-bottom:10px}
.fam-flow{display:flex;flex-wrap:wrap;gap:6px 14px;list-style:none;padding:0;margin:0 0 30px;color:var(--sub);font-size:14px}.fam-flow li{position:relative}.fam-flow li+li::before{content:"→";margin-right:10px;color:var(--gold)}
.fam-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:18px}
.fam-card{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;background:var(--panel);color:var(--ink);text-decoration:none;transition:border-color .2s,transform .2s}
.fam-card:hover{border-color:var(--line2);transform:translateY(-2px);color:var(--ink)}
.fam-img{display:block;aspect-ratio:16/9;background:#000;overflow:hidden}.fam-img img{width:100%;height:100%;object-fit:cover}
.fam-txt{display:flex;flex-direction:column;gap:4px;padding:18px 20px 20px}.fam-name{font:700 18px/1.3 var(--la)}.fam-tag{color:var(--gold);font-size:14px}.fam-d{color:var(--sub);font-size:14px;line-height:1.7}.fam-more{margin-top:6px;color:var(--gold);font-size:13.5px}
.pm-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:40px;align-items:center}
@media (max-width:900px){.pm-hero{grid-template-columns:1fr;gap:26px}}
.pm-media{border:1px solid var(--line2);border-radius:var(--r);overflow:hidden;background:#000;box-shadow:0 30px 80px rgba(0,0,0,.5)}.pm-media video,.pm-media img{width:100%;height:auto}
.pm-cap{margin:10px 2px 0;color:var(--dim);font-size:12.5px;line-height:1.6}
.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:22px;margin-top:28px}
.gallery figure{margin:0;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel)}.gallery img{width:100%;height:auto;background:#000}
.gallery figcaption{padding:12px 16px 14px;font-size:14px;color:var(--sub);line-height:1.7}.gallery figcaption b{display:block;color:var(--ink);font-size:15px}
@media (min-width:1061px){footer .wrap{grid-template-columns:1.2fr repeat(4,minmax(0,1fr))}}
.gallery .g-phone{display:grid;grid-template-columns:minmax(0,200px) minmax(0,1fr);align-items:center}.gallery .g-phone img{border-right:1px solid var(--line)}
@media(max-width:700px){
 #appbar .wrap{width:100%;gap:0;padding:0 5px}
 #appbar a{flex:1 0 auto;align-items:center;min-height:46px;padding:0 2px;border:none;border-radius:0}
 #appbar a[aria-current]{background:none;box-shadow:inset 0 -2px var(--gold)}
 #appbar:has(a[href*="/saww/#mixes"]) a{flex:1 1 0}
 #appbar a b{font-size:clamp(11px,3.2vw,13px);letter-spacing:0}
 #appbar a span{display:none}
}
'''


def update_whale_film(page, lang):
    # The homepage shares this film with /saww/. Keep the picker, player,
    # thumbnails and structured data on the same version after every rebuild.
    page = re.sub(r'/assets/v/humpback\.(?:mp4|webp)(?:\?v=[a-f0-9]+)?',
                  lambda m: versioned(m[0].split('?')[0]), page)
    note = '抜粋・音量調整' if lang == 'ja' else 'excerpt, levels adjusted'
    credit = (f'<a href="https://freesound.org/people/MBARI_MARS/sounds/496870/">MBARI_MARS</a>'
              f' · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {note} · AXIOM VISION')
    page = re.sub(r'(data-src="/assets/v/humpback\.mp4[^>]+data-credit=")[^"]*"',
                  lambda m: m[1] + e(credit) + '"', page)
    page = re.sub(r'(<p class="cr">[^<]*<span>)<a [^>]*MBARI_MARS.*?</span>',
                  lambda m: m[1] + credit + '</span>', page, count=1)

    def metadata(match):
        entries = json.loads(match[2])
        for entry in entries:
            if entry.get('@type') == 'VideoObject' and '/assets/v/humpback.mp4' in entry.get('contentUrl', ''):
                entry.update(duration='PT10S', uploadDate='2026-12-16')
        return match[1] + json.dumps(entries, ensure_ascii=False) + match[3]

    return re.sub(r'(<script type="application/ld\+json">)(\[.*?\])(</script>)', metadata, page, flags=re.S)


def run():
    for platform in ("mac", "windows"):
        redirect = os.path.join(ROOT, "download", platform, "index.html")
        with open(redirect, encoding="utf-8") as source:
            secured = protect(source.read())
        with open(redirect, "w", encoding="utf-8") as output:
            output.write(secured)
    css_p = os.path.join(ROOT, 'assets/site.css')
    css = open(css_p, encoding='utf-8').read()
    i = css.find('/* family（')
    css = (css[:i] if i >= 0 else css.rstrip('\n') + '\n') + CSS
    open(css_p, 'w', encoding='utf-8').write(css)
    for path, lang, cur in PAGES:
        p = os.path.join(ROOT, path)
        h = open(p, encoding='utf-8').read()
        # The SAE and download pages may also be rebuilt independently.
        h = h.replace('property="og:image" content="https://sawwaudio.github.io/assets/og.jpg"',
                      'property="og:image" content="https://sawwaudio.github.io/assets/apps/sae/share-sae.png"')
        h = re.sub(r'site\.css\?v=\d+', 'site.css?v=' + CSSV, h)
        h = re.sub(r'<nav class="appbar".*?</nav>(<script>\(function\(\)\{var w=document\.querySelector\("#appbar.*?</script>)?', '', h, count=1, flags=re.S)
        h = re.sub(r'<nav class="senses".*?</nav>', '', h)
        if '/assets/senses.css' not in h:
            h = h.replace('</head>', '<link rel="stylesheet" href="/assets/senses.css"></head>')
        sense = 'sawww' if cur == 'axv' else 'saww'
        i = h.index('<header')
        h = h[:i] + strip_nav(sense, lang=lang) + appbar(lang, cur) + h[i:]
        h = h.replace('</footer>', '</footer>' + strip_nav(sense, bottom=True, lang=lang), 1)
        h = re.sub(r'<section id="family".*?</section>\n', '', h, count=1, flags=re.S)
        if cur == 'sae':
            h = update_whale_film(h, lang)
            # Place the library walkthrough first, without duplicating it on rebuild.
            h = re.sub(r'<div class="feat reveal" id="sound-library">.*?<!-- /sound-library -->\n?', '', h, count=1, flags=re.S)
            j = h.index('<div class="feat reveal">', h.index('id="features"'))
            h = h[:j] + sound_library(lang) + h[j:]
            # トップ：#connect（DAWW・AXIOM VISION）を画像つきに作り直す。SSA は上の #sister が大きく紹介している
            h = re.sub(r'<section id="connect".*?</section>\n?', '', h, count=1, flags=re.S)
            sec = family(lang, 'sae', 'connect')
            # SSA のカードは #sister と重なるので外す
            sec = re.sub(r'<a class="fam-card fam-ssa".*?</a>', '', sec, count=1, flags=re.S)
            j = h.index('</section>', h.index('id="sister"')) + len('</section>')
            h = h[:j] + '\n' + sec.rstrip('\n') + h[j:]
        else:
            j = h.index('</main>')
            h = h[:j] + family(lang, cur) + h[j:]
        # フッター「姉妹アプリ」→「アプリ」（同じ順で）
        h = re.sub(r'<div><h4>(?:姉妹アプリ|Sister app|saww のアプリ|saww apps|アプリ|Apps)</h4><nav>(?:(?!</nav>).)*?(?:sound-archeology|/daww/)(?:(?!</nav>).)*</nav></div>', footcol(lang), h, count=1, flags=re.S)
        open(p, 'w', encoding='utf-8').write(protect(h))
        print('family', path)


run()
