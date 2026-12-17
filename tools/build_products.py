#!/usr/bin/env python3
"""DAWW と AXIOM VISION の紹介ページ（2026-12-12、オーナー「DAWW とアキシオムビジョンについて、SAE と SSA で共通するサイトに、それぞれのページがあってもいい」）。

python3 tools/build_products.py → daww/index.html・en/daww/index.html・axiom-vision/index.html・en/axiom-vision/index.html
- 見た目（ヘッダー・フッター・CSS）は、いまの index.html・en/index.html からそのまま取る（build.py の後に手で直した所も残る）。
- トップ（index.html・en/index.html）に「SAE と SSA をつなぐ道具」の欄と、フッターのリンクを足す（入っていれば何もしない）。
- sitemap.xml に 4 ページを足す（入っていれば何もしない）。
- 書いてあることは、アプリに実装済みのことだけ。効能はうたわない。
"""
import os, re, html
from asset_version import versioned
from daww_music import add_music
from browser_icons import icon_links
from PIL import Image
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
   ctas=[('SAE で DAWW を開く', SAE + '?open=daw&lang=ja', 'primary'), ('SSA で開く（スタジオの欄）', SSA + '?lang=ja#rack', 'ghost')],
   note='DAWWと音声ファイルの書き出しは共通のPROプランで使えます。セッションビューとワープはSAE版の機能です。',
   k='できること', h='素材を集めて、並べて、仕上げる。',
   cards=[
    ('素材をそのままトラックへ', '自然の録音、実録音の楽器、サンプラーのパッド、ルーパーの録音、SSA の録音を、一覧から押して置くだけ。最大 16 トラック。'),
    ('いま鳴っている音を録る', '● を押すと、SAE で鳴らしている自然と楽器とペダルの音を、そのままクリップとして録れます。'),
    ('トラックごとのエフェクト', 'SAE のペダルを、トラックごとに 6 個まで好きな順でつなげます。書き出しにも、聴いた通りの音で入ります。'),
    ('オートメーション', '音量とパンを、線で時間に沿って動かせます。点を押して足し、ドラッグで動かします。'),
    ('ピアノロール', '実録音の楽器で旋律を打ち込めます。音符は、その楽器のいちばん近い実際の録音から鳴ります。'),
    ('セッションビュー（SAE版）', 'マスを押して、次の小節の頭から繰り返し鳴らすライブ用の画面。シーンでまとめて切り替え、演奏をそのままアレンジに録れます。'),
    ('ワープ（SAE版）', '音の高さを変えずに、素材のテンポを BPM に合わせます。「小節に合わせる」で、ループ素材がちょうど 1・2・4・8 小節に。'),
    ('出どころつきの書き出し', 'WAV に書き出すと、BS.1770 の音量（LUFS）とトゥルーピークを表示し、使った録音のクレジットをファイルに添えます。'),
   ],
   flow_h='SAE・SSA と DAWW', flow_p='SAEとSSAでは、DAWWのプロジェクトをそれぞれのアプリで保存します。続きを編集するときは、曲を作り始めたアプリから開いてください。',
   media=('/assets/p/daww-ja.mp4', '/assets/p/daww-poster-ja.webp', 'DAWW を使っているところ', 'SAE版の操作例（無音）。7トラックの中から1小節を選んでループし、セッションビューで3つのシーンを切り替えます。'),
   gallery=[('/assets/p/daww-arrange-ja.webp', 'アレンジ', 'クリップを選び、「選択をループ」を押すと、その区間を繰り返し聴けます。キーボードでは Shift＋L。', 0),
            ('/assets/p/daww-session-ja.webp', 'セッションビュー', 'マスを押すと次の小節の頭から繰り返し鳴ります。左の ▶ で行（シーン）をまとめて。「● アレンジに録る」で演奏がそのままクリップに。', 0),
            ('/assets/p/daww-pianoroll-ja.webp', 'ピアノロール', '実録音のハープで旋律を打ち込み。音符を押して置き、ドラッグで動かします。', 0),
            ('/assets/p/daww-phone-ja.webp', 'iPhone でも', '音を押してからマスや場所を押せば置けます。指だけで最後まで作れます。', 1)],
  ),
  axv=dict(
   title='AXIOM VISION — 音を形にする｜saww audio ecosystem',
   desc='AXIOM VISION は声や楽器、音声ファイル、SAE・SSA の音をリアルタイムで映像にします。シーンの保存と切り替え、縦動画の録画、直前の映像を残す REWIND の使い方を紹介します。',
   eyebrow='AXIOM VISION', h1='音を形にする。',
   lead='声や楽器の音、音声ファイル、SAE・SSA の演奏をリアルタイムで映像に。気に入った形と色を保存して、曲に合わせて切り替えられます。',
   ctas=[('AXIOM VISION を開く', AXV, 'primary'), ('操作画面を見る ↓', '#live', 'ghost')],
   note='まずは DEMO で。マイクや音声ファイルがなくても試せます。',
   k='つなぎ方', h='音を鳴らして、映像とつなぐ。',
   cards=[
    ('SAE から', 'リールの欄の「◎ AXIOM VISION で映像を作る」を押すと、AXIOM VISION が開いて、いま鳴っている音につながります。'),
    ('SSA から', '「書き出す」の「◎ AXIOM VISION で映像を作る」を押すと、名曲の演奏に合わせて映像が動きます。AXIOM VISION の窓で形を選んで「● REC」を押すと、音つきの動画になります。'),
    ('AXIOM VISION から', 'AXIOM VISION から SAE や SSA を開くと、上に案内が出ます。押すと音が鳴り、映像がその音に反応します。'),
   ],
   flow_h='SAE・SSA と AXIOM VISION', flow_p='SAE と SSA が音を鳴らし、AXIOM VISION がその音を形にします。接続の仕組み（AXIOM LINK）は、鳴っている音を映像の窓へ分けて送るだけで、再生の音には手を加えません。',
   media=('/assets/p/axv.mp4', '/assets/p/axv-poster.webp', 'AXIOM VISION がヒグラシの声を形にしているところ', 'ヒグラシの声に合わせて、細かな輪がほどけ、放射状の模様に変わります。録音はΣ64（Wikimedia Commons、CC BY 4.0）。一部を抜粋し、音量を調整しました。'),
   nav=['ライブ操作', 'シーン', '録画', 'つなぎ方'],
   launch='開く',
   sources=[('SAE を開く', SAE), ('SSA を開く', SSA)],
   live=[
    ('波・光・拍', '音のどこに反応させる？', '「波」は低音で形がうねり、「光」は中音で色が濃くなります。「拍」ではキックに合わせて拡大し、スネアに合わせて残像が伸びます。',
     'HOLD で構図と配色を保ったまま、音に合わせて動かせます。NEXT で次の形へ。', '「光」を選んだパソコンの操作画面。右の DIRECTOR に HOLD・SAVE・NEXT が並ぶ'),
    ('SAVE / SCENES', 'シーンに名前をつけて呼び出す', 'SAVE で形や色の設定をこのブラウザに保存。SCENES で「名前」を押すと、その場面に好きな名前をつけられます。',
     '名前や形で検索して、画像をタップ。音源と画面比率を保ったまま、次の小節に合わせて切り替えられます。', 'シーン名や形を探せる検索欄と、名前をつけたシーンの一覧'),
    ('REC / REWIND', '直前の映像を残す', '縦動画を撮るなら、9:16 を選んで ● REC。マイクや音声ファイルを使うときは、REEL であらかじめ REWIND をオンにしておくと、直前の映像と音を最大10秒まで残せます。',
     'REELで録画の長さと音声の有無を確認できます。「直前を保存」は対応ブラウザ限定の試験機能です。', 'スマホの縦画面。下部のNEXTとRECの間に、保存できる秒数を示す「直前を保存」'),
   ],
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
   note='DAWW and audio export are included in the shared PRO plan. Session view and Warp are available in SAE.',
   k='What it does', h='Gather, arrange, finish.',
   cards=[
    ('Piano roll', 'Write melodies for the real recorded instruments. Each note plays from the closest actual recording of that instrument.'),
    ('Session view in SAE', 'A live screen: tap a slot and it loops from the next bar. Switch whole scenes at once and record the performance straight into the arrangement.'),
    ('Material straight onto tracks', 'Field recordings, real recorded instruments, sampler pads, looper takes and SSA takes: tap one and place it. Up to 16 tracks.'),
    ('Record what is playing', 'Press ● to capture the nature, instruments and pedals playing in SAE as a clip.'),
    ('Effects per track', 'Chain up to six of SAE’s pedals on each track, in any order. Exports sound exactly as you heard them.'),
    ('Automation', 'Draw volume and pan over time. Tap to add a point, drag to move it.'),
    ('Warp in SAE', 'Fit material to the BPM without changing its pitch. “Fit to bars” makes a loop exactly 1, 2, 4 or 8 bars.'),
    ('Export with provenance', 'WAV export shows BS.1770 loudness (LUFS) and true peak, and adds credits for the recordings you used to the file.'),
   ],
   flow_h='SAE, SSA and DAWW', flow_p='SAE and SSA store DAWW projects separately. To keep working on a track, open DAWW in the app where you started it.',
   media=('/assets/p/daww-en.mp4', '/assets/p/daww-poster-en.webp', 'DAWW in use', 'In SAE, loop one bar in a seven-track arrangement, then switch between three scenes in Session view. Silent demo.'),
   gallery=[('/assets/p/daww-arrange-en.webp', 'Arrangement', 'Select one or more clips, then tap “Loop selection” or press Shift+L to hear just that section on repeat.', 0),
            ('/assets/p/daww-session-en.webp', 'Session view', 'Tap a slot and it loops from the next bar. ▶ on the left launches a whole row (scene). “● Record to arrangement” turns the performance into clips.', 0),
            ('/assets/p/daww-pianoroll-en.webp', 'Piano roll', 'A melody on the real recorded harp. Tap to add notes, drag to move them.', 0),
            ('/assets/p/daww-phone-en.webp', 'On iPhone too', 'Tap a sound, then tap a slot or a spot on the timeline. You can finish a track with just your fingers.', 1)],
  ),
  axv=dict(
   title='AXIOM VISION — giving sound a form | saww audio ecosystem',
   desc='AXIOM VISION turns live sound, audio files and music from SAE or SSA into real-time visuals. Learn how to save scenes, switch on the beat, record reels and use REWIND.',
   eyebrow='AXIOM VISION', h1='Giving sound a form.',
   lead='Turn a voice, an instrument, an audio file or music from SAE or SSA into live visuals. Save the shapes and colors you like, then switch scenes as the music changes.',
   ctas=[('Open AXIOM VISION', AXV, 'primary'), ('See the controls ↓', '#live', 'ghost')],
   note='Try DEMO first. You can start without a microphone or an audio file.',
   k='How to connect', h='Play the sound, connect the visuals.',
   cards=[
    ('From SAE', 'In the reel section, press “◎ Make visuals in AXIOM VISION”. AXIOM VISION opens and connects to the sound playing now.'),
    ('From SSA', 'In Export, press “◎ Make visuals in AXIOM VISION”. The visuals follow the performance. Pick a shape and press ● REC in AXIOM VISION to record a video with sound.'),
    ('From AXIOM VISION', 'When AXIOM VISION opens SAE or SSA, a bar appears at the top. Press it to play; the visuals react to the sound.'),
   ],
   flow_h='SAE, SSA and AXIOM VISION', flow_p='SAE and SSA play the sound; AXIOM VISION gives it a form. The link between them (AXIOM LINK) only sends a copy of the sound to the visuals window without changing playback.',
   media=('/assets/p/axv.mp4', '/assets/p/axv-poster.webp', 'AXIOM VISION giving form to a cicada call', 'Small rings unfold into a radial pattern as a cicada calls. Audio excerpt from Tanna japonensis by Σ64 (Wikimedia Commons, CC BY 4.0), with levels adjusted.'),
   nav=['Live controls', 'Scenes', 'Recording', 'Connect'],
   launch='Open',
   sources=[('Open SAE', SAE + '?lang=en'), ('Open SSA', SSA + '?lang=en')],
   live=[
    ('波・光・拍', 'What moves the image?', 'Choose 波 (wave) to bend shapes with the bass, or 光 (light) to deepen colors with the mids. With 拍 (beat), the kick drives the zoom and the snare leaves a trail.',
     'Press HOLD to keep the composition and palette as the image responds to sound. Press NEXT to move to the next form.', 'Desktop view with 光 selected and HOLD, SAVE and NEXT in the Director panel'),
    ('SAVE / SCENES', 'Name and find a scene', 'SAVE stores the current shape and colors in this browser. Open SCENES to give the scene a name.',
     'Search by name or form and tap a thumbnail to switch looks without changing the audio source or aspect ratio. With a steady beat, you can cue the change for the next bar.', 'Named scenes with a search field for names and forms'),
    ('REC / REWIND', 'Catch the last few seconds', 'Choose 9:16 and press ● REC for a vertical video. With a microphone or audio file, turn on REWIND in REEL ahead of time to capture up to the last 10 seconds of video and sound.',
     'Check the recording length and audio status in REEL. Tap 直前を保存 to save the clip. REWIND is experimental and requires a supported browser.', 'The mobile REWIND button shows available seconds between NEXT and REC.'),
   ],
  ),
  sec_k='Connecting SAE and SSA', sec_h='DAWW finishes the sound. AXIOM VISION gives it form.',
  sec_cards=[('DAWW', 'Arrange material on tracks and finish it with effects, automation and warp.', '/en/daww/'), ('AXIOM VISION', 'Gives sound a form: the sound you play becomes shapes you can see and shape while you make a reel.', '/en/axiom-vision/')],
  more='Learn more', foot_h='Sister app',
 ),
}


