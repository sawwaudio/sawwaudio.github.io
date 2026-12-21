"""Regenerate the DOWW pages after build.py and build_products.py.
Run tools/doww_signal.py only when replacing the recordings."""
from pathlib import Path
from site_policy import protect
from senses import strip_nav
from asset_version import versioned
from build_family import appbar, footcol

root = Path(__file__).resolve().parents[1]
base = '/assets/apps/doww/'
app = '/doww/app/'
name = 'https://sawwaudio.github.io'
def asset(f):
    return versioned(base+f)

def dl_tile(name, label, shape=''):
    """保存用ファイルのタイル：名前・形式・大きさ（実ファイルから）。文字リンク「… ↓」の代わり（オーナー 2026-12-19）。"""
    size = (root / base.strip('/') / name).stat().st_size
    mb = f'{size / 1e6:.0f} MB' if size >= 10e6 else f'{size / 1e6:.1f} MB'
    kind = name.rsplit('.', 1)[1].upper()
    title = f'{label}　{shape}' if shape else label
    return (f'<a class="dl-tile" href="{base}{name}" download><span><b>{title}</b><small>{kind}　{mb}</small></span>'
            '<i aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M10 3v10m-4.5-4.5L10 13l4.5-4.5M4 17h12" fill="none" stroke="currentColor" stroke-width="2"/></svg></i></a>')


def kick_section(t):
    # Use content hashes for all recordings, but fetch audio only on a user gesture.
    tracks = ' '.join(f'data-{mode}-{side.lower()}="{asset(f"kick-{mode}-{side}.flac")}"'
                      for mode in ['hit', 'solo', 'mix'] for side in 'AB')
    return f'''<section id="harmonics" aria-labelledby="kickHeading"><div class="wrap kickgrid">
<div class="kickintro"><b class="cap">KICK HARMONICS　/　128 BPM</b>
<h2 id="kickHeading">{t('一打の中の倍音。','Inside a single kick.')}</h2>
<p>{t('AとBを一打ずつ鳴らし、キックの胴鳴りに耳を澄ませてください。次はベースを入れて、同じところを聴き比べてみましょう。','Tap A and B to hear how the body of the kick changes. Then play the loop with bass and listen for the same detail.')}</p></div>
<div id="kickDeck" {tracks} data-side="B" hidden>
<div class="kicktop"><b id="kickState" role="status">{t('AかBをタップして鳴らす','Tap A or B for a single hit')}</b><span id="kickLights" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
<figure class="kickgraph" aria-label="{t('キックの一打の波形','Waveform of a single kick')}">
<div class="kicktrace"><img class="traceA" alt="" src="{asset('kick-trace-A.svg')}" loading="lazy"><img class="traceB" alt="" src="{asset('kick-trace-B.svg')}" loading="lazy"><i id="kickNeedle" hidden></i></div>
<figcaption><span>0</span><span>250 ms</span></figcaption></figure>
<div class="kickab">
<button data-kick="A" aria-pressed="false"><b>A</b>{t('原音','Original')}</button>
<button data-kick="B" aria-pressed="true"><b>B</b>{t('倍音あり','Harmonics')}</button>
</div>
<div class="kickmodes" role="group" aria-label="{t('4小節ループ','Four-bar loops')}">
<button data-kick-loop="solo" aria-pressed="false"><i class="mark"></i>{t('キックのみ','Kick loop')}</button>
<button data-kick-loop="mix" aria-pressed="false"><i class="mark"></i>{t('ベース入り','With bass')}</button>
<button id="kickStop">{t('停止','Stop')}</button></div>
<label id="kickVolume">{t('試聴音量','Level')}<input id="kickGain" type="range" value="18" min="0" max="100"><output for="kickGain">18%</output></label>
<div id="kickFallback" hidden><p role="status">{t('個別再生に切り替えました。音量を下げ、下のプレーヤーでもお試しください。','Individual playback. Lower device volume, then try the player below.')}</p><audio controls preload="none" aria-label="{t('キック試聴','Kick preview')}"></audio></div>
</div>
<div class="kickmore"><p>{t('小さな音量から。ループ中は同じ拍でAとBを切り替えられます。ベースは共通で、キックの音量をそろえています。','Start quietly. Switch A and B on the same beat while looping. The kick is loudness-matched and the bass line stays the same.')}</p>
<a class="ignite" href="{app}#harmonics">{t('DOWWで倍音を調整','Shape harmonics in DOWW')} ↗</a>
<a class="out" download href="{asset('kick-ab.flac')}">{t('比較を保存','Save comparison')}　FLAC · 0:30 ↓</a></div>
</div></section>'''


