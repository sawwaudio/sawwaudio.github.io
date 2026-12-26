"""SAE 2026.12.18 のページ群に、共通の上部バーとフッターを書き込む。

対象は手で書いているページ（アルバム・試聴と価格・クレジット・制作依頼）。各ページの中身には触れず、
<!-- sae-bar --> と <!-- sae-foot --> の印のあいだだけを置き換えるので、何度実行しても同じ結果になる。
saww 全体へのリンクと六感の並びは saw/data/site.json から作る（事実・リンクを作らない）。

使い方：python3 tools/sae_album_nav.py
"""
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
import json
import os
import re

from asset_version import versioned

ROOT = Path(__file__).resolve().parents[1]
SITE = json.loads((ROOT / "saw/data/site.json").read_text())
ALBUM = "/saww/sae-20261218/"

# (key, href, 日本語, English, そのページで曲に合わせて href を書き換える data 属性)
TABS = (
    ("album", ALBUM, "アルバム", "Album", {"store": "data-film"}),
    ("store", ALBUM + "store/", "購入", "Buy", {}),
    ("credits", ALBUM + "credits.html", "クレジット", "Credits", {"album": "data-credits", "store": "data-credits"}),
    ("production", "/saww/album-production/", "制作依頼", "Commission", {}),
)

# saww（聴覚）の活動。/saww/ の各セクションへ。
ACTIVITY = (
    ("#saww-audio-ecosystem", "SAE", "SAE"), ("#sound-archeology", "SSA", "SSA"),
    ("#doww", "DOWW", "DOWW"), ("#daww", "DAWW", "DAWW"),
    ("#mixes", "DJ Mix", "DJ Mix"), ("#schedule", "出店・DJ予定", "Events"),
)
SENSE_EN = {"saw": "Scent", "saww": "Sound", "sawww": "Sight", "taste": "Taste", "sou": "Touch", "yu": "Sixth sense"}
INTRO_EN = "Selecting, improvising and generating sound, guided by the sounds and rhythms of nature and by texture and structure."

PAGES = {
    "album": {"file": "saww/sae-20261218/index.html", "bilingual": False},
    "store": {"file": "saww/sae-20261218/store/index.html", "bilingual": True,
              "legal": True},
    "credits": {"file": "saww/sae-20261218/credits.html", "bilingual": False},
    "production": {"file": "saww/album-production/index.html", "bilingual": False,
                   "extra": (("/sawww/#design", "デザイン制作", "Design"), ("/saw/space/", "香りの空間演出", "Scent for spaces"))},
}


def label(ja, en, bilingual):
    if not bilingual:
        return escape(ja)
    return f'<span lang="ja">{escape(ja)}</span><span lang="en">{escape(en)}</span>'


def bar(page):
    cfg = PAGES[page]
    tabs = []
    for key, href, ja, en, hooks in TABS:
        attrs = f' {hooks[page]}' if page in hooks else ""
        current = ' aria-current="page"' if key == page else ""
        tabs.append(f'<a href="{href}"{current}{attrs}>{label(ja, en, cfg["bilingual"])}</a>')
    aria = "SAE 2026.12.18 のページ" if not cfg["bilingual"] else "SAE 2026.12.18"
    return (f'<div class="sae-bar" role="navigation" aria-label="{aria}">'
            f'<a class="sae-bar-home" href="/saww/">saww<small>{label("聴覚", "Sound", cfg["bilingual"])}</small></a>'
            f'<div class="sae-bar-links">{"".join(tabs)}</div></div>')


