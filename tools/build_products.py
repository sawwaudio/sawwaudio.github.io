#!/usr/bin/env python3
"""DAWW と AXIOM VISION の紹介ページ（2026-12-12、オーナー「DAWW とアキシオムビジョンについて、SAE と SSA で共通するサイトに、それぞれのページがあってもいい」）。

python3 tools/build_products.py → daww/index.html・en/daww/index.html・axiom-vision/index.html・en/axiom-vision/index.html
- 見た目（ヘッダー・フッター・CSS）は、いまの index.html・en/index.html からそのまま取る（build.py の後に手で直した所も残る）。
- トップ（index.html・en/index.html）に「SAE と SSA をつなぐ道具」の欄と、フッターのリンクを足す（入っていれば何もしない）。
- sitemap.xml に 4 ページを足す（入っていれば何もしない）。
- 書いてあることは、アプリに実装済みのことだけ。効能はうたわない。
"""
import os, re, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://sawwaudio.github.io/'
SAE = SITE + 'audio-ecosystem/'
SSA = SITE + 'sound-archeology/'
AXV = 'https://sawwwvision.github.io/axiom-vision/'
UPDATED = '2026-12-12'
e = html.escape

T = {
 'ja': dict(
  daww=dict(
   title='DAWW — 素材を、曲に仕上げる｜saww audio ecosystem',
   desc='DAWW は saww audio ecosystem（SAE）と sound archeology（SSA）の DAWW。自然の録音・実録音の楽器・サンプラー・ルーパーで作った素材をトラックに並べ、エフェクト・オートメーション・ワープで仕上げて WAV に書き出します。',
   eyebrow='DAWW', h1='素材を、曲に仕上げる。',
   lead='SAE と SSA で作った音を、トラックに並べて、重ねて、仕上げる場所です。ブラウザーで開けて、iPhone でもそのまま操作できます。',
   ctas=[('SAE で DAWW を開く', SAE + '?open=daw', 'primary'), ('SSA で開く（スタジオの欄）', SSA + '#rack', 'ghost')],
   note='DAWW と音声ファイルの書き出しは PRO プランで使えます。プランは SAE と SSA で共通です。',
   k='できること', h='素材を集めて、並べて、仕上げる。',
   cards=[
    ('素材をそのままトラックへ', '自然の録音、実録音の楽器、サンプラーのパッド、ルーパーの録音、SSA の録音を、一覧から押して置くだけ。最大 16 トラック。'),
    ('いま鳴っている音を録る', '● を押すと、SAE で鳴らしている自然と楽器とペダルの音を、そのままクリップとして録れます。'),
    ('トラックごとのエフェクト', 'SAE のペダルを、トラックごとに 6 個まで好きな順でつなげます。書き出しにも、聴いた通りの音で入ります。'),
    ('オートメーション', '音量とパンを、線で時間に沿って動かせます。点を押して足し、ドラッグで動かします。'),
    ('ピアノロール', '実録音の楽器で旋律を打ち込めます。音符は、その楽器のいちばん近い実際の録音から鳴ります。'),
    ('セッションビュー', 'マスを押して、次の小節の頭から繰り返し鳴らすライブ用の画面。シーンでまとめて切り替え、演奏をそのままアレンジに録れます。'),
    ('ワープ', '音の高さを変えずに、素材のテンポを BPM に合わせます。「小節に合わせる」で、ループ素材がちょうど 1・2・4・8 小節に。'),
    ('出どころつきの書き出し', 'WAV に書き出すと、BS.1770 の音量（LUFS）とトゥルーピークを表示し、使った録音のクレジットをファイルに添えます。'),
   ],
   flow_h='SAE・SSA と DAWW', flow_p='SAE と SSA が素材を作る楽器、DAWW がそれを曲にする場所です。サンプラーのパッドとクリップは行き来でき、DAWW で切った区間をサンプラーに戻すこともできます。',
   media=('/assets/p/daww-ja.mp4', '/assets/p/daww-poster-ja.webp', 'DAWW を使っているところ', '再生してから、セッションビューでシーンを順に鳴らしたところ（音なしの画面録画）。'),
   gallery=[('/assets/p/daww-arrange-ja.webp', 'アレンジ', '川・ウグイス・ヒグラシ・ハープ・雨を 5 トラックに。川の音量は線（オートメーション）で上げ下げしています。', 0),
            ('/assets/p/daww-session-ja.webp', 'セッションビュー', 'マスを押すと次の小節の頭から繰り返し鳴ります。左の ▶ で行（シーン）をまとめて。「● アレンジに録る」で演奏がそのままクリップに。', 0),
            ('/assets/p/daww-pianoroll-ja.webp', 'ピアノロール', '実録音のハープで旋律を打ち込み。音符を押して置き、ドラッグで動かします。', 0),
            ('/assets/p/daww-phone-ja.webp', 'iPhone でも', '音を押してからマスや場所を押せば置けます。指だけで最後まで作れます。', 1)],
  ),
  axv=dict(
   title='AXIOM VISION — 音を形にする｜saww audio ecosystem',
   desc='AXIOM VISION のコンセプトは「音を形にする」。SAE・SSAの音やマイク入力を受け取り、目に見える形にする映像アプリです。形を操作しながら、リール動画を作れます。',
   eyebrow='AXIOM VISION', h1='音を形にする。',
   lead='SAEやSSAで再生している音、マイクで拾った声や楽器の音を、リアルタイムで映像にします。音に合わせて動く形を操作しながら、リール動画も作れます。',
   ctas=[('AXIOM VISION を開く', AXV, 'primary'), ('SAE を開く', SAE, 'ghost'), ('SSA を開く', SSA, 'ghost')],
   note='AXIOM VISION は SAE・SSA とは別のサイトで動きます。つないでも、SAE と SSA で鳴っている音そのものは変わりません。',
   k='つなぎ方', h='音を鳴らして、映像とつなぐ。',
   cards=[
    ('SAE から', 'リールの欄の「◎ AXIOM VISION で映像を作る」を押すと、AXIOM VISION が開いて、いま鳴っている音につながります。'),
    ('SSA から', '「書き出す」の「◎ AXIOM VISION で映像を作る」を押すと、名曲の演奏に合わせて映像が動きます。AXIOM VISION の窓で形を選んで「録画」を押すと、音つきの動画になります。'),
    ('AXIOM VISION から', 'AXIOM VISION から SAE や SSA を開くと、上に案内が出ます。押すと音が鳴り、映像がその音に反応します。'),
   ],
   flow_h='SAE・SSA と AXIOM VISION', flow_p='SAE と SSA が音を鳴らし、AXIOM VISION がその音を形にします。接続の仕組み（AXIOM LINK）は、鳴っている音を映像の窓へ分けて送るだけで、再生の音には手を加えません。',
   media=('/assets/p/axv.mp4', '/assets/p/axv-poster.webp', 'AXIOM VISION がヒグラシの声を形にしているところ', 'ヒグラシの録音（Σ64、CC BY 4.0、Wikimedia Commons）を AXIOM VISION で形にしたリール。音ありで再生できます。'),
   gallery=[('/assets/p/axv-app.webp', 'AXIOM VISION の画面', '左が形のステージ、右で形（FORMS）と音の形（SHAPE）を選びます。上で入力を SAE・SSA・マイク・音声ファイルから選べます。', 0),
            ('/assets/p/axv-form2.webp', '同じ音から、別の形', '準周期・液体・反応拡散など、形ごとに音の受け取り方が変わります。', 0),
            ('/assets/p/axv-form9.webp', 'リールにする', '9:16 にして ● REC で、音つきの縦動画になります。', 0)],
  ),
  sec_k='SAE と SSA をつなぐ', sec_h='音を仕上げる DAWW、音を形にする AXIOM VISION。',
  sec_cards=[('DAWW', '素材をトラックに並べて、エフェクト・オートメーション・ワープで曲に仕上げる。', '/daww/'), ('AXIOM VISION', '音を形にする。鳴らしている音を目に見える形にして、操作しながらリールを作る。', '/axiom-vision/')],
  more='くわしく見る', foot_h='姉妹アプリ',
 ),
 'en': dict(
  daww=dict(
   title='DAWW — turn your material into a track | saww audio ecosystem',
   desc='DAWW is the DAWW of saww audio ecosystem (SAE) and sound archeology (SSA). Arrange material made from field recordings, real recorded instruments, the sampler and the looper on tracks, finish it with effects, automation and warp, and export a WAV.',
   eyebrow='DAWW', h1='Turn your material into a track.',
   lead='The place to arrange, layer and finish the sounds you make in SAE and SSA. It opens in your browser and works on iPhone too.',
   ctas=[('Open DAWW in SAE', SAE + '?open=daw&lang=en', 'primary'), ('Open in SSA (Studio)', SSA + '?lang=en#rack', 'ghost')],
   note='DAWW and audio file export are part of the PRO plan. Plans are shared between SAE and SSA.',
   k='What it does', h='Gather, arrange, finish.',
   cards=[
    ('Piano roll', 'Write melodies for the real recorded instruments. Each note plays from the closest actual recording of that instrument.'),
    ('Session view', 'A live screen: tap a slot and it loops from the next bar. Switch whole scenes at once and record the performance straight into the arrangement.'),
    ('Material straight onto tracks', 'Field recordings, real recorded instruments, sampler pads, looper takes and SSA takes: tap one and place it. Up to 16 tracks.'),
    ('Record what is playing', 'Press ● to capture the nature, instruments and pedals playing in SAE as a clip.'),
    ('Effects per track', 'Chain up to six of SAE’s pedals on each track, in any order. Exports sound exactly as you heard them.'),
    ('Automation', 'Draw volume and pan over time. Tap to add a point, drag to move it.'),
    ('Warp', 'Fit material to the BPM without changing its pitch. “Fit to bars” makes a loop exactly 1, 2, 4 or 8 bars.'),
    ('Export with provenance', 'WAV export shows BS.1770 loudness (LUFS) and true peak, and adds credits for the recordings you used to the file.'),
   ],
   flow_h='SAE, SSA and DAWW', flow_p='SAE and SSA are the instruments that make the material; DAWW is where it becomes a track. Sampler pads and clips go both ways: a section cut in DAWW can go back to a sampler pad.',
   media=('/assets/p/daww-en.mp4', '/assets/p/daww-poster-en.webp', 'DAWW in use', 'Playing the arrangement, then launching scenes in the session view (screen recording, no sound).'),
   gallery=[('/assets/p/daww-arrange-en.webp', 'Arrangement', 'River, warbler, cicadas, harp and rain on five tracks. The river volume rides an automation line.', 0),
            ('/assets/p/daww-session-en.webp', 'Session view', 'Tap a slot and it loops from the next bar. ▶ on the left launches a whole row (scene). “● Record to arrangement” turns the performance into clips.', 0),
            ('/assets/p/daww-pianoroll-en.webp', 'Piano roll', 'A melody on the real recorded harp. Tap to add notes, drag to move them.', 0),
            ('/assets/p/daww-phone-en.webp', 'On iPhone too', 'Tap a sound, then tap a slot or a spot on the timeline. You can finish a track with just your fingers.', 1)],
  ),
  axv=dict(
   title='AXIOM VISION — giving sound a form | saww audio ecosystem',
   desc='AXIOM VISION gives sound a form. Visualize sound from SAE, SSA or your microphone in real time. Shape them while you make a reel.',
   eyebrow='AXIOM VISION', h1='Giving sound a form.',
   lead='Turn music from SAE or SSA, your voice or a live instrument picked up by your microphone into moving shapes. Adjust the visuals in real time as you record a reel.',
   ctas=[('Open AXIOM VISION', AXV, 'primary'), ('Open SAE', SAE + '?lang=en', 'ghost'), ('Open SSA', SSA + '?lang=en', 'ghost')],
   note='AXIOM VISION runs on its own site. Connecting it does not change the sound playing in SAE or SSA.',
   k='How to connect', h='Play the sound, connect the visuals.',
   cards=[
    ('From SAE', 'In the reel section, press “◎ Make visuals in AXIOM VISION”. AXIOM VISION opens and connects to the sound playing now.'),
    ('From SSA', 'In Export, press “◎ Make visuals in AXIOM VISION”. The visuals follow the performance; pick a shape and press Record in the AXIOM VISION window to get a video with sound.'),
    ('From AXIOM VISION', 'When AXIOM VISION opens SAE or SSA, a bar appears at the top. Press it to play; the visuals react to the sound.'),
   ],
   flow_h='SAE, SSA and AXIOM VISION', flow_p='SAE and SSA play the sound; AXIOM VISION gives it a form. The link between them (AXIOM LINK) only sends a copy of the sound to the visuals window; playback itself is untouched.',
   media=('/assets/p/axv.mp4', '/assets/p/axv-poster.webp', 'AXIOM VISION giving form to a cicada call', 'A reel made in AXIOM VISION from a recording of Tanna japonensis (Σ64, CC BY 4.0, Wikimedia Commons). Play it with sound.'),
   gallery=[('/assets/p/axv-app.webp', 'The AXIOM VISION screen', 'The stage on the left; pick a form (FORMS) and the sound’s shape (SHAPE) on the right. Choose the input at the top: SAE, SSA, mic or an audio file.', 0),
            ('/assets/p/axv-form2.webp', 'One sound, many forms', 'Quasicrystal, liquid, reaction–diffusion: each form listens to the sound in its own way.', 0),
            ('/assets/p/axv-form9.webp', 'Make it a reel', 'Switch to 9:16 and press ● REC for a vertical video with sound.', 0)],
  ),
  sec_k='Connecting SAE and SSA', sec_h='DAWW finishes the sound. AXIOM VISION gives it form.',
  sec_cards=[('DAWW', 'Arrange material on tracks and finish it with effects, automation and warp.', '/en/daww/'), ('AXIOM VISION', 'Gives sound a form: the sound you play becomes shapes you can see and shape while you make a reel.', '/en/axiom-vision/')],
  more='Learn more', foot_h='Sister app',
 ),
}