LIVE_VIEWS = ('live', 'scenes', 'rewind')


def axv_header(head, t):
    # Keep the shared language menu, but don't offer SAE's installer for AXIOM VISION.
    start = head.index('>', head.index('<nav class="links"')) + 1
    end = head.index('</nav>', start)
    lang = head.index('<span class="langsw ', start, end)
    switch = head[lang:head.index('</span>', lang, end) + len('</span>')]
    links = ''.join(f'<a href="#{anchor}">{e(label)}</a>'
                    for anchor, label in zip((*LIVE_VIEWS, 'ch'), t['nav']))
    launch = f'<a class="btn primary small keep" href="{AXV}" aria-label="{e(t["ctas"][0][0])}">{e(t["launch"])}</a>'
    head = head[:start] + links + switch + launch + head[end:]
    # Center the logo so a square share preview retains the entire mark.
    preview = 'assets/apps/axiom/share-axiom.png'
    with Image.open(os.path.join(ROOT, preview)) as image:
        values = {'': SITE + preview, ':width': image.width, ':height': image.height, ':alt': 'AXIOM VISION'}
    for suffix, value in values.items():
        tag = f'<meta property="og:image{suffix}" content="'
        head = re.sub(tag + '[^"]*">', tag + e(str(value)) + '">', head, count=1)
    return head.replace('</head>', '<link rel="stylesheet" href="/assets/p/axiom-live.css"></head>')