def foot(page):
    cfg = PAGES[page]
    bi = cfg["bilingual"]
    saww = next(b for b in SITE["brandSites"] if b["id"] == "saww")
    intro = escape(saww["intro"]) if not bi else f'<span lang="ja">{escape(saww["intro"])}</span><span lang="en">{escape(INTRO_EN)}</span>'
    links = [(f'/saww/{anchor}', ja, en) for anchor, ja, en in ACTIVITY] + list(cfg.get("extra", ()))
    acts = "".join(f'<li><a href="{href}">{label(ja, en, bi)}</a></li>' for href, ja, en in links)
    senses = "".join(
        f'<a href="{escape(b["path"])}"{" aria-current=\"true\"" if b["id"] == "saww" else ""}>'
        f'<b>{escape(b["name"])}</b>{label(b["focus"], SENSE_EN[b["id"]], bi)}</a>'
        for b in SITE["brandSites"]
    )
    legal = ""
    if cfg.get("legal"):
        legal = ('<div class="sae-foot-legal"><a href="mailto:info@saw-saww-official.com">Contact</a>'
                 f'<a href="/saw/legal/tokushoho/">{label("特定商取引法に基づく表記", "Legal notice", bi)}</a>'
                 f'<a href="/saw/legal/privacy/">{label("プライバシー", "Privacy", bi)}</a></div>')
    return (f'<div class="sae-foot" role="contentinfo"><div class="sae-foot-in">'
            f'<p class="sae-foot-name"><a href="/saww/">saww</a><small>{label("聴覚", "Sound", bi)}</small></p>'
            f'<p>{intro}</p><ul class="sae-foot-links">{acts}</ul>'
            f'<div class="sae-foot-senses" role="navigation" aria-label="{"感覚から選ぶ" if not bi else "saw"}">{senses}</div>'
            f'{legal}</div></div>')


def place(html, mark, block, where):
    """Replace the marked block, or insert it the first time with `where`."""
    start, end = f"<!-- {mark} -->", f"<!-- /{mark} -->"
    wrapped = f"{start}{block}{end}"
    if start in html:
        return re.sub(re.escape(start) + ".*?" + re.escape(end), lambda _: wrapped, html, count=1, flags=re.S)
    return where(html, wrapped)


def after_body(html, block):
    m = re.search(r"<body[^>]*>", html)
    assert m, "no <body>"
    return html[:m.end()] + block + html[m.end():]


def before_body_end(html, block):
    assert html.count("</body>") == 1
    return html.replace("</body>", block + "</body>", 1)


def checkout_endpoint():
    """曲の購入（tools/saw-checkout の /music）の送り先。build_saw.py の checkout_endpoint() と同じ決まり：
    検証用は環境変数 SAW_SANDBOX_CHECKOUT_URL、本番は site.json の sales.checkoutEndpoint（album.json の sale.enabled が true のとき）。"""
    sandbox = os.environ.get("SAW_SANDBOX_CHECKOUT_URL", "")
    sale = json.loads((ROOT / ALBUM.strip("/") / "album.json").read_text())["sale"]
    url = sandbox or (SITE["sales"]["checkoutEndpoint"] if sale["enabled"] is True else None) or ""
    if url:
        parts = urlsplit(url)
        assert parts.scheme == "https" and parts.netloc and not parts.query and not parts.fragment, url
    return url


from site_policy import PLAYS_URL

def with_checkout(html):
    """<meta name="saww-checkout"> と、CSP の connect-src に決済サーバーの origin を入れる と再生回数の取得先。"""
    url = checkout_endpoint()
    meta = f'<meta name="saww-checkout" content="{escape(url)}">'
    html = re.sub(r'<meta name="saww-checkout" content="[^"]*">', "", html)
    html = html.replace("</head>", meta + "</head>", 1)
    origin = "{0.scheme}://{0.netloc}".format(urlsplit(url)) if url else ""
    connect = "connect-src 'self'" + (f" {origin}" if origin else "") + " " + PLAYS_URL
    html, n = re.subn(r"connect-src [^;\"]+", connect, html, count=1)
    assert n == 1, "store page CSP has no connect-src"
    return html


def sync(page):
    path = ROOT / PAGES[page]["file"]
    html = path.read_text()
    css = f'<link rel="stylesheet" href="{versioned("/assets/sae-album.css")}">'
    html = re.sub(r'<link rel="stylesheet" href="/assets/sae-album\.css[^"]*">', "", html)
    assert html.count("</head>") == 1
    html = html.replace("</head>", css + "</head>", 1)
    html = place(html, "sae-bar", bar(page), after_body)
    html = place(html, "sae-foot", foot(page), before_body_end)
    if page == "store":
        html = with_checkout(html)
    path.write_text(html)


if __name__ == "__main__":
    for name in PAGES:
        sync(name)
    print("synced:", ", ".join(PAGES))