def information(t):
    return f'''<div class="wrap" id="dowwInfo"><details>
<summary>{t('DOWWについて','About DOWW')}</summary>
<div data-nosnippet><details>
<summary>{t('クレジット・ライセンス','Credits and licenses')}</summary>
<div class="creditgrid">
<div><h3>{t('楽曲と試聴','Music and previews')}</h3>
<p>{t('「潮の目」はDOWW、SAE、SSAで制作したオリジナル曲です。キックの比較、シーンC、低音の比較、ソロはDOWWで演奏しました。','Tidal Seam is an original track made with DOWW, SAE and SSA. The kick comparison, scene C, bass comparison and solo were performed in DOWW.')}</p>
<p><a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a> · Austin McMahon / Versilian Studios &amp; Karoryfer Samples (<a href="https://github.com/sfzinstruments/virtuosity_drums">Virtuosity Drums</a>, Boston), Karoryfer Samples (<a href="https://github.com/sfzinstruments/karoryfer.unruly-drums">Unruly Drums</a>), Versilian Studios LLC / <a href="https://github.com/sgossner/VSCO-2-CE">VSCO-2-CE</a> &amp; <a href="https://github.com/sgossner/VCSL">VCSL</a> contributors, <a href="https://github.com/sawwaudio/audio-ecosystem/blob/c283a951a704d490cd8ed01320e012355ed0a572/CREDITS.md">Wilfredor</a> (forest leaves), <a href="https://commons.wikimedia.org/wiki/File:Black_cat_sound_begging_the_foods.flac">매일 누군가가 도둑맞을 때마다</a> (black cat).</p>
<p>Public domain · <a href="https://archive.org/details/thunderstorm2005-06-06.flac24">Matt DeNardo, Thunderstorm: Arlington, VA</a>.</p></div>
<div><h3>{t('アプリの音色を使うとき','Using sounds from the app')}</h3>
<p>{t('次の音色を使った作品を公開する際は、作者、作品名、出典、ライセンスと変更内容を明記してください。','When sharing work that uses the following sounds, credit the creators and titles, link the sources and license, and note any changes.')}</p>
<p><a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0 Unported</a> · {t('抜粋・加工','Edited excerpts')}</p>
<ul><li>Natural History Museum / BioAcoustica · <a href="https://commons.wikimedia.org/wiki/File:BioAcoustica_15_-_Leptobrachium_montanum_-_Mulu_I_(short).flac">15 – Leptobrachium montanum – Mulu I (short)</a> · <a href="https://commons.wikimedia.org/wiki/File:BioAcoustica_898_4_Apis_mellifera_(Honey_Bee)_78.flac">898 4 Apis mellifera (Honey Bee) 78</a></li>
<li>Alexander Holm · <a href="https://sfzinstruments.github.io/pianos/salamander/">Salamander Grand Piano v3</a> (Yamaha C5), FLAC edition by kinwie</li></ul>
<p>{t('アプリでは「音作り」の下部にある「DOWWについて」から「クレジット・ライセンス」を開いてください。','In the app, open DOWWについて → クレジット・ライセンス at the bottom of 音作り.')}</p></div>
</div></details></div></details></div>'''