def axv_screens(t, wh):
    views = []
    for view, (label, title, text, note, alt) in zip(LIVE_VIEWS, t['live']):
        src = f'/assets/p/axv-{view}.webp'
        views.append(
            f'<article id="{view}" aria-labelledby="{view}-title">'
            f'<img src="{versioned(src)}" alt="{e(alt)}" {wh(src)} loading="lazy" decoding="async">'
            f'<div><p class="av-label">{e(label)}</p><h2 id="{view}-title">{e(title)}</h2>'
            f'<p>{e(text)}</p><p>{e(note)}</p></div></article>'
        )
    return '<div class="wrap av-screens">' + '\n'.join(views) + '</div>\n'


def app_identity(head, key, name):
    # The shared template belongs to SAE. Bookmarks must identify this app instead.
    label = "SAV" if key == "axv" else "DAWW"
    head = head.replace('name="application-name" content="SAE"', f'name="application-name" content="{label}"')
    directory = "/assets/apps/" + ("axiom" if key == "axv" else "daww")
    head = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>', '', head)
    head = re.sub(r'<meta name="apple-mobile-web-app-title"[^>]*>',
                  icon_links(directory) + f'<meta name="apple-mobile-web-app-title" content="{label}">', head)
    head = re.sub(r'<meta property="og:site_name"[^>]*>',
                  f'<meta property="og:site_name" content="{e(name)}">', head)
    return head