def page(lang, key, slug):
    tpl = open(os.path.join(ROOT, 'index.html' if lang == 'ja' else 'en/index.html'), encoding='utf-8').read()
    t = T[lang][key]
    path = ('/' if lang == 'ja' else '/en/') + slug + '/'
    ja_p, en_p = '/' + slug + '/', '/en/' + slug + '/'
    head = tpl[:tpl.index('<main')]
    if key == "axv":
        # Keep the app identity and the language picker on one line.
        home = '/axiom-vision/' if lang == 'ja' else '/en/axiom-vision/'
        head = re.sub(r'<a class="brand"[^>]+>.*?<em class="site-tag">',
                      f'<a class="brand" href="{home}" aria-label="AXIOM VISION"><img src="/assets/axiom-mark.svg" alt="" width="30" height="30"><span class="bname"><b>AXIOM VISION</b><em class="site-tag">',
                      head, count=1)
    head = re.sub(r'<title>.*?</title>', '<title>' + e(t['title']) + '</title>', head, count=1, flags=re.S)
    for name in ('description',):
        head = re.sub(r'<meta name="%s" content="[^"]*">' % name, '<meta name="%s" content="%s">' % (name, e(t['desc'])), head, count=1)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % (SITE + path.lstrip('/')), head, count=1)
    head = re.sub(r'<link rel="alternate" hreflang="ja" href="[^"]*">', '<link rel="alternate" hreflang="ja" href="%s">' % (SITE + ja_p.lstrip('/')), head, count=1)
    head = re.sub(r'<link rel="alternate" hreflang="en" href="[^"]*">', '<link rel="alternate" hreflang="en" href="%s">' % (SITE + en_p.lstrip('/')), head, count=1)
    head = re.sub(r'<link rel="alternate" hreflang="x-default" href="[^"]*">', '<link rel="alternate" hreflang="x-default" href="%s">' % (SITE + ja_p.lstrip('/')), head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % e(t['title']), head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % e(t['desc']), head, count=1)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s">' % (SITE + path.lstrip('/')), head, count=1)
    head = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', '', head, flags=re.S)
    head = head.replace('<link rel="preconnect" href="https://i.ytimg.com" crossorigin>\n', '')
    # 言語の切り替えは、このページの対訳へ
    head = head.replace('data-lsw href="/" hreflang="ja"', 'data-lsw href="%s" hreflang="ja"' % ja_p).replace('data-lsw href="/en/" hreflang="en"', 'data-lsw href="%s" hreflang="en"' % en_p)
    foot = tpl[tpl.index('</main>') + len('</main>'):]
    if key == "axv":
        motto = "音を形にする" if lang == "ja" else "Give sound a form"
        foot = re.sub(r'<a class="brand".*?</a><p style="margin:14px 0 4px">.*?</p>',
                      f'<a class="brand" href="{home}"><img src="/assets/axiom-mark.svg" alt="" width="38" height="38">AXIOM VISION</a><p style="margin:14px 0 4px">{motto}</p>',
                      foot, count=1)
        foot = re.sub(r'<h4>(?:アプリ|App)</h4><nav>', f'<h4>AXIOM VISION</h4><nav><a href="{AXV}">{e(t["ctas"][0][0])}</a></nav><h4>SAE</h4><nav>', foot, count=1)
    ctas = ''.join('<a class="btn %s" href="%s"%s>%s</a>' % (c, e(u), ' rel="noopener"' if u.startswith('http') else '', e(l)) for l, u, c in t['ctas'])
    cards = ''.join('<article class="role"><h3>%s</h3><p>%s</p></article>' % (e(a), e(b)) for a, b in t['cards'])
    mv = t['media']
    autoplay = ' autoplay muted' if key == 'daww' else ' muted controls'
    media = '<figure style="margin:0"><div class="pm-media"><video width="1280" height="720" src="%s" poster="%s"%s loop playsinline preload="metadata" aria-label="%s"></video></div><figcaption class="pm-cap">%s</figcaption></figure>' % (e(mv[0]), e(mv[1]), autoplay, e(mv[2]), e(mv[3]))
    from PIL import Image as _I
    def wh(img):
        w, h = _I.open(os.path.join(ROOT, img.lstrip('/'))).size
        return 'width="%d" height="%d"' % (w, h)
    figs = ''.join('<figure%s><img src="%s" alt="%s" %s loading="lazy" decoding="async"><figcaption><b>%s</b>%s</figcaption></figure>' % (' class="g-phone"' if ph else '', e(img), e(ti), wh(img), e(ti), e(tx)) for img, ti, tx, ph in t['gallery'])
    gk = {'ja': '使っているところ', 'en': 'In use'}[lang]
    gallery = '<section class="tight" aria-labelledby="gh2"><div class="wrap"><p class="kicker">%s</p><h2 id="gh2">%s</h2><div class="gallery">%s</div></div></section>\n' % (e(gk), e(t['eyebrow']), figs)
    main = f'''<main id="main">
<section class="hero" aria-labelledby="h1" style="padding-bottom:56px"><div class="wrap pm-hero"><div>
<p class="eyebrow">{e(t['eyebrow'])}</p><h1 id="h1">{e(t['h1'])}</h1><p class="lead">{e(t['lead'])}</p>
<div class="ctas">{ctas}</div>
<p class="note">{e(t['note'])}</p>
</div>{media}</div></section>
<section class="tight" aria-labelledby="ch" style="background:var(--bg2);border-block:1px solid var(--line)"><div class="wrap"><p class="kicker">{e(t['k'])}</p><h2 id="ch">{e(t['h'])}</h2>
<div class="roles" style="grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));margin-top:28px">{cards}</div></div></section>
{gallery}<section class="tight" aria-labelledby="fh2"><div class="narrow"><h2 id="fh2">{e(t['flow_h'])}</h2><p>{e(t['flow_p'])}</p></div></section>
</main>'''
    return head + main + foot