def page(ja):
    lang = 'ja' if ja else 'en'
    def t(a,b):
        return a if ja else b
    path = t('/doww/', '/en/doww/')
    alt = t('/en/doww/', '/doww/')
    title = t('四つ打ちの低音楽器','A four-on-the-floor instrument')
    desc = t('キックの余韻と、次のベースが入る瞬間。6本の音を重ねたり抜いたりして、同じテンポのままグルーヴを変えます。','Let the kick ring out, then bring in the bass. Layer and mute six parts to change the groove while the tempo holds steady.')
    song = t('潮の目','Tidal Seam')
    bpm, bars = 122, 80
    seconds = 240 / bpm
    duration_s = bars * seconds
    def stamp(t):
        return f'{int(t)//60}:{int(t)%60:02d}'
    def cue(i, label):
        at = seconds * (i - 1)
        return f'<button data-jump="{at:.6f}"><time>{stamp(round(at))}</time>{label}</button>'
    chapters = ''.join([
        cue(9, t('音程が跳ぶ','Bass leaps')),
        cue(33, t('引き潮','Ebb')),
        cue(41, t('波が戻る','Return')),
        cue(57, t('2本の応答','Bass duet')),
    ])
    master = asset('tidal-seam.flac')
    play = t('再生','Play')
    launch = t('DOWWを開く','Open DOWW')
    start = f'<a class="ignite" href="{app}">{launch} <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><path d="M4 16 16 4M4 4H16V16" fill="none" stroke="currentColor" stroke-width="2"/></svg></a>'
    lanes = ''
    for k,source in [('DOWW',t('キックとベース','Kick and bass')),('SAE',t('パーカッションと持続音','Percussion and sustained notes')),('SSA',t('旋律と和音','Melody and chords'))]:
        lanes += f'''<button type="button" class="lane" aria-pressed="true" data-part="{k.lower()}-loop" data-src="{asset(k.lower()+'-loop.flac')}"><b>{k}</b><span>{source}</span><canvas aria-hidden="true"></canvas><i>ON</i></button>'''
    def cut(n,label,blurb):
        duration = 16 if n in ('low-extraction-ab', 'six-lines') else 8
        return f'''<div class="cut"><button class="round" aria-label="{label} · {play}" data-clip="{n}" data-seconds="{duration}"></button><div><h3>{label}</h3><p>{blurb}</p></div><canvas aria-hidden="true"></canvas><time>0:{duration:02}</time>
        <audio preload="none" src="{base}{n}.flac"></audio></div>'''
    six = cut('six-lines',t('3本から6本へ','From three to six'),'<span id="sixNow" role="status">'+t('4秒ごとに1本ずつ加わります。','A new part enters every four seconds.')+'</span>')
    stages = [('KICK + BASS 1 + MID 1',t('最初の3本','The first three parts')),('BASS 2',t('低音の応答','A low reply')),('MID 2',t('短い刻み','Short accents')),('MID 3',t('長く伸びる音','A sustained note'))]
    steps = ''.join(f'<button data-six="{n*4}" data-title="{label}"><small>0:{n*4:02}</small>{part if n else t("最初の3本","First three")}</button>' for n,(part,label) in enumerate(stages))
    matched = cut('six-lines-ab',t('同じ音量で聴き比べる','Loudness-matched comparison'),t('前半4秒は3本、後半4秒は6本。','Three parts for four seconds, then all six.'))
    comparison = cut('low-extraction-ab',t('低音の比較','Bass comparison'),'<span id="abNow" role="status">A　OFF　→　B　ON</span>')
    cues = ''.join(f'<button data-cue="{n*4}"><small>0:{n*4:02}</small>{label}</button>' for n,label in enumerate([t('キック 1','Kick 1'),t('キック 2','Kick 2'),t('ベース','Bass'),t('合奏','Ensemble')]))
    solo = cut('02',t('裏拍の跳ね方','On the offbeat'),t('キックが響く合間に、短い音が跳ねます。裏拍を追ってから、もう一度キックを聴いてみてください。','Short notes skip between kick drums. Follow the offbeat, then listen to the kick again.'))
    panels = ''
    for i,(k,tag,h,d,link) in enumerate([
        ('live','LIVE',t('6本を出し入れする','Play six parts'), t('パート名をタップしてミュートを切り替えます。鍵盤の上の数字でMID 1〜3を選び、再生中に「音を入力」をオンにして弾くと、そのパートに音が入ります。','Tap a part name to mute or unmute it. Select MID 1, 2 or 3 above the keys. During playback, switch on 音を入力 and play to record into that part.'),''),
        ('math','MATHESIS',t('数式を指で弾く','Play a curve'),t('BASSを選び、図の上をゆっくりなぞります。周期をずらして、同じ小節の中で音が重なる場所を動かせます。','Choose BASS and trace the diagram. Shift the cycles to move the point where the sounds meet within a bar.'),'#mathesis'),
        ('set','SET',t('8部をつないで演奏する','Build a longer set'),t('A〜Dの4シーンをもとに、導入から余韻までを組みます。120 BPMなら1周4分16秒から68分16秒。気に入ったところでHOLD。','Arrange four scenes across eight parts. A cycle runs from 4:16 to 68:16 at 120 BPM. Use HOLD to stay in a part.'),'')]):
        panels+=f'''<details class="touritem" name="tour" data-view="{k}" {"open" if i==0 else ""}><summary><span>{tag}</span>{h}</summary><p>{d}</p><a href="{app}{link}">{t('演奏画面へ','Open instrument')} ↗</a></details>'''
    faq = ''
    for q,a in [
        (t('iPhoneやiPadでも演奏できますか？','Can I play on iPhone or iPad?'),t('SafariでDOWWを開き、本体音量を下げて「再生」を押します。共有メニューの「ホーム画面に追加」から直接起動できます。演奏中は画面を開いたままにしてください。','Open DOWW in Safari. Lower device volume and tap 再生. Use Share → Add to Home Screen for quick access. Keep the screen active while playing. The instrument controls are in Japanese.')),
        (t('オフラインで使うには？','Can I play offline?'),t('最初はオンラインで開きます。初期音色が鳴ったら「音作り」か楽器名を押し、残りの音色も読み込んでください。ライブ前に機内モードで再起動して確かめましょう。','Start online. Tap 音作り or an instrument name to load the rest of the sounds. Before a show, reopen in airplane mode to check the cache.')),
        (t('読み込んだファイルはどこに残りますか？','What happens to imported files?'),t('ファイルは端末内で処理します。次回も使うには「保存」から演奏設定を書き出してください。設定ファイルには音声とファイル名も含まれるので、共有前に内容をご確認ください。','Files are processed on your device. Export your settings from 保存 to use them again. The settings file can include audio and its filename, so check before sharing.')),
        (t('演奏を保存して別の曲に使えますか？','Can I reuse a performance?'),t('「保存」からループをFLACで書き出せます。SETでは現在の16小節を保存します。公開時にクレジットが必要な音色があります。ページ下部の「DOWWについて」から「クレジット・ライセンス」をご確認ください。','Use 保存 to export a FLAC loop. In SET this saves the current 16 bars. Some sounds require attribution. Check Credits and licenses under About DOWW at the bottom of this page before publishing.')),
        (t('音が出ないときは？','What if I hear nothing?'),t('「音声」から試聴して、端末の消音設定とBluetoothの出力先を確認してください。低音は小さなスピーカーで聴き取りにくいため、音量を急に上げず、ヘッドホンでもお試しください。','Try the 音声 test and check mute and Bluetooth routing. Small speakers can hide bass. Try headphones before raising the volume.'))]:
        faq+=f'<details><summary>{q}</summary><p>{a}</p></details>'
    nav = appbar(lang,'doww').replace('</div></nav>',f'<a class="locale" href="{alt}" hreflang="{t("en","ja")}"><b>{t("EN","日本語")}</b></a></div></nav>')
    return protect(f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0c0d0f">
<title>DOWW</title><meta name="apple-mobile-web-app-title" content="DOWW"><meta name="application-name" content="DOWW">
<link rel="apple-touch-icon" sizes="180x180" href="/doww/app/icon-180.png"><meta name="description" content="{desc}">
<link rel="canonical" href="{name}{path}"><link rel="alternate" hreflang="ja" href="{name}/doww/"><link rel="alternate" hreflang="en" href="{name}/en/doww/">
<meta property="og:title" content="DOWW — {title}"><meta property="og:image" content="{name}{base}share.png"><meta property="og:description" content="{desc}"><meta property="og:url" content="{name}{path}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{base}favicon.svg"><link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/senses.css"><link rel="stylesheet" href="{asset('doww.css')}">
<script defer src="{asset('vision.js')}"></script><script defer src="{asset('signal.js')}"></script><script defer src="{asset('kick.js')}"></script><script defer src="{asset('player.js')}"></script>
</head><body><a class="skip" href="#listen">{t('曲を聴く','Listen')}</a>{strip_nav('saww',lang=lang)}{nav}
<main>
<div class="wrap" id="listen">
<div class="mast">
<div class="maincopy"><h1><img src="{base}wordmark.svg" width="480" height="104" alt="DOWW"><span>{title}{t('。','')}</span></h1>
<p>{desc}</p><div class="calls">{start}<button class="hear" data-main><i class="mark"></i><span>{t('曲を聴く','Play track')}</span></button></div>
<div class="mastlinks"><a class="kicklink" href="#harmonics"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M1 7v4M5 3v12M9 1v16M13 5v8M17 7v4" stroke="currentColor" stroke-width="1.8"/></svg>{t('キックの倍音を聴く','Try the kick')}</a>
<a class="watchlink" href="#film"><i class="mark" aria-hidden="true"></i>{t('6本を重ねる演奏を見る','Watch the six parts come in')} <b>0:16</b></a></div>
<small>{t('登録不要　·　ブラウザーで演奏　·　FLAC書き出し','No sign-up　·　Play in your browser　·　FLAC export')}</small></div>
<figure class="knot"><canvas width="920" height="920" id="art" aria-label="{t('曲の低音、中音、高音で変わる立体の結び目','A torus knot driven by three frequency bands')}"></canvas>
<figcaption><a href="#vision">AXIOM VISION</a>　/　TORUS KNOT</figcaption>
<button id="motion" aria-label="{t('映像の動き','Visual motion')}" aria-pressed="true">MOTION</button></figure></div>
<div class="transport" id="tidal-seam">
<button class="round" data-main aria-label="{play} · {song}"></button><div class="song"><b>{song}</b><small>DOWW × SAE × SSA</small></div>
<div class="scrub"><canvas id="master" aria-hidden="true"></canvas><input type="range" id="seek" aria-label="{t('再生位置','Track position')}" value="0" min="0" max="{duration_s:.6f}" step="0.05"></div>
<time id="clock">0:00 / {stamp(duration_s)}</time>
<a class="file" href="{master}" download="saww - Tidal Seam.flac" aria-label="{t('潮の目をFLACで保存','Download Tidal Seam in FLAC')}">FLAC ↓</a>
<audio id="maintrack" preload="none" src="{master}"></audio></div>
<div class="tide-cues" role="group" aria-label="{t('潮の目の聴きどころ','Moments in Tidal Seam')}">{chapters}</div>
<div class="subline"><span>{t('小さな音量からお聴きください。','Start at a low volume.')}</span><span>{bpm} BPM　 /　 G MINOR　 /　 {bars} BARS</span></div>
<p id="err" role="status"></p>
</div>
<nav class="jump"><div class="wrap"><img src="{base}wordmark.svg" width="102" height="22" alt="DOWW"><a href="#listen">{t('曲','Track')}</a><a href="#harmonics">{t('倍音','Kick')}</a><a href="#mix">{t('ミックス','Mix')}</a><a href="#sounds">{t('試聴','Sounds')}</a><a href="#tour">{t('演奏','Play')}</a><a href="#faq">FAQ</a><a class="direct" href="{app}">{t('開く','Launch')} ↗</a></div></nav>
{kick_section(t)}
<section id="mix"><div class="wrap split"><div><b class="cap">01　/　{t("潮の目","TIDAL SEAM")}　　01:50 – 01:58</b>
<h2>{t('3台を、聴き分ける。','Hear the three instruments.')}</h2>
<p>{t('「潮の目」の57〜60小節目。SAEとSSAをオフにすると、低い音にもう1本のベースが高く跳ねて答えます。SAEの細かな刻みと、SSAの上がっていく旋律を順に戻してみてください。','Loop bars 57–60 of Tidal Seam. Mute SAE and SSA to hear a second bass jump up in answer to the first. Bring back the fine pulse of SAE, then the rising melody in SSA.')}</p>
<div class="marks"><button data-jump="{56 * seconds:.6f}">1:50　{t('曲の中で聴く','Hear it in the track')} ▶</button></div></div>
<div class="board"><div class="boardhead"><button id="loopplay"><i class="mark"></i><span>{t('ループ再生','Play loop')}</span></button><span>04 BARS　/　{bpm} BPM</span></div>{lanes}<small role="status" id="mixstatus">{t('各段をタップしてオン・オフ','Tap a row to turn a part on or off')}</small></div></div></section>
<section id="sounds"><div class="wrap">
<div id="six"><div class="filmgrid">
<div class="filmintro"><b class="cap">02　/　SCENE C　　 120 BPM</b>
<h2>{t('キック1本、ベース2本、ミドル3本。','One kick, two bass lines, three mid parts.')}</h2>
<p>{t('最初のベースにもう1本が応えます。短い刻みが加わり、最後に長く伸びる音が小節をつなぎます。','A second bass line answers the first. Short accents join in, then a long note carries the phrase into the next bar.')}</p></div>
<figure class="filmstage" id="film">
<div class="filmimage">
<picture><source media="(max-width: 620px)" srcset="{asset('scene-c-portrait.webp')}"><img src="{asset('scene-c-landscape.webp')}" width="1280" height="720" alt="" loading="lazy"></picture>
<video id="movie" preload="none" muted playsinline disablepictureinpicture aria-hidden="true" data-wide="{asset('scene-c-landscape-inline.mp4')}" data-tall="{asset('scene-c-portrait-inline.mp4')}"></video>
<button type="button" id="watch" aria-label="{t('シーンCの演奏動画を再生','Play scene C video')}"><i class="mark"></i><span>{t('動画を再生','Play film')}</span><time>0:16</time></button>
</div>
<figcaption id="movieStatus" role="status"></figcaption></figure>
<div class="filmpanel">{six}<div class="cues">{steps}</div></div>
</div>
<div class="filmfiles"><span>AXIOM VISION　/　TORUS KNOT</span></div><div class="dl-tiles">{dl_tile('scene-c-landscape.mp4', t('横動画','Landscape'), '16:9')}{dl_tile('scene-c-portrait.mp4', t('縦動画','Portrait'), '9:16')}</div>
<p class="moviecredit">{t('保存用動画はフルHD、音声はFLACです。動画の音が出ない場合はこのページの再生ボタンでお聴きください。','Full HD downloads contain FLAC audio. If your player is silent, play the film on this page.')}</p>
{matched}
<p>{t('LIVEのシーンCで、BASS 2、MID 2、MID 3の順にタップすると、同じ重ね方を試せます。','Try it in LIVE. Select scene C and tap BASS 2, MID 2 and MID 3 in that order.')}</p>
<div class="dl-tiles">{dl_tile('six-lines.flac', t('6本の演奏','Six parts'))}{dl_tile('six-lines-ab.flac', t('音量をそろえた比較','Matched A/B'))}</div></div>
<div id="compare"><b class="cap">A/B　　 120 BPM</b>
<h2>{t('キックが引くと、何が残るか。','What lingers after the kick?')}</h2>
<p>{t('「輪郭補正」を切ったAと、入れたB。同じ1小節を2秒ずつ、音量をそろえて繰り返します。','Each pair repeats the same bar twice at matched loudness. Contour is off for the first two seconds and on for the next two.')}</p>
{comparison}<div class="cues">{cues}</div>
<p>{t('「キック 2」で一打の余韻を、「合奏」で次のベースが入る瞬間を聴いてみてください。演奏画面では「低音」から「輪郭補正」を切り替えられます。','Try Kick 2 for the tail of each hit, then Ensemble for the moment the bass comes in. In DOWW, open 低音 and toggle 輪郭補正 to try it yourself.')}</p>
<a class="out" download="DOWW-Contour-AB.flac" href="{base}low-extraction-ab.flac">{t('比較を保存','Download comparison')}　FLAC · 24 bit · 48 kHz ↓</a></div>
<div id="textures"><b class="cap">DOWW SOLO　/　120 BPM</b>{solo}</div></div></section>
<section id="tour"><div class="wrap showcase">
<div><b class="cap">03　/　LIVE PERFORMANCE</b><h2>{t('手元で、展開を変える。','Shape the next bar.')}</h2>{panels}</div>
<figure class="phone"><img id="panelpic" src="{asset('live.webp')}" data-live="{asset('live.webp')}" data-math="{asset('math.webp')}" data-set="{asset('set.webp')}" alt="DOWW LIVE" width="780" height="1688" loading="lazy"></figure></div>
<div class="wrap split maker"><img src="{asset('edit.webp')}" width="1280" height="820" loading="lazy" alt="DOWW Kick Maker">
<div><b class="cap">KICK MAKER</b><h2>{t('一打の長さで、拍を動かす。','Give the kick room to ring.')}</h2><p>{t('「音作り」でキックを一打ずつ鳴らし、余韻を短く切ったり、次の拍の手前まで伸ばしたり。気に入った一打はFLACで保存できます。','Open 音作り to try one kick at a time. Cut it short or let it ring almost to the next beat. Save the hit you like as a FLAC.')}</p>{start}</div></div></section>
<section id="vision"><div class="wrap"><b class="cap">04　/　AXIOM VISION</b><h2>{t('同じ一打を、ふたつの形で。','One hit, two geometries.')}</h2><p>{t('DOWWの演奏をAXIOM VISIONで映像にしました。ページ冒頭の結び目は、TORUS KNOTの数式をもとに「潮の目」の低域・中域・高域で動きます。','Frames from a DOWW performance visualized in AXIOM VISION. The opening visual adapts the TORUS KNOT equations to three bands of Tidal Seam.')}</p>
<div class="frames">{''.join(f'<figure><img width="1280" height="720" loading="lazy" src="{base}gallery-{i}-0.webp" alt="{label}"><figcaption>{label}</figcaption></figure>' for i,label in [(21,'TORUS KNOT'),(17,'HOPF MAP')])}</div>
<a class="out" href="https://sawwwvision.github.io/axiom-vision/">{t('AXIOM VISIONを開く','Open AXIOM VISION')} ↗</a></div></section>
<section id="faq"><div class="wrap split"><div><b class="cap">05　/　FAQ</b><h2>{t('演奏の前に。','Before you play.')}</h2></div><div>{faq}
</div></div></section>
<div class="wrap end"><img src="{base}wordmark.svg" alt="DOWW" width="240" height="52">{start}</div>
</main><footer>{information(t)}<div class="wrap">{footcol(lang)}<a href="/saww/">saww ↗</a></div></footer>{strip_nav('saww',bottom=True,lang=lang)}</body></html>''')

for code in ('ja','en'):
    sub = 'doww' if code=='ja' else 'en/doww'
    out=root/sub
    out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(page(code=='ja'))
    sitemap=root/'sitemap.xml'
    xml=sitemap.read_text()
    loc=f'<loc>{name}/{sub}/</loc>'
    if loc not in xml:
        sitemap.write_text(xml.replace('</urlset>', f'<url>{loc}</url>\n</urlset>'))