def page(lang, key, slug):
    tpl = open(os.path.join(ROOT, 'index.html' if lang == 'ja' else 'en/index.html'), encoding='utf-8').read()
    t = T[lang][key]
    path = ('/' if lang == 'ja' else '/en/') + slug + '/'
    ja_p, en_p = '/' + slug + '/', '/en/' + slug + '/'
    head = app_identity(tpl[:tpl.index('<main')], key, t['eyebrow'])
    if key == "axv":
        head = axv_header(head, t)
        # Keep the app identity and the language picker on one line.
        home = '/axiom-vision/' if lang == 'ja' else '/en/axiom-vision/'
        head = re.sub(r'<a class="brand"[^>]+>.*?<em class="site-tag">',
                      f'<a class="brand" href="{home}" aria-label="AXIOM VISION"><img src="/assets/apps/axiom/favicon.svg" alt="" width="30" height="30"><span class="bname"><b>AXIOM VISION</b><em class="site-tag">',
                      head, count=1)
    else:
        brand = (f'<a class="brand" href="{path}"><img class="daww-brand" '
                 'src="/assets/apps/daww/wordmark.svg" width="106" height="24" alt="DAWW"></a>')
        head = re.sub(r'<a class="brand"[^>]*>.*?</a>', brand, head, count=1)
        head = re.sub(r'<meta property="og:image"[^>]*>',
                      f'<meta property="og:image" content="{SITE}assets/apps/daww/share-d.png">', head)
        head = re.sub(r'<meta property="og:image:alt"[^>]*>',
                      '<meta property="og:image:alt" content="DAWW">', head)
    head = re.sub(r'<title>.*?</title>', '<title>' + ('SAV' if key == 'axv' else 'DAWW') + '</title>', head, count=1, flags=re.S)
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
                      f'<a class="brand" href="{home}"><img src="/assets/apps/axiom/favicon.svg" alt="" width="38" height="38">AXIOM VISION</a><p style="margin:14px 0 4px">{motto}</p>',
                      foot, count=1)
        foot = re.sub(r'<h4>(?:アプリ|App)</h4><nav>', f'<h4>AXIOM VISION</h4><nav><a href="{AXV}">{e(t["ctas"][0][0])}</a></nav><h4>SAE</h4><nav>', foot, count=1)
    else:
        foot = re.sub(r'<a class="brand".*?</a><p style="margin:14px 0 4px">.*?</p>',
                      brand + f'<p style="margin:14px 0 4px">{e(t["h1"])}</p>', foot, count=1)
    ctas = ''.join('<a class="btn %s" href="%s"%s>%s</a>' % (c, e(u), ' rel="noopener"' if u.startswith('http') else '', e(l)) for l, u, c in t['ctas'])
    cards = ''
    for i, (name, text) in enumerate(t['cards']):
        source = ''
        if i < len(t.get('sources', [])):
            label, href = t['sources'][i]
            source = f'<a class="av-source" href="{e(href)}">{e(label)}</a>'
        cards += f'<article class="role"><h3>{e(name)}</h3><p>{e(text)}</p>{source}</article>'
    mv = t['media']
    caption = e(mv[3])
    if key == 'axv':
        more = 'もう一つの映像作品を見る' if lang == 'ja' else 'Watch the humpback whale film'
        caption += f' <a href="/sawww/#films">{more} →</a>'
        caption = caption.replace('Wikimedia Commons', '<a href="https://commons.wikimedia.org/wiki/File:Tanna_japonensis_v01.ogg">Wikimedia Commons</a>')
        caption = caption.replace('CC BY 4.0', '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>')
    media = '<figure style="margin:0"><div class="pm-media"><video width="1280" height="720" src="%s" poster="%s" muted controls playsinline preload="none" aria-label="%s"></video></div><figcaption class="pm-cap">%s</figcaption></figure>' % (e(versioned(mv[0])), e(versioned(mv[1])), e(mv[2]), caption)
    def wh(img):
        with Image.open(os.path.join(ROOT, img.lstrip('/'))) as image:
            w, h = image.size
        return 'width="%d" height="%d"' % (w, h)
    screens = gallery = ''
    if key == 'axv':
        screens = axv_screens(t, wh)
    else:
        figs = ''.join('<figure%s><img src="%s" alt="%s" %s loading="lazy" decoding="async"><figcaption><b>%s</b>%s</figcaption></figure>' % (' class="g-phone"' if ph else '', e(versioned(img)), e(ti), wh(img), e(ti), e(tx)) for img, ti, tx, ph in t['gallery'])
        gk = {'ja': 'SAE版の操作画面', 'en': 'DAWW in SAE'}[lang]
        gallery = '<section class="tight" aria-labelledby="gh2"><div class="wrap"><p class="kicker">%s</p><h2 id="gh2">%s</h2><div class="gallery">%s</div></div></section>\n' % (e(gk), e(t['eyebrow']), figs)
    main = f'''<main id="main">
<section class="hero" aria-labelledby="h1" style="padding-bottom:56px"><div class="wrap pm-hero"><div>
<p class="eyebrow">{e(t['eyebrow'])}</p><h1 id="h1">{e(t['h1'])}</h1><p class="lead">{e(t['lead'])}</p>
<div class="ctas">{ctas}</div>
<p class="note">{e(t['note'])}</p>
</div>{media}</div></section>
{screens}<section class="tight" aria-labelledby="ch" style="background:var(--bg2);border-block:1px solid var(--line)"><div class="wrap"><p class="kicker">{e(t['k'])}</p><h2 id="ch">{e(t['h'])}</h2>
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
    out[pre + 'daww/index.html'] = add_music(page(lang, 'daww', 'daww'), lang)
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