def ensure_home(lang):
    p = os.path.join(ROOT, 'index.html' if lang == 'ja' else 'en/index.html')
    h = open(p, encoding='utf-8').read()
    L = T[lang]
    h = re.sub(r'<section id="connect".*?</section>\n', '', h, count=1, flags=re.S)  # 作り直す（文言の変更を反映）
    if 'id="connect"' not in h:
        cards = ''.join('<article class="role"><h3>%s</h3><p>%s</p><p style="margin-top:14px"><a class="btn ghost small" href="%s">%s</a></p></article>' % (e(n), e(d), u, e(L['more'])) for n, d, u in L['sec_cards'])
        sec = f'''<section id="connect" class="tight" aria-labelledby="cnh"><div class="wrap"><p class="kicker">{e(L['sec_k'])}</p><h2 id="cnh">{e(L['sec_h'])}</h2>
<div class="roles" style="grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));margin-top:28px">{cards}</div></div></section>
'''
        i = h.index('id="sister"'); i = h.index('</section>', i) + len('</section>')
        sec = '\n' + sec.rstrip('\n')
        h = h[:i] + sec + h[i:]
    if '/daww/">DAWW</a>' not in h:
        col = '<div><h4>%s</h4><nav>' % L['foot_h']
        assert h.count(col) == 1, col
        i = h.index(col); j = h.index('</nav>', i)
        h = h[:j] + '<a href="%s">DAWW</a><a href="%s">AXIOM VISION</a>' % (L['sec_cards'][0][2], L['sec_cards'][1][2]) + h[j:]
    open(p, 'w', encoding='utf-8').write(h)


for lang in ('ja', 'en'):
    ensure_home(lang)
out = {}
for lang in ('ja', 'en'):
    pre = '' if lang == 'ja' else 'en/'
    out[pre + 'daww/index.html'] = page(lang, 'daww', 'daww')
    out[pre + 'axiom-vision/index.html'] = page(lang, 'axv', 'axiom-vision')
for p, s in out.items():
    os.makedirs(os.path.dirname(os.path.join(ROOT, p)), exist_ok=True)
    open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(s)
sm = open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read()
add = ''
for slug in ('daww', 'axiom-vision'):
    for u in (slug + '/', 'en/' + slug + '/'):
        if '<loc>%s%s</loc>' % (SITE, u) not in sm:
            add += f'<url><loc>{SITE}{u}</loc><lastmod>{UPDATED}</lastmod><xhtml:link rel="alternate" hreflang="ja" href="{SITE}{slug}/"/><xhtml:link rel="alternate" hreflang="en" href="{SITE}en/{slug}/"/></url>\n'
if add:
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sm.replace('</urlset>', add + '</urlset>'))
print('built', list(out))
