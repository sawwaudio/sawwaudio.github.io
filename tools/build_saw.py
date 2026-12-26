#!/usr/bin/env python3
"""saw 公式サイト（再構築版）の静的ビルダー。2026-12-12。
python3 tools/build_saw.py → saw/ 以下の全ページ・catalog.js・sitemap.xml・旧URLのリダイレクトを書き出す。

- 商品・価格：saw/data/products.json（商品マスター）だけが出典。published=false は出力しない。
- 問い合わせ・SNS・販売条件・活動実績：saw/data/site.json。
- BASE：GitHub Pages 上の公開パス "/saw/"。正規URLは検証時も公開時も https://sawwaudio.github.io/saw/。
- STAGING は検証表示と検索登録、SALES_ENABLED はサイト内の受注可否を制御する。
- 効能はうたわない。原料は商品マスターの記載のみ。
"""
import json, html, os, re, shutil
from asset_version import versioned
from browser_icons import icon_links
import sae_release
from site_policy import protect
from senses import strip_nav, categories, CATEGORIES
from datetime import datetime
from pathlib import Path
from urllib.parse import urlencode, urljoin, urlsplit

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "saw"
BASE = "/saw/"
CANONICAL = f"https://sawwaudio.github.io{BASE}"
SANDBOX_CHECKOUT_URL = os.environ.get("SAW_SANDBOX_CHECKOUT_URL", "")
STAGING = bool(SANDBOX_CHECKOUT_URL)
SALES_ENABLED = False
YEAR = 2026

P = json.loads((OUT / "data/products.json").read_text(encoding="utf-8"))
S = json.loads((OUT / "data/site.json").read_text(encoding="utf-8"))
PRODUCTS = sorted([p for p in P["products"] if p.get("published")], key=lambda p: p["sortOrder"])
e = html.escape
# Preview only. Live checkout must price bundles server-side before enabling them.
TRIO = P["yadomSet"] if not (SALES_ENABLED or STAGING) else None


def yen(n):
    return f"¥{n:,}"


def pid(p):
    return f"{p['category']}-{p['sku']}"


def purl(p):
    return f"{BASE}products/{p['category']}/{p['sku']}/"


def product_title(p):
    if p["category"] == "yadom":
        return f"Yadom Premium {p['sku']}", p["theme"]
    return f"Perfume {p['sku']}", p["name"]


def plabel(p):
    return " ".join(product_title(p))


def product_description(p):
    return p["description"] if p["verified"]["ingredients"] else p["scene"]


def verified_volume(p):
    return p["volume"] if p["verified"]["volume"] else None


def tax_label():
    value = S["sales"]["taxIncluded"]
    return "" if value is None else ("（税込）" if value else "（税別）")


def img_of(p):
    return p["images"][0] if p.get("images") else None


def product_image_url(p, base=BASE):
    image = img_of(p)
    return urljoin(base, image["src"]) if image else None


def wordmark():
    return f'<a class="logo" href="{BASE}" aria-label="saw ホーム"><img src="{BASE}assets/wordmark.webp" alt="saw" width="448" height="244"></a>'


def mol_svg():
    # 単純な分子構造（六員環＋側鎖）。Yadom のタイルに使う。
    return ('<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3">'
            '<polygon points="60,20 95,40 95,80 60,100 25,80 25,40"/><path d="M60 20V2M95 80l16 9M25 80 9 89M60 100v18"/></g></svg>')


# ───────── 共通の枠 ─────────
NAV = [("products/", "Products", "香りを選ぶ"),
       ("activities/", "Activities", "活動・音・研究"),
       ("business/", "Business", "空間演出・卸売・共同制作"),
       ("contact/", "Contact", "お問い合わせ")]


def structured_data(items):
    return "".join('<script type="application/ld+json">' +
                   json.dumps(item, ensure_ascii=False).replace("<", r"\u003c") + "</script>"
                   for item in items)


def publisher():
    return {"@type": "Organization", "@id": CANONICAL + "#organization", "name": "saw", "url": CANONICAL}


def sense_icons(key):
    directory = {"saww": "/assets/apps/sae", "sawww": "/assets/apps/axiom"}.get(key, f"{BASE}assets/icons/{key}")
    return (f'<link rel="icon" type="image/svg+xml" sizes="any" href="{directory}/favicon.svg">'
            f'<link rel="apple-touch-icon" sizes="180x180" href="{directory}/apple-touch-icon.png">')


def build_bookmark_fallbacks():
    # Safari can use origin-wide defaults even when a page supplies its own icon.
    import struct
    icons = OUT / "assets/icons"
    crest = (icons / "apple-touch-icon.png").read_bytes()
    (icons / "kamon-180.png").write_bytes(crest)
    # Older SAE landing pages advertised these origin-wide icon URLs.
    # Keep the dedicated SAE app icons and visible wordmark separate.
    for legacy, current in (("favicon-site-32.png", "favicon-32.png"),
                            ("icon-site-small.svg", "favicon.svg"),
                            ("icon-site-512.png", "icon-512.png")):
        (ROOT / "assets" / legacy).write_bytes((icons / current).read_bytes())
    sizes = (16, 32, 48)
    images = [(icons / f"favicon-{size}.png").read_bytes() for size in sizes]
    header = struct.pack("<HHH", 0, 1, len(images))
    offset = len(header) + 16 * len(images)
    for size, image in zip(sizes, images):
        header += struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(image), offset)
        offset += len(image)
    for directory in (OUT.parent, OUT):
        for name in ("apple-touch-icon.png", "apple-touch-icon-precomposed.png", "apple-touch-icon-180x180.png"):
            (directory / name).write_bytes(crest)
        (directory / "favicon.ico").write_bytes(header + b"".join(images))


def saw_icons(path):
    if path.startswith("food/"):
        return sense_icons("food")
    # WebKit ranks larger touch icons first, with precomposed winning ties.
    crest = versioned(f"{BASE}assets/icons/icon-512.png")
    return (f'<link rel="apple-touch-icon-precomposed" type="image/png" sizes="512x512" href="{crest}">\n'
            + icon_links(f"{BASE}assets/icons", "saw.webmanifest", (16, 32, 48, 96), touch="kamon-180.png"))


def head(title, desc, path, og_type="website", jsonld=None, og_image=None, noindex=False, og_alt="saw | 植物は使える"):
    canon = CANONICAL + path
    full = title if title.startswith(("saw", "伊寿")) else f"{title} | saw"
    label = {"": "saw", "food/": "伊寿", "products/yadom/": "ヤードム", "products/perfume/": "香水"}.get(path, title.split(" | ")[0])
    if path.startswith(("products/yadom/", "products/perfume/")) and path.count("/") == 3:
        label = re.sub(r"^(Yadom Premium|Perfume) ", "", label)
    # Safari also crops the link preview to a square in the share sheet.
    image_size = ""
    if not og_image:
        og_image = urljoin(CANONICAL, "assets/icons/share-kamon.png")
        og_alt = "sawの家紋。緑の地に白い花と葉の輪。"
        image_size = '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
    ld = structured_data(jsonld or [])
    robots = '<meta name="robots" content="noindex,nofollow">' if (STAGING or noindex) else ""
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(label)}</title>
<meta name="apple-mobile-web-app-title" content="{e(label)}">
<meta name="application-name" content="{e(label)}">
<meta name="description" content="{e(desc)}">
{robots}
<link rel="canonical" href="{e(canon)}">
<meta name="theme-color" content="#138218">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="saw">
<meta property="og:locale" content="ja_JP">
<meta property="og:title" content="{e(full)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{e(canon)}">
<meta property="og:image" content="{e(og_image)}">{image_size}
<meta property="og:image:alt" content="{e(og_alt)}">
<meta name="twitter:card" content="summary_large_image">
{saw_icons(path)}
<link rel="preload" href="{BASE}assets/anton-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{versioned('/saw/assets/saw.css')}">
<link rel="stylesheet" href="/assets/senses.css">
<link rel="stylesheet" href="{versioned('/assets/language-menu.css')}">
{ld}
</head>
<body>
<a class="skip" href="#main">本文へ移動</a>
"""


def header(active, path):
    if active == "space/":
        active = "business/" if path == "space/" else "activities/"
    elif active in ("research/", "about/"):
        active = "activities/"

    def nav_links(show_description=False):
        items = []
        for url, english, japanese in NAV:
            current = ' aria-current="page"' if path == url else ' data-current-section' if active == url else ""
            description = f"<small>{e(japanese)}</small>" if show_description else ""
            items.append(f'<a href="{BASE}{url}"{current}><span>{e(english)}</span>{description}</a>')
        return "".join(items)

    cart_current = ' aria-current="page"' if path == "cart/" else ""
    cart = f'<a class="cartlink" href="{BASE}cart/" aria-label="カート"{cart_current}><span>Cart</span><b data-cart-count hidden>0</b></a>'
    staging = ('<div class="staging">検証用プレビューです。現在の公式サイトは <a href="https://saw-saww-official.com/">saw-saww-official.com</a>。</div>' if STAGING else "")
    shop_categories = categories("saw", BASE + path)
    return f"""{staging}{strip_nav("saw")}
<header class="hd"{" data-home" if not path else ""}><div class="wrap">
{wordmark()}
{shop_categories}
<nav class="nav" aria-label="サイト内メニュー">{nav_links()}</nav>
<details class="menu"><summary aria-label="メニュー">Menu</summary>
<div class="shop-menu">{shop_categories}<nav class="drawer" aria-label="サイト内メニュー">{nav_links(show_description=True)}</nav></div></details>
{cart}
<span data-saw-language hidden></span>
</div></header>
<main id="main">
"""


def brand_overview():
    cards = "".join(f'<a class="next-card" href="{e(b["path"])}"><span><strong>{e(b["name"])}</strong>'
                    f'<small>{e(b["focus"])}</small></span><span aria-hidden="true">↗</span></a>' for b in S["brandSites"])
    return f'<section class="sec soft" id="brands"><div class="wrap"><h2 class="h2">ブランド</h2><div class="next-grid">{cards}</div></div></section>'


def line_link(label, css=None):
    style = f' class="{css}"' if css else ""
    return f'<a{style} href="{e(S["contact"]["lineUrl"])}" rel="noopener">{e(label)}</a>'


def plant_partner_url():
    return f"{BASE}business/collaboration/#plant-partners"


def footer():
    official = next(s for s in S["social"] if s["id"] == "saw")
    prods = "".join(f'<li><a href="{BASE}products/{c}/">{n}</a></li>' for c, n in (("yadom", "Yadom Premium"), ("perfume", "Perfume")))
    legal = "".join(f'<a href="{BASE}legal/{k}/">{v}</a>' for k, v in LEGAL_TITLES.items())
    return f"""</main>
<footer class="ft"><div class="wrap">
<div class="cols">
<div>{wordmark()}<p>{e(S["tagline"])}</p></div>
<div><h2>香りを選ぶ</h2><ul>{prods}<li><a href="{BASE}cart/">カート</a></li></ul></div>
<div><h2>sawを知る</h2><ul><li><a href="{BASE}activities/">活動実績</a></li><li><a href="{BASE}research/">研究</a></li><li><a href="{BASE}about/">sawについて</a></li></ul></div>
<div><h2>相談する</h2><ul><li><a href="{BASE}space/">空間演出</a></li><li><a href="/saww/album-production/">楽曲・アルバム制作</a></li><li><a href="{BASE}business/">事業・共同制作</a></li><li><a href="{BASE}contact/">お問い合わせ</a></li><li>{line_link("LINEで問い合わせる")}</li><li><a href="{e(official["url"])}" rel="noopener">Instagram</a></li></ul></div>
</div>
<nav class="legal" aria-label="規約・表記">{legal}</nav>
<p class="copy">&copy; saw {YEAR}　<a href="#senses">先頭へ ↑</a></p>
</div></footer>
{strip_nav("saw", bottom=True)}
<script src="{versioned('/saw/assets/catalog.js')}"></script>
<script src="{versioned('/saw/assets/saw.js')}" defer></script>
<script src="{versioned('/assets/language-menu.js')}" defer></script>
</body>
</html>
"""


def crumbs(items):
    lis = "".join((f'<li><a href="{u}">{e(t)}</a></li>' if u else f'<li aria-current="page">{e(t)}</li>') for t, u in items)
    return f'<nav class="crumbs wrap" aria-label="パンくず"><ol>{lis}</ol></nav>'


def crumbs_ld(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": t, **({"item": urljoin(CANONICAL, u)} if u else {})}
        for i, (t, u) in enumerate(items) if u is not None or i == len(items) - 1]}


PAGES = []  # (path, include_in_sitemap)


def write(path, body, sitemap=True):
    f = OUT / path / "index.html" if (path == "" or path.endswith("/")) else OUT / path
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(protect(body, checkout_endpoint()), encoding="utf-8")
    PAGES.append((path, sitemap))


def viewer_assets():
    return (f'<link rel="stylesheet" href="{versioned("/saw/assets/viewer.css")}">'
            f'<script src="{versioned("/saw/assets/viewer.js")}" defer></script>')


def page(path, title, desc, active, content, **kw):
    metadata = head(title, desc, path, **kw)
    if 'class="yadom-gallery"' in content:
        sheet = versioned('/saw/assets/yadom.css')
        metadata = metadata.replace("</head>", f'<link rel="stylesheet" href="{sheet}"></head>')
        metadata = metadata.replace("</head>", viewer_assets() + "</head>")
    if 'class="ig-win"' in content:
        metadata = metadata.replace("</head>", '<script src="/assets/instagram-size.js"></script></head>')
    write(path, metadata + header(active, path) + content + footer(), sitemap=not kw.get("noindex"))


# ───────── 商品カード ─────────
def product_image_markup(image, sizes, *, decorative=False, eager=False):
    variants = image.get("variants", {})
    width, height = image.get("width", 312), image.get("height", 390)
    responsive = ""
    if variants:
        sources = {str(width): image["src"], **variants}
        srcset = ", ".join(f"{urljoin(BASE, path)} {w}w" for w, path in sources.items())
        responsive = f' srcset="{e(srcset)}" sizes="{e(sizes)}"'
    loading = "" if eager else ' loading="lazy"'
    alt = "" if decorative else image["alt"]
    return (f'<img src="{e(urljoin(BASE, image["src"]))}"{responsive} alt="{e(alt)}"'
            f'{loading} decoding="async" width="{width}" height="{height}">')


def large_image(image):
    variants = image.get("variants", {})
    return variants[max(variants, key=int)] if variants else image["src"]


def product_gallery(images, sizes, name, series="saw"):
    slides = []
    for index, image in enumerate(images):
        key = f"yadom-shot-{index}"
        src = urljoin(BASE, large_image(image))
        picture = product_image_markup(image, sizes, eager=index == 0)
        slides.append(f"""<input class="vh" type="radio" id="{key}" name="yadom-shot"{" checked" if index == 0 else ""}>
<label for="{key}">{e(image["label"])}</label>
<a href="{e(src)}">{picture}<span class="vh">画像を拡大</span></a>""")
    return f"""<div class="yadom-gallery" role="group" aria-label="商品画像" data-title="{e(name)}" data-series="{e(series)}">
{"".join(slides)}
<p class="note">CG・AIによる画像です。実物と異なる場合があります。</p>
</div>"""


def visual(p, big=False, *, guide=False):
    im = img_of(p)
    if im:
        if guide:
            sizes = "(min-width: 1200px) 350px, (min-width: 960px) 28vw, (min-width: 720px) 38vw, 34vw"
        elif big:
            sizes = "(min-width: 1200px) 532px, (min-width: 900px) 45vw, calc(100vw - 48px)"
        else:
            desktop = "180px" if p["category"] == "yadom" else "275px"
            sizes = f"(min-width: 1060px) {desktop}, (min-width: 720px) 31vw, 46vw"
        return product_image_markup(im, sizes, eager=big)
    light = p.get("color") == "White"
    return (f'<div class="tile{" light" if light else ""}" style="background:{p["colorHex"]}" role="img" aria-label="{e(plabel(p))}（{e(p["color"] or "")}）">'
            f'<span class="cap">YADOM PREMIUM</span>{mol_svg()}<span class="big">{p["sku"]}</span><span class="cap">{e(p["theme"])} · {e((p["color"] or "").upper())}</span></div>')


def card(p):
    nm = p["theme"] if p["category"] == "yadom" else p["name"]
    volume = verified_volume(p)
    th = p["themeJa"] + (f" · {volume}" if volume else "")
    return (f'<a class="card" href="{purl(p)}"><div class="vis">{visual(p)}</div><div class="body">'
            f'<span class="no">{"YADOM" if p["category"]=="yadom" else "PERFUME"} {p["sku"]}</span><span class="nm">{e(nm)}</span>'
            f'<span class="th">{e(th)}</span><span class="pr">{yen(p["price"])}</span></div></a>')


def grid(cat):
    items = [p for p in PRODUCTS if p["category"] == cat]
    return f'<div class="grid g-prod {"y" if cat=="yadom" else "p"}">{"".join(card(p) for p in items)}</div>'


def trio_link():
    if not TRIO:
        return ""
    # 文字リンク1本だった「3本セット」を、3本の写真・値段・お得額が一目でわかるカードに（オーナー 2026-12-19）
    products = [p for p in PRODUCTS if p["category"] == "yadom"]
    saving = products[0]["price"] * TRIO["quantity"] - TRIO["price"]
    thumbs = "".join(f'<img loading="lazy" width="44" height="55" alt="" src="{product_image_url(p)}">' for p in products[:3])
    return (f'<a class="trio-card" href="{BASE}products/yadom/#trio"><span class="trio-thumbs" aria-hidden="true">{thumbs}</span>'
            f'<span class="trio-text"><strong>選べる3本セット</strong><small>{len(products)}種から3本</small><small>単品より{yen(saving)}お得</small></span>'
            f'<b class="trio-yen">{yen(TRIO["price"])}</b><span class="trio-go" aria-hidden="true">↗</span></a>')


def trio_picker():
    if not TRIO:
        return ""
    choices = []
    products = [p for p in PRODUCTS if p["category"] == "yadom"]
    for p in products:
        label = e(p["sku"] + " " + p["theme"])
        choices.append(f"""<div class="trio-item" data-trio-id="{pid(p)}">
<img loading="lazy" width="44" height="55" alt="" src="{product_image_url(p)}">
<div><b>{label}</b><small>{e(p["themeJa"])}</small></div>
<span class="qty"><button type="button" value="-1" aria-label="{label}を減らす" disabled>−</button><output>0</output><button type="button" value="1" aria-label="{label}を増やす">＋</button></span></div>""")
    saving = products[0]["price"] * TRIO["quantity"] - TRIO["price"]
    return f"""<section class="sec" id="trio"><div class="wrap trio-wrap">
<div><span class="kicker">Yadom Premium / 13–18</span><h2 class="h2">選べる3本セット</h2>
<p class="trio-price">{yen(TRIO["price"])} <small>単品より{yen(saving)}お得</small></p>
<p>6種から3本。同じ香りも選べます。</p>
<p class="note">3本ごとに自動で割引。送料は別途{yen(S["sales"]["shippingFee"])}です。</p></div>
<div data-trio hidden>{"".join(choices)}
<div class="trio-action"><span role="status">あと3本</span><button type="button" class="btn" disabled>カートで試算する</button></div></div>
</div></section>"""


def scent_explorer():
    tabs = []
    panels = []
    for index, product in enumerate(PRODUCTS):
        key = pid(product)
        name = product["theme"] if product["category"] == "yadom" else product["name"]
        label = e(plabel(product))
        mixes = [mix for mix in S["mixes"] if key in mix["pairs"]]
        mix_links = "".join(f'<a href="/saww/#{e(mix["id"])}">この香りに合わせたMix · {e(mix["title"])}</a>' for mix in mixes)
        panels.append(f"""<article class="scent-panel" id="scent-{key}">
<div class="scent-art">{visual(product, guide=True)}</div>
<div class="scent-copy">
<header class="scent-heading"><p class="scent-series">{e(product["series"])} {e(product["sku"])}</p>
<h3>{e(name)}</h3>
<p class="scent-theme">{e(product["themeJa"])}</p></header>
{f'<p>{e(product["description"])}</p>' if product["verified"]["ingredients"] else ""}
<p class="scent-scene">{e(product["scene"])}</p>
<div class="scent-action"><span class="scent-price">{yen(product["price"])}</span>
<a class="btn" href="{purl(product)}" aria-label="{label} の詳細を見る">詳しく見る <span aria-hidden="true">↗</span></a></div>
{f'<div class="scent-mixes">{mix_links}</div>' if mix_links else ""}
</div></article>""")
        if index == 0 or product["category"] != PRODUCTS[index - 1]["category"]:
            tabs.append(f'<span class="scent-group" aria-hidden="true">{e(product["category"])}</span>')
        tabs.append(f"""<button type="button" role="tab" id="pick-{key}" aria-controls="scent-{key}" aria-selected="{str(index == 0).lower()}" tabindex="{0 if index == 0 else -1}" aria-label="{label}">
<span class="scent-swatch" style="--scent-color:{e(product["colorHex"])}" aria-hidden="true"></span><span><small>{e(product["sku"])}</small><strong>{e(name)}</strong></span></button>""")
    return f"""<section class="sec scent-section" id="explore" aria-labelledby="explore-title"><div class="wrap">
<div class="sec-hd"><div><span class="kicker">Scent Guide</span><h2 class="h-ja" id="explore-title">香りを選ぶ</h2><p class="lead">番号を選んで、香りを見比べる。</p></div><a class="more" href="{BASE}products/">商品一覧</a></div>
<div class="scent-explorer" data-scent-explorer>
<div class="scent-tabs" role="tablist" aria-label="香りを切り替える" hidden>{"".join(tabs)}</div>
<div class="scent-panels">{"".join(panels)}</div>
</div>
<nav class="scent-categories" aria-label="商品カテゴリ">
<a id="yadom" class="btn ghost small" href="{BASE}products/yadom/">ヤードム一覧</a>
<a id="perfume" class="btn ghost small" href="{BASE}products/perfume/">香水一覧</a>
{trio_link()}
</nav></div></section>"""


def next_pages(links):
    cards = "".join(f'<a class="next-card" href="{e(url)}"><span><strong>{e(title)}</strong><small>{e(detail)}</small></span><span aria-hidden="true">↗</span></a>'
                    for url, title, detail in links)
    return f'<nav class="next-pages" aria-label="関連ページ"><div class="wrap"><h2 class="h2">もう少し、見てみる。</h2><div class="next-grid">{cards}</div></div></nav>'


def product_ld(p):
    d = {"@context": "https://schema.org", "@type": "Product", "name": f"saw {plabel(p)}", "sku": f"saw-{pid(p)}",
         "brand": {"@type": "Brand", "name": "saw"}, "description": product_description(p), "category": p["series"],
         "url": urljoin(CANONICAL, purl(p))}
    if not STAGING and SALES_ENABLED and S["sales"]["taxIncluded"] is not None:
        d["offers"] = {"@type": "Offer", "price": str(p["price"]), "priceCurrency": "JPY", "url": d["url"],
                       "seller": {"@type": "Organization", "name": "saw"}}
    if p.get("images"):
        d["image"] = [urljoin(CANONICAL, large_image(im)) for im in p["images"]]
    return d


# ───────── ページ ─────────
LEGAL_TITLES = {"shopping-guide": "Shopping Guide", "shipping": "Shipping", "returns": "Returns", "privacy": "Privacy",
                "terms": "Terms", "tokushoho": "特定商取引法に基づく表記"}


def featured_film(film, width=720, height=720, *, player_id="saw-film", excerpt=False):
    recording = "録音・抜粋・音量調整" if excerpt else "録音"
    return f"""<figure class="sense-film">
<div class="film-stage">
<video id="{e(player_id)}" controls playsinline preload="none" width="{width}" height="{height}" src="{versioned(film["src"])}" poster="{versioned(film["poster"])}" aria-label="{e(film["title"])}"></video>
<button hidden class="film-start" type="button" aria-label="{e(film["title"])}を音声付きで再生">
<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2 16 9 4 16Z" fill="currentColor"/></svg>
<span>0:10</span></button></div>
<figcaption><strong>{e(film["title"])}</strong><p>{e(film["description"])}</p>
<div class="film-credit"><a href="{e(film["source"])}">{e(film["credit"])}（{recording}）</a><a href="{e(film["licenseUrl"])}">{e(film["license"])}</a></div></figcaption>
</figure>"""


def instagram_post_urls(a):
    """活動に紐づく Instagram 投稿・リールのURLを順に返す。"""
    if a.get("embedProfile"):
        yield a["links"][0]["url"]
        return
    for l in a.get("links", []):
        m = re.fullmatch(r"https://www\.instagram\.com(/(?:p|reel)/[\w-]+)/?", l["url"])
        if m:
            yield f"https://www.instagram.com{m.group(1)}/"


def instagram_post_url(a):
    return next(instagram_post_urls(a), None)


def ig_tile(post, title):
    return (f'<div class="ig"><div class="ig-win"><iframe src="{e(post)}embed/" title="Instagram：{e(title)}" loading="lazy" '
            'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></div>')


def home_instagram_rail():
    by_id = {a["id"]: a for a in S["activities"]}
    featured = S["featuredInstagram"]
    activities = [by_id[key] for key in featured] + [a for a in S["activities"] if a["id"] not in featured]
    posts = {}
    for a in activities:
        for url in instagram_post_urls(a):
            posts.setdefault(url, a)
    if not posts:
        return ""
    cards = "".join(act_card(a, id_prefix="instagram-", post=url) for url, a in posts.items())
    return f"""<div class="instagram-rail" data-instagram-rail>
<div class="instagram-rail-tools"><p class="note">横にスライドして投稿を見る</p>
<div class="instagram-rail-buttons" data-rail-buttons hidden>
<button type="button" aria-controls="instagram" aria-label="前のInstagram投稿" data-rail-prev>←</button>
<button type="button" aria-controls="instagram" aria-label="次のInstagram投稿" data-rail-next>→</button>
</div></div>
<div class="act-grid instagram-track" id="instagram" role="region" aria-label="Instagramの投稿" tabindex="0">{cards}</div>
</div>"""


def toc(items, label="このページの目次"):
    """見たいところへ飛ぶための目次バー（ヘッダーの下に貼り付く）。"""
    links = "".join(f'<a href="#{e(i)}">{e(t)}</a>' for i, t in items)
    return f'<nav class="toc" aria-label="{e(label)}" data-toc><div class="wrap">{links}</div></nav>'


def research_photo(key):
    photo = S["photos"][key]
    return (f'<img class="research-photo" src="{BASE}{e(photo["src"])}" alt="{e(photo["alt"])}" '
            f'loading="lazy" decoding="async" width="{photo["width"]}" height="{photo["height"]}">')


def mix_artwork(mix):
    art = mix["artwork"]
    return (f'<img class="mix-artwork" src="{BASE}{e(art["src"])}" alt="{e(art["alt"])}" '
            f'width="{art["width"]}" height="{art["height"]}" loading="lazy" decoding="async">')


def brand_intro(brand):
    key = brand["id"]
    return f"""<h1{' id="home-title"' if key == "saw" else ""} class="{'h-ja' if key in ('sou', 'yu') else 'h-en'}">{e(brand["name"])}</h1>
<h2>{e(brand["focus"])}</h2>
<p class="lead">{e(brand["intro"])}</p>"""


def build_home():
    brand = next(item for item in S["brandSites"] if item["id"] == "saw")
    series = {"yadom": ("Yadom Premium", "ヤードム"), "perfume": ("Perfume", "香水")}
    featured = []
    for product in PRODUCTS:
        image = img_of(product)
        if pid(product) not in S["featuredProducts"] or not image:
            continue
        category = product["category"]
        english, japanese = series[category]
        featured.append(f"""<a href="{BASE}products/{category}/" class="specimen-card">
{product_image_markup(image, "(min-width: 1200px) 295px, (min-width: 980px) 26vw, 46vw", decorative=True, eager=True)}
<div><strong lang="en">{english}</strong><span>{japanese}一覧 <span aria-hidden="true">↗</span></span></div>
</a>""")
    official = next(social for social in S["social"] if social["id"] == "saw")
    org = {"@context": "https://schema.org", **publisher(), "description": brand["intro"],
           "logo": CANONICAL + "assets/wordmark.webp", "slogan": S["tagline"],
           "email": S["contact"]["email"], "sameAs": [official["url"]]}
    site = {"@context": "https://schema.org", "@type": "WebSite", "publisher": publisher(), "name": "saw", "url": CANONICAL, "inLanguage": "ja"}
    c = f"""<section class="hero brand-intro" aria-labelledby="home-title"><div class="wrap hero-grid">
<div>
{brand_intro(brand)}
<p class="hero-motto"><span lang="en">{e(S["taglineEn"])}</span><strong>{e(S["tagline"])}</strong></p>
<div class="hero-cta"><a class="btn" href="#explore">香りを選ぶ</a><a class="hero-secondary" href="{BASE}space/">空間の香り <span aria-hidden="true">↗</span></a></div>
</div>
<nav class="specimen" aria-label="香りのシリーズ">{"".join(featured)}</nav>
</div></section>

{scent_explorer()}

<section class="sec" id="business"><div class="wrap">
<h2 class="h2">香りの仕事を相談する</h2>
<nav class="scent-services" aria-label="香りの仕事">
<a id="space" href="{BASE}space/"><span lang="en">SCENT FOR SPACE</span><strong>店舗・イベント・自宅の香り</strong></a>
<a href="{BASE}business/"><span lang="en">WHOLESALE / OEM</span><strong>商品の仕入れ・オリジナル製品の開発</strong></a>
<a href="{BASE}business/collaboration/"><span lang="en">COLLABORATION</span><strong>アーティスト・ブランド・地域との協働</strong></a>
</nav>
<div class="links"><a id="philosophy" href="{BASE}about/">sawについて</a><a id="research" href="{BASE}research/">植物研究</a><a id="sound" href="/saww/#mixes">香りと音の制作事例</a></div>
</div></section>

<section class="sec" id="activities"><div class="wrap">
<div class="sec-hd home-activities-heading">
<h2 class="h2">出店・活動実績</h2>
<div class="links"><a href="/saww/#schedule">出店・DJ予定</a><a href="{BASE}activities/">活動実績一覧</a></div>
</div>
{home_instagram_rail()}
</div></section>

<section class="sec paper" id="follow"><div class="wrap split">
<div><h2 class="h2">お問い合わせ</h2>
<div class="hero-cta">{line_link("LINEで問い合わせる", "btn")}<a class="hero-secondary" href="{BASE}contact/#inquiry">メールで問い合わせる <span aria-hidden="true">↗</span></a></div></div>
<div class="sns"><a href="{e(official["url"])}" rel="noopener"><span><b>Instagram</b><br>{e(official["handle"])}</span><span aria-hidden="true">↗</span></a></div>
</div></section>
"""
    c += more_senses("saw")
    page("", "saw | 嗅覚・ヤードム、香水、空間の香り演出", brand["intro"], "", c, jsonld=[org, site])


# The pink summit is the primary Fuji photograph across the six senses.
FUJI = "fuji"
IZU_PHOTOS = {
    "harvest": "雪の富士山を背に、伊豆の畑で土を掘る二人",
    "leaves": "伊豆の畑で陽を受ける野菜の葉脈",
    "fuji": "雪の山頂が紅く染まる富士山",
    "mist": "霞の向こうに浮かぶ富士山",
    "coast": "岬の先に広がる青い海と小島",
    "moon": "雲の上の青空に浮かぶ月",
    "clouds": "海の上で赤く染まる雲",
    "sun": "太陽から海面に伸びる光",
    "ridge": "山の稜線と雲の間にのぞく太陽",
    "horizon": "水平線に重なる太陽",
    "trees": "木立の間に残る橙色の光",
}


def izu_photo(name, section, sizes="(min-width:900px) 44vw, 92vw"):
    src = f"{BASE}assets/izu/{name}"
    width, height = (1087, 1447) if name == "harvest" else (1108, 1477)
    return (f'<a class="izu-photo" data-landscape="{section}" href="{src}.webp">'
            f'<img src="{src}.webp" srcset="{src}-small.webp 480w, {src}.webp {width}w" sizes="{sizes}" '
            f'width="{width}" height="{height}" loading="lazy" alt="{IZU_PHOTOS[name]}"></a>')


def build_food():
    food = S["food"]
    notes = {n["id"]: n for n in S["plantNotes"]}
    readings = "".join(
        f'<a href="{reading_url(note)}"><span>{e(note["title"])}</span><span aria-hidden="true">→</span></a>'
        for note in (notes[food["curryReading"]], notes[food["cookingReading"]])
    )
    members = "".join(
        f'<a href="{e(member["url"])}">{e(member["handle"])} <span aria-hidden="true">↗</span></a>'
        for member in food["members"]
    )
    name = e(next(b["name"] for b in S["brandSites"] if b["id"] == "taste"))
    intro = head(f"{name} | 味覚・伊豆の畑", food["description"], "food/", og_image=urljoin(CANONICAL, "assets/izu/leaves.webp"), og_alt=IZU_PHOTOS["leaves"])
    intro = intro.replace("</head>", viewer_assets() + "</head>")
    write("food/", intro + f"""
<header>{strip_nav("taste")}{categories("taste")}</header>
<main id="main" class="taste">
<section class="taste-field" id="farm">
<div class="taste-language"><span data-saw-language hidden></span></div>
<img src="{BASE}assets/izu/leaves.webp" alt="{IZU_PHOTOS["leaves"]}" width="1108" height="1477" fetchpriority="high">
<div class="wrap"><div class="field-brand"><strong>伊寿</strong><span>味覚</span><p class="taste-mark">saw</p></div><h1>{e(food["title"])}</h1>
<div class="field-nav"><a href="#box">野菜BOX ↓</a><a href="#curry">カレー研究 ↓</a></div></div>
</section>
<section class="wrap taste-intro farm-portrait">{izu_photo("harvest", "伊寿")}<div><span class="kicker">畑の近況</span><h2>伊豆で、自然農にふれる。</h2>
<p class="lead">{e(food["description"])}</p></div></section>
<section id="box" class="taste-box"><div class="wrap split">
<img src="{BASE}assets/izu-box.webp" alt="季節の野菜を詰め合わせたイメージ" width="992" height="1248" loading="lazy">
<div><span class="kicker">{e(food["boxStatus"])}</span><h2 class="h2">季節の野菜BOX</h2>
<p class="lead">{e(food["box"])}</p>
<div class="hero-cta"><a class="btn" href="{BASE}contact/?type=food#inquiry">野菜BOXについて聞く</a></div>
</div></div></section>
<section id="curry"><div class="wrap taste-intro"><div><span class="kicker">Izu / Kitchen</span><h2>伊豆野菜のカレー研究</h2>
<p class="lead">{e(food["curry"])}</p>
<div class="spice-readings"><h3>クローブの研究を読む</h3>{readings}</div></div><div class="tasting">
<h3>ひと皿を味わう、三つの問い</h3>
<details open><summary>01　香り</summary><p>ひと口目の前に、立ちのぼる湯気を感じてみる。先に届くのは野菜の青い香り？　それともスパイス？</p></details>
<details><summary>02　甘み</summary><p>野菜だけをひと口。次はカレーと一緒に。甘みがいちばんはっきりするのは、どの瞬間だろう。</p></details>
<details><summary>03　余韻</summary><p>スプーンを置いて、鼻からゆっくり息を吐く。最後に残る香りは、最初と同じだろうか。</p></details>
</div></div></section>
{more_senses("taste")}
</main>
{brand_footer("taste", members)}
{strip_nav("taste", bottom=True)}
<script src="{versioned('/assets/language-menu.js')}" defer></script>
</body></html>""")


def build_products():
    def compare(cat):
        items = [p for p in PRODUCTS if p["category"] == cat]
        is_yadom = cat == "yadom"
        spec_heading = "使用目安" if is_yadom else "容量"
        rows = []
        for product in items:
            name = product["theme"] if is_yadom else product["name"]
            ingredients = " / ".join(product["ingredients"]) if product["verified"]["ingredients"] else "照合中"
            spec_value = P["yadomUsagePeriod"] if is_yadom else verified_volume(product) or "照合中"
            rows.append(f'<tr><th scope="row"><a href="{purl(product)}">{e(product["sku"])} {e(name)}</a></th>'
                        f'<td>{e(product["themeJa"])}</td><td>{e(ingredients)}</td><td>{e(spec_value)}</td>'
                        f'<td class="en">{yen(product["price"])}</td></tr>')
        return (f'<div class="tbl-scroll"><table class="compare"><caption class="vh">{cat} の比較</caption>'
                f'<thead><tr><th scope="col">No.</th><th scope="col">用途</th><th scope="col">原料</th>'
                f'<th scope="col">{spec_heading}</th><th scope="col">価格</th></tr></thead>'
                f'<tbody>{"".join(rows)}</tbody></table></div>')

    il = {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "url": urljoin(CANONICAL, purl(p)), "name": f"saw {plabel(p)}"} for i, p in enumerate(PRODUCTS)]}
    c = f"""{crumbs([("Home", BASE), ("Products", None)])}
<section class="sec"><div class="wrap"><span class="kicker">PRODUCTS</span><h1 class="h-en">PRODUCTS</h1><p class="lead" style="margin-top:12px">Yadom Premium と Perfume のラインアップ。原料と容量は、製品ラベルとの照合が済んだ項目を掲載します。</p>
<nav class="hero-cta" aria-label="商品一覧の目次"><a class="btn ghost small" href="#yadom">ヤードム</a><a class="btn ghost small" href="#perfume">香水</a><a class="btn ghost small" href="#compare">原料・価格を比較</a></nav></div></section>
<section class="sec" id="yadom"><div class="wrap"><div class="sec-hd"><h2 class="h-en" style="font-size:44px">YADOM PREMIUM</h2><a class="more" href="{BASE}products/yadom/">Yadom</a></div>{trio_link()}{grid("yadom")}</div></section>
<section class="sec" id="perfume"><div class="wrap"><div class="sec-hd"><h2 class="h-en" style="font-size:44px">PERFUME</h2><a class="more" href="{BASE}products/perfume/">Perfume</a></div>{grid("perfume")}</div></section>
<section class="sec" id="compare"><div class="wrap"><h2 class="h2">原料・価格をくらべる</h2>{compare("yadom")}<div style="height:28px"></div>{compare("perfume")}</div></section>
"""
    page("products/", "Products", "saw の商品一覧。Yadom Premium 13〜18 と Perfume 01〜04。", "products/", c, jsonld=[il])

    for cat, title, lead, desc in (
        ("yadom", "YADOM PREMIUM", "ヤードムは、香りを嗅覚へ効率よく届けるための道具です。鼻に近づけて3秒、ゆっくり吸い込む。持ち歩いて、場所を選ばず香りを切り替えられます。", "saw Yadom Premium 13〜18。香りを嗅覚へ効率よく届ける、手のひらサイズの吸入アロマ。"),
        ("perfume", "PERFUME", "香水は、香りで空間や雰囲気を変えるための道具です。衣服や寝具、部屋の空気に。", "saw Perfume 01〜04。空間と雰囲気を変える香り。")):
        usage = "".join(f"<li>{e(u)}</li>" for u in P["usage"][cat])
        if cat == "yadom":
            lead += f"使用目安は{P['yadomUsagePeriod']}です。"
        collection = P[f"{cat}CollectionImages"]
        gallery = product_gallery(collection, "(min-width: 1200px) 612px, (min-width: 900px) 51vw, 92vw", title)
        social = dict(og_image=urljoin(CANONICAL, large_image(collection[0])), og_alt=collection[0]["alt"])
        intro = f'<span class="kicker">PRODUCTS / {title}</span><h1 class="h-en">{title}</h1><p class="lead" style="margin-top:12px">{e(lead)}</p>'
        if cat == "yadom" and TRIO:
            intro += f'<div class="hero-cta"><a class="btn" href="#trio">3本を選ぶ　{yen(TRIO["price"])}</a></div>'
        c = f"""{crumbs([("Home", BASE), ("Products", BASE + "products/"), (title.title(), None)])}
<section class="sec yadom-intro"><div class="wrap"><div>{intro}</div>{gallery}</div></section>
{trio_picker() if cat == "yadom" else ""}
<section class="sec"><div class="wrap">{grid(cat)}</div></section>
<section class="sec"><div class="wrap"><span class="kicker">HOW TO USE</span><ol class="steps">{usage}</ol></div></section>"""
        page(f"products/{cat}/", ("ヤードム" if cat == "yadom" else "香水") + "一覧・" + title.title(), desc, "products/", c, **social)

    for p in PRODUCTS:
        build_product(p)


def research_ingredients(product):
    """Group verified label names by the plant they link to, in label order."""
    by_plant = {}
    if not product["verified"]["ingredients"]:
        return by_plant
    for name in dict.fromkeys(product["ingredients"]):
        if name != "Plant-derived Ethanol":  # No source plant specified.
            by_plant.setdefault(S["ingredientResearch"][name], []).append(name)
    return by_plant


def product_readings(product):
    cards = []
    for plant, names in research_ingredients(product).items():
        ingredient = " / ".join(names)
        notes = [n for n in S["plantNotes"] if n.get("plant", n["id"]) == plant]
        first, *others = notes
        extra = ""
        if others:
            links = "".join(f'<a href="{reading_url(n)}">{e(n["title"])} →</a>' for n in others)
            extra = f'<details><summary>{e(first["name"])}をもっと読む（{len(others)}）</summary>{links}</details>'
        cards.append(f"""<div class="ingredient-study">
<a class="reading" href="{reading_url(first)}">{research_photo(plant)}
<span><small>{e(first["name"])} · {e(ingredient)}</small><strong>{e(first["title"])} ↗</strong></span></a>
{extra}</div>""")
    if not cards:
        return ""
    return f"""<section class="sec soft feature"><div class="wrap">
<span class="kicker">Plant Notes</span><h2 class="h2">この香りの植物を読む</h2>
<p class="note">原料にゆかりのある植物や香り成分の研究です。品種や使用部位は論文ごとに異なり、本製品の効能を示すものではありません。</p>
<div class="readings ingredient-studies">{"".join(cards)}</div>
<a class="more" href="{BASE}research/#plants">研究コラム一覧へ →</a>
</div></section>"""


def build_product(p):
    cat = p["category"]
    label = plabel(p)
    ing = ('<ul class="chips">' + "".join(f"<li>{e(x)}</li>" for x in p["ingredients"]) + "</ul>"
           if p["verified"]["ingredients"] else '<p class="note">製品ラベル・製造記録と照合中です。</p>')
    notes = ""
    if p.get("notes") and p["verified"]["ingredients"]:
        n = p["notes"]
        notes = (f'<h2>NOTES</h2><div class="pyramid" role="list" aria-label="香りの構造">'
                 f'<div class="tier" role="listitem"><b>TOP</b><span>{e(" / ".join(n["top"]))}</span></div>'
                 f'<div class="tier" role="listitem"><b>MIDDLE</b><span>{e(" / ".join(n["middle"]))}</span></div>'
                 f'<div class="tier" role="listitem"><b>BASE</b><span>{e(" / ".join(n["base"]))}</span></div></div>')
    usage = "".join(f"<li>{e(u)}</li>" for u in P["usage"][cat])
    caut = "".join(f"<li>{e(u)}</li>" for u in P["cautions"][cat])
    volume = verified_volume(p)
    if cat == "yadom":
        specification = f'<dt>使用目安</dt><dd>{e(P["yadomUsagePeriod"])}</dd>'
    else:
        specification = f'<dt>容量</dt><dd>{e(volume)}</dd>' if volume else ""
    amazon = f'<a class="btn ghost" href="{e(p["purchaseUrl"])}" rel="noopener">Amazonで購入</a>' if p.get("purchaseUrl") else ""
    sales_open = SALES_ENABLED and not STAGING
    price_note = (f'送料 {yen(S["sales"]["shippingFee"])}。{e(S["sales"]["leadTime"])}'
                  if sales_open else "表示価格は参考です。購入時の価格は販売先でご確認ください。" if p.get("mercariUrl")
                  else "公式サイトでの販売は準備中です。購入のご相談はLINEまたはお問い合わせからどうぞ。")
    # 受注前は、実際に買える・相談できる先を主ボタンにする。メルカリShopsにあるのは mercariUrl を持つ商品だけ（2026-12-24 確認）
    if p.get("mercariUrl"):
        outside = f'<a class="btn{" ghost" if sales_open else ""}" href="{e(p["mercariUrl"])}" rel="noopener">メルカリShopsで購入</a>'
    elif not sales_open:
        outside = (f'<a class="btn" href="{e(S["contact"]["lineUrl"])}" rel="noopener">LINEで購入を相談する</a>'
                   f'<a class="btn ghost" href="{BASE}contact/?type=general">お問い合わせ</a>')
    else:
        outside = ""
    heading = p["theme"] if cat == "yadom" else p["name"]
    series = "YADOM PREMIUM" if cat == "yadom" else "PERFUME"
    others = [q for q in PRODUCTS if q["category"] == cat and q is not p]
    mixes = [m for m in S["mixes"] if pid(p) in m["pairs"]]
    related = [(f'{BASE}?scent={pid(p)}#explore', "香りを見比べる", "この香りから、ほかの商品へ切り替える。")]
    related += [(f'/saww/#{m["id"]}', f'{m["no"]} {m["title"]}', "この香りに合わせた DJ Mix。") for m in mixes]
    cr = [("Home", BASE), ("Products", BASE + "products/"), (series.title(), f"{BASE}products/{cat}/"), (f"{p['sku']} {heading}", None)]
    if len(p.get("images", [])) > 1:
        media = product_gallery(p["images"], "(min-width: 1200px) 538px, (min-width: 900px) 45vw, (min-width: 580px) 500px, 92vw", heading, f"{series} {p['sku']}")
        social = dict(og_image=urljoin(CANONICAL, large_image(img_of(p))), og_alt=img_of(p)["alt"])
    else:
        media = f'<div class="vis">{visual(p, True)}</div>'
        social = dict(og_image=product_image_url(p, CANONICAL))
    c = f"""{crumbs(cr)}
<div class="wrap"><article class="pd">
{media}
<div>
<span class="kicker">{series} {p["sku"]}</span>
<h1>{e(heading)}</h1>
<p style="margin:6px 0 0">{e(p["themeJa"])}{(" · " + e(volume)) if volume else ""}</p>
<p class="price">{yen(p["price"])} <span class="note">{tax_label()}</span></p>
<p class="note">{price_note}</p>
{trio_link() if cat == "yadom" else ""}
{f'<div class="buy">{outside}</div>' if outside and not sales_open else ""}
<div class="buy"><span class="qty" data-qty><button type="button" value="-" aria-label="1つ減らす">−</button><output aria-live="polite">1</output><button type="button" value="+" aria-label="1つ増やす">+</button></span><button class="btn{"" if sales_open else " ghost"}" type="button" data-add="{pid(p)}">{'カートで試算する' if not sales_open else 'カートに入れる'}</button>{amazon}{outside if sales_open else ""}</div>
{f'<p>{e(p["description"])}</p>' if p["verified"]["ingredients"] else ""}
<dl class="dl"><dt>商品番号</dt><dd>{series} {p["sku"]}</dd><dt>テーマ</dt><dd>{e(p["theme"])}{(" / " + e(p["color"])) if p.get("color") else ""}</dd>{specification}<dt>使用シーン</dt><dd>{e(p["scene"])}</dd></dl>
{notes}
<h2>INGREDIENTS</h2>{ing}
<h2>HOW TO USE</h2><ol class="steps">{usage}</ol>
<h2>CAUTION</h2><ul class="note" style="padding-left:1.2em;margin:0">{caut}</ul>
</div>
</article></div>
{product_readings(p)}
{next_pages(related)}
<section class="sec"><div class="wrap"><div class="sec-hd"><h2 class="h2">ほかの{series.title()}</h2><a class="more" href="{BASE}products/{cat}/">All</a></div>
<div class="grid g-prod {"y" if cat=="yadom" else "p"}">{"".join(card(q) for q in others)}</div></div></section>
"""
    desc = f"saw {label}（{p['themeJa']}）{yen(p['price'])}。{product_description(p)}"
    page(purl(p).replace(BASE, "", 1), f"{label}", desc, "products/", c, og_type="product", jsonld=[product_ld(p), crumbs_ld(cr)], **social)


def act_card(a, id_prefix="", post=None):
    links = "".join(f'<a href="{e(l["url"])}" rel="noopener">{e(l["label"])}</a>' for l in a.get("links", []))
    if post:
        label = "アカウント" if a.get("embedProfile") else "投稿"
        links = f'<a href="{e(post)}" rel="noopener">Instagramで{label}を見る ↗</a>'
    url = post or instagram_post_url(a)
    tile = ig_tile(url, a["title"]) if url else ""
    card_id = "-".join(post.rstrip("/").rsplit("/", 2)[-2:]) if post and not a.get("embedProfile") else a["id"]
    description = f'<p>{e(a["text"])}</p>' if a["text"] else ""
    return (f'<article id="{e(id_prefix + card_id)}" class="act-card{" has-ig" if tile else ""}">{tile}<div class="act-b">'
            f'<span class="tag">{e(a["kind"])}</span><h3>{e(a["title"])}</h3>{description}'
            f'{f"<div class=links>{links}</div>" if links else ""}</div></article>')


def act_cards(items):
    """Instagram の写真がある活動は写真つきカード、ないものは文字だけの小さなカードにまとめる。"""
    ig = [a for a in items if instagram_post_url(a)]
    rest = [a for a in items if not instagram_post_url(a)]
    out = ""
    if ig:
        out += f'<div class="act-grid">{"".join(act_card(a) for a in ig)}</div>'
    if rest:
        out += f'<div class="act-grid text">{"".join(act_card(a) for a in rest)}</div>'
    return out


def build_space():
    scent = [a for a in S["activities"] if a["area"] == "scent"]
    pr = "".join(f'<tr><th scope="row">{e(x["label"])}</th><td>{e(x["price"])}</td></tr>' for x in S["spacePricing"])
    c = f"""{crumbs([("Home", BASE), ("Space", None)])}
<section class="sec"><div class="wrap"><span class="kicker">saw — Scent Direction</span><h1 class="h-ja">空間の香りを演出する。</h1>
<p class="lead" style="margin-top:12px">{e(S["spaceIntro"])}</p>
<div class="hero-cta"><a class="btn small" href="{BASE}contact/?type=space#inquiry">空間演出を相談する</a><a class="btn ghost small" href="#cases">演出事例</a><a class="btn ghost small" href="{BASE}space/popup/">Pop-up</a></div></div></section>
<section class="sec" id="cases"><div class="wrap"><h2 class="h2">SCENT IN SPACE</h2>{act_cards(scent)}</div></section>
<section class="sec" id="pricing"><div class="wrap split"><div><h2 class="h2">料金の目安</h2><p class="note">税込・交通費別。内容と規模によって変わります。</p></div><table class="price-tbl"><tbody>{pr}</tbody></table></div>
<div class="wrap" style="margin-top:24px"><a class="btn" href="{BASE}contact/?type=space#inquiry">空間の香りを相談する</a><div class="links"><a href="/saww/album-production/">お店や展示のための音楽をつくる →</a></div></div></section>
<div class="wrap"><details class="story-fold"><summary>香りの演出について</summary>
<div class="intro-text">{prose(S["scentDirection"])}</div></details></div>
"""
    c += next_pages([
        (f"{BASE}space/popup/", "ポップアップ", "DJ や香りの演出を組み合わせた出店。"),
        (f"/saww/#mixes", "音と香り", "香りと組み合わせて聴く DJ Mix。"),
        (f"{BASE}activities/", "活動実績", "出店や共同制作をたどる。"),
    ])
    page("space/", "香りの空間演出・事例と料金", "saw の香りによる空間演出。縛華外伝、MAVERICK、SONIC BOOM、WATERMELON などの実績と料金の目安。", "space/", c)

    c = f"""{crumbs([("Home", BASE), ("Space", BASE + "space/"), ("Pop-up", None)])}
<section class="sec"><div class="wrap"><span class="kicker">SPACE / POP-UP</span><h1 class="h-en">POP-UP</h1><p class="lead" style="margin-top:12px">sawのポップアップは、商品を並べるだけではありません。音と香りで、その場をつくります。</p></div></section>
<section class="sec"><div class="wrap"><ul class="list">
<li><div class="item-hd"><h3>01 POP-UP + DJ</h3></div><p style="margin:6px 0 0">商品の販売とDJを組み合わせた出店。</p><div class="links"><a href="/saww/#mixes">Mixを聴く</a></div></li>
<li><div class="item-hd"><h3>02 POP-UP + SCENT</h3></div><p style="margin:6px 0 0">会場に合わせた香りの演出を組み合わせた出店。</p><div class="links"><a href="{BASE}space/">空間の香りを見る</a></div></li>
</ul><div class="hero-cta"><a class="btn" href="{BASE}contact/?type=event">出店・イベントを相談する</a><a class="btn ghost" href="{BASE}activities/">出店・活動実績</a></div></div></section>
"""
    page("space/popup/", "Pop-up", "saw のポップアップ出店。POP-UP + DJ、POP-UP + SCENT。", "space/", c)


def prose(paragraphs):
    return "".join(f"<p>{e(text)}</p>" for text in paragraphs)


def reading_url(note):
    return f'{BASE}research/{note["id"]}/'


def study_products():
    """Invert the same ingredient links used on product pages, once per plant."""
    by_plant = {}
    for product in PRODUCTS:
        for plant, names in research_ingredients(product).items():
            by_plant.setdefault(plant, []).append((product, " / ".join(names)))

    sections = {}
    for plant, entries in by_plant.items():
        # Show a common label once, but distinguish variants like Ylang Ylang 1st / 3rd.
        shared = len({name for _, name in entries}) == 1
        subtitle = f'<small>原料名　{e(entries[0][1])}</small>' if shared else ""
        links = []
        for product, name in entries:
            image = img_of(product)
            thumb = product_image_markup(image, "60px", decorative=True) if image else ""
            line, title = product_title(product)
            detail = "" if shared else f'<small>原料名　{e(name)}</small>'
            links.append(
                f'<a href="{purl(product)}"><span>{thumb}</span>'
                f'<span><b>{e(line)}</b> <strong class="en">{e(title)}</strong>{detail}</span>'
                '<span aria-hidden="true">→</span></a>')
        sections[plant] = ('<section class="study-products" aria-labelledby="study-products-title">'
                           f'<h2 id="study-products-title">この原料を使った商品</h2>{subtitle}'
                           f'<div>{"".join(links)}</div></section>')
    return sections


def plant_readings(notes):
    products = study_products()
    library_script = f'<script src="{versioned("/saw/assets/library.js")}" defer></script>'
    groups = {}
    for note in notes:
        groups.setdefault(note.get("plant", note["id"]), []).append(note)
    categories = {key: group["name"] for group in S["plantGroups"] for key in group["plants"]}
    # Present one article per plant before showing another on the same plant.
    by_category = {}
    for group in S["plantGroups"]:
        plants = [groups[key] for key in group["plants"]]
        by_category[group["name"]] = [entries[i] for i in range(max(map(len, plants)))
                                      for entries in plants if i < len(entries)]
    notes = [note for entries in by_category.values() for note in entries]

    def anchor_id(item):
        plant = item.get("plant", item["id"])
        return f'plant-{plant}' if item is groups[plant][0] else f'story-{item["id"]}'

    def neighbor(item, rel, label):
        key = item.get("plant", item["id"])
        return (f'<a rel="{rel}" href="{reading_url(item)}">{research_photo(key)}'
                f'<span><small>{label}　{e(item["name"])}</small>{e(item["title"])}</span></a>')

    for index, note in enumerate(notes):
        key = note["id"]
        plant = note.get("plant", key)
        sources = [(note["source"], note["url"])]
        if key == "menthol":
            sources.append(S["menthol"]["refs"][0])
        refs = "".join(f'<li><a href="{e(url)}">{e(title)} ↗</a></li>' for title, url in sources)
        examples = ""
        if key == "menthol":
            activities = {item["id"]: item for item in S["activities"]}
            examples = '<section><h2>関連する制作事例</h2>' + act_cards(
                [activities["sonic-boom"], activities["nonplex"]]) + '</section>'
        if key in (S["food"]["curryReading"], S["food"].get("cookingReading")):
            examples += f'<a class="more" href="{BASE}food/#curry">伊寿のカレー研究へ</a>'
        previous = notes[index - 1]
        following = notes[(index + 1) % len(notes)]
        photo = S["photos"][plant]
        credit = " · saw提供" if plant == "menthol" else ""
        if "author" in photo:
            version = photo["license"]
            license_type = photo.get("licenseType", "by-sa")
            if license_type == "pd":
                rights = "パブリックドメイン"
            elif license_type == "cc0":
                rights = '<a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a>'
            else:
                rights = f'<a href="https://creativecommons.org/licenses/{license_type}/{version}/">CC {license_type.upper()} {version}</a>'
            credit = (f' · <a href="{e(photo["source"])}">{e(photo["author"])}</a> · {rights}'
                      '（Wikimedia Commons、WebP変換・縮小）')
        photos = f'<figure class="study-photo">{research_photo(plant)}<figcaption>{e(photo["alt"])}{credit}</figcaption></figure>'
        c = f"""{crumbs([("Home", BASE), ("研究", BASE + "research/"), (note["name"], None)])}
<article class="wrap column-story">
<span class="kicker">{e(note["name"])} · {e(note["category"])} · 約1分</span>
<h1 class="h2">{e(note["title"])}</h1>{photos}
{prose(note["paragraphs"])}
<div class="note">文・編集　<a rel="author" href="{BASE}about/">saw</a></div>
<h2>参考文献</h2><ul class="note">{refs}</ul>
<p class="study-scope">この研究はsawの製品の効能や安全性を検証したものではありません。</p>
{products.get(plant, "")}
{examples}
<nav class="reading-turn" aria-label="コラムをめくる">
<a class="back-library" href="{BASE}research/#{e(anchor_id(note))}">← {e(categories[plant])}のコラム一覧</a>
{neighbor(following, "next", "次の記事 →")}
{neighbor(previous, "prev", "← 前の記事")}
</nav></article>{library_script}"""
        path = f"research/{key}/"
        image = urljoin(CANONICAL, photo["src"])
        article = {
            "@context": "https://schema.org", "@type": "Article",
            "headline": note["title"], "description": note["paragraphs"][0],
            "url": CANONICAL + path, "mainEntityOfPage": CANONICAL + path, "inLanguage": "ja",
            "author": {**publisher(), "url": CANONICAL + "about/"},
            "isPartOf": {"@type": "CollectionPage", "url": CANONICAL + "research/"},
            "articleSection": categories[plant], "about": {"@type": "Thing", "name": note["name"]},
            "publisher": publisher(), "image": image,
            "citation": [{"@type": "ScholarlyArticle", "name": title, "url": url} for title, url in sources],
        }
        trail = crumbs_ld([("saw", BASE), ("研究", BASE + "research/"), (note["title"], None)])
        page(path, f'{note["name"]}の研究｜{note["title"]}', note["paragraphs"][0], "research/", c,
             og_type="article", og_image=image, og_alt=photo["alt"], jsonld=[article, trail])
    buttons, cards = [], []
    assigned = [key for group in S["plantGroups"] for key in group["plants"]]
    if sorted(assigned) != sorted(groups):
        raise ValueError("Each plant must appear in exactly one plantGroup")
    for group in S["plantGroups"]:
        category = e(group["name"])
        buttons.append(f'<button type="button" data-group="{category}" aria-pressed="false">{category}</button>')
        for entry in by_category[group["name"]]:
            plant = entry.get("plant", entry["id"])
            anchor = anchor_id(entry)
            alias = f' id="{e(plant)}"' if entry is groups[plant][0] and plant != "menthol" else ""
            aliases = [name for name, key in S["ingredientResearch"].items() if key == plant]
            if plant in ("bergamot", "grapefruit", "petitgrain"):
                aliases.append("柑橘 かんきつ")
            tags = f' data-tags="{e(" ".join(aliases))}"'
            cards.append(f'<a class="reading" data-group="{category}"{tags} id="{e(anchor)}" href="{reading_url(entry)}">'
                         f'{research_photo(plant)}<span><small{alias}>{e(entry["name"])} · {e(entry["category"])}</small>'
                         f'<strong>{e(entry["title"])}</strong></span></a>')
    return (f'<div class="library"><div class="library-search" hidden>'
            '<input type="search" aria-label="全記事を検索" placeholder="植物名・研究テーマで検索">'
            '<span role="status"></span></div>'
            f'<div class="plant-tabs" role="group" aria-label="カテゴリ" hidden>{"".join(buttons)}</div>'
            f'<div class="readings">{"".join(cards)}</div>'
            '<button type="button" class="btn ghost clear-search" hidden>検索を解除</button>'
            '<button type="button" class="btn ghost more-stories" hidden>More ＋</button>'
            f'</div>{library_script}')


def build_research():
    notes = S["plantNotes"]
    first = next(note for note in notes if note["id"] == "menthol")
    readings = plant_readings(notes)
    c = f"""{crumbs([("Home", BASE), ("Research", None)])}
<section class="sec soft feature" id="menthol"><div class="wrap split">
<div class="study-photo">{research_photo("menthol")}</div>
<div><span class="kicker">Research / Menthol</span><h1 class="h2">{e(first["title"])}</h1>
<p class="lead">{e(first["paragraphs"][0])}</p><div class="hero-cta"><a class="btn" href="{reading_url(first)}">メンソールの研究を読む</a></div></div></div></section>
<section class="sec feature" id="plants"><div class="wrap"><h2 class="h2">植物別の研究コラム</h2><p>論文で読む、約1分の全{len(notes)}本。</p>{readings}</div></section>
<section class="sec" id="origin"><div class="wrap">
<div><span class="kicker">PLANT / LOCAL</span><h2 class="h2">原料の背景から、商品をつくる。</h2><p>伊予柑の果皮から精油をとり、Yadomにした過去の制作事例です。現在は原料がなく、製造は終了しています。</p><div class="links"><a href="{BASE}activities/#iyokan">伊予柑 Yadomの記録</a><a href="{plant_partner_url()}">原料・精油の協業募集</a></div></div></div></section>
<section class="sec"><div class="wrap"><span class="kicker">ACADEMIC</span><h2 class="h2">分子生物学の研究</h2><p>{e(S["profile"]["research"])}</p><a class="more" href="{BASE}about/#profile">プロフィール</a></div></section>
"""
    c += next_pages([
        (f"{BASE}products/yadom/", "ヤードム", "持ち歩ける香りの6種。"),
        (f"{BASE}activities/#iyokan", "伊予柑 Yadom", "伊予柑の果皮を活用した共同制作を読む。"),
        (f"{BASE}space/", "空間の香り", "香りを使った空間演出の事例へ。"),
    ])
    collection = {"@context": "https://schema.org", "@type": "CollectionPage",
                  "name": "植物別の研究コラム", "url": CANONICAL + "research/", "inLanguage": "ja",
                  "publisher": publisher(), "hasPart": [
                      {"@type": "Article", "headline": n["title"], "url": urljoin(CANONICAL, reading_url(n))}
                      for n in notes]}
    page("research/", "植物と香りの研究コラム", f"メンソールの冷感からスパイスの調理まで、花・葉・根・実・スパイス・成分の研究を写真と参考文献付きで紹介。全{len(notes)}本。", "research/", c, jsonld=[collection])

    b = S["body"]
    c = f"""{crumbs([("Home", BASE), ("Research", BASE + "research/"), ("Body Research", None)])}
<section class="sec"><div class="wrap"><span class="kicker">BODY RESEARCH</span><h1 class="h2">{e(b["title"])}</h1><p class="lead">{e(b["text"])}</p></div></section>
"""
    page("research/body/", b["title"], b["text"], "research/", c, noindex=True)


def build_activities():
    groups = [("scent", "香りによる空間演出", "空間演出"), ("product", "共同制作・商品開発", "共同制作"), ("web", "Web / E-Commerce", "Web")]
    secs = "".join(f'<section class="sec" id="g-{k}"><div class="wrap"><div class="sec-hd"><h2 class="h2">{e(t)}</h2><span class="count">{len([a for a in S["activities"] if a["area"]==k])}件</span></div>{act_cards([a for a in S["activities"] if a["area"]==k])}</div></section>' for k, t, _ in groups)
    mixes = "".join(f'<article class="mini" id="{e(m["id"])}"><span class="tag">{e(m["type"])} {e(m["no"])}</span><h3>{e(m["title"])}</h3><div class="links"><a href="{e(m["soundcloud"])}" rel="noopener">SoundCloudで聴く</a><a href="/saww/#{e(m["id"])}">Mix と香り</a></div></article>' for m in S["mixes"])
    st = "".join(f'<article class="mini"><span class="tag">{e(s["area"]) if s["area"] else "STOCKIST"}</span><h3>{e(s["name"])}</h3><p>{e(s["text"])}</p><div class="links"><a href="{e(s["url"])}" rel="noopener">Instagram</a>{f"<a href={chr(34)}{e(s[chr(101)+chr(120)+chr(116)+chr(114)+chr(97)][chr(117)+chr(114)+chr(108)])}{chr(34)} rel=noopener>{e(s[chr(101)+chr(120)+chr(116)+chr(114)+chr(97)][chr(108)+chr(97)+chr(98)+chr(101)+chr(108)])}</a>" if s.get("extra") else ""}</div></article>' for s in S["stockists"])
    nav = toc([(f"g-{k}", n) for k, _, n in groups] + [("dj", "DJ・音楽"), ("stockists", "取扱店")])
    c = f"""{crumbs([("Home", BASE), ("Activities", None)])}
<section class="page-hd"><div class="wrap"><h1 class="h-en">ACTIVITIES</h1><p class="lead" style="margin-top:12px">出店、空間の香り、音楽、植物研究。sawの活動をテーマからたどれます。</p>
<nav class="links" aria-label="活動をテーマから見る"><a href="/saww/#schedule">出店・DJ予定</a><a href="{BASE}space/popup/">出店</a><a href="{BASE}space/">空間演出</a><a href="/saww/#mixes">音と香り</a><a href="{BASE}research/">植物研究</a><a href="{BASE}about/">sawについて</a></nav></div></section>
{nav}
{secs}
<section class="sec" id="dj"><div class="wrap"><h2 class="h2">DJ・音楽</h2><div class="mini-grid">{mixes}</div></div></section>
<section class="sec" id="stockists"><div class="wrap"><div class="sec-hd"><h2 class="h2">取扱店 STOCKISTS</h2><span class="count">{len(S["stockists"])}店</span></div><div class="mini-grid">{st}</div><div class="hero-cta"><a class="btn ghost" href="{BASE}business/wholesale/">取り扱いについて</a></div></div></section>
"""
    page("activities/", "Activities", "saw の出店・活動実績。縛華外伝、MAVERICK、SONIC BOOM、WATERMELON、YASKA、伊予柑 Yadom、取扱店。", "activities/", c)


def build_about():
    pr = S["profile"]
    hist = "".join(f"<dt>{e(y)}</dt><dd>{e(t)}</dd>" for y, t in pr["history"])
    person = {"@context": "https://schema.org", "@type": "Person", "name": pr["name"], "alternateName": pr["nameEn"], "jobTitle": pr["role"],
              "worksFor": publisher(), "sameAs": ["https://www.instagram.com/souta_shinozaki/"]}
    c = f"""{crumbs([("Home", BASE), ("About", None)])}
<section class="sec"><div class="wrap"><span class="kicker">saw — Brand Introduction</span><h1 class="h-ja">{e(S["tagline"])}</h1>
<div class="intro-text" data-nosnippet>{prose(S["brandIntroduction"])}<p class="note" id="brand-note">{e(S["brandNote"])}</p></div></div></section>
<section class="sec"><div class="wrap split"><div><span class="kicker">WHY</span><h2 class="h2">原料の出どころが見える商品を。</h2></div>
<div class="prose"><p>愛媛の伊予柑の果皮から精油をとり、Yadomをつくりました。現在は原料がなく、製造は終了しています。この制作をきっかけに、育った土地や生産者のことまで伝えられる商品を増やしていきます。</p><div class="links"><a href="{BASE}activities/#iyokan">制作の記録</a><a href="{plant_partner_url()}">農家・精油の協業募集</a></div></div></div></section>
<section class="sec"><div class="wrap split"><div><span class="kicker">BETWEEN</span><h2 class="h2">科学と芸術とビジネスのあいだ。</h2></div>
<div class="prose"><p>植物の研究を商品の設計へ、香りを音楽へ、生産者との関係を新しい仕事のかたちへ。sawは領域のあいだで仕事をします。</p></div></div></section>
<section class="sec" id="profile"><div class="wrap split"><div><img class="kamon" width="64" height="64" loading="lazy" src="{BASE}assets/kamon.svg" alt="篠崎颯太の家紋"><span class="kicker">PROFILE</span><h2 class="h2">{e(pr["name"])} <span class="en" style="font-size:20px;color:var(--sub)">{e(pr["nameEn"])}</span></h2><p>{e(pr["role"])}。{e(pr["born"])}{e(pr["summary"])}</p><p class="note">{e(pr["research"])}</p>
<div class="links"><a href="https://www.instagram.com/souta_shinozaki/" rel="noopener">Instagram @souta_shinozaki</a><a href="{e(pr["awardUrl"])}" rel="noopener">修士論文特別奨励賞（東京大学）</a></div></div>
<dl class="dl">{hist}</dl></div></section>
{brand_overview()}
"""
    page("about/", "About", "saw について。植物は使える。代表 篠﨑颯太のプロフィールと経歴。", "about/", c, jsonld=[person])


def brand_footer(key, members=""):
    brand = next(item for item in S["brandSites"] if item["id"] == key)
    official = next(item for item in S["social"] if item["id"] == "saw")
    links = "".join(f'<a href="{href}">{label}</a>' for href, label in CATEGORIES[key])
    extra = {
        "taste": '<a href="#box">野菜BOX</a>',
        "saww": '<a href="#schedule">出店・DJ予定</a>',
        "sawww": f'<a href="{e(S["press"]["profile"])}">{e(S["press"]["handle"])}</a>',
        "yu": "",
        "sou": f'<a href="{BASE}research/body/">身体感覚の研究</a>',
    }
    team = f'<div id="team"><h2>研究メンバー</h2>{members}</div>' if members else ""
    return f"""<footer class="brand-foot"><div class="wrap">
<div class="foot-index"><div><a class="foot-name" href="{brand["path"]}">{e(brand["name"])}</a><span>{brand["focus"]}</span></div>
<div><h2>カテゴリ</h2>{links}{extra[key]}</div>{team}
<div><h2>お問い合わせ</h2><a href="/saww/album-production/">楽曲・アルバム制作</a><a href="{BASE}contact/">メールで相談する</a>{line_link("公式LINE")}<a href="{e(official["url"])}">Instagram</a></div></div>
<div class="foot-end"><small>© {YEAR} {e(brand["name"])}</small><a href="{BASE}legal/privacy/">プライバシー</a><a href="#senses">先頭へ ↑</a></div>
</div></footer>"""


def saww_schedule():
    events = []
    seen = set()
    for event in sorted(S["sawwSchedule"], key=lambda item: item["startsAt"]):
        start = datetime.fromisoformat(event["startsAt"])
        end = datetime.fromisoformat(event["endsAt"])
        if start.strftime("%z") != "+0900" or end.strftime("%z") != "+0900" or start >= end:
            raise ValueError("Use ordered dates in Japan time")
        if not re.fullmatch(r"https://www\.instagram\.com/(?:p|reel)/[\w-]+/", event["post"]):
            raise ValueError("Use an Instagram post or reel URL")
        uid = (event["post"], start)
        if uid in seen:
            raise ValueError("Duplicate event")
        seen.add(uid)
        title = event["title"]
        weekday = "月火水木金土日"[start.weekday()]
        date = f"{start:%Y.%m.%d}（{weekday}）"
        overnight = (end.date() - start.date()).days == 1 and end.hour < 12 and not event.get("dateOnly") and not event.get("daily")
        if end.date() != start.date() and not overnight:
            date += f" – {end:%m.%d}（{'月火水木金土日'[end.weekday()]}）"
        prefix = "各日 " if event.get("daily") else ""
        rollover = "翌" if overnight else ""
        hours = "" if event.get("dateOnly") else f"<dt>開催時間（日本時間）</dt><dd>{prefix}{start:%H:%M}–{rollover}{end:%H:%M}</dd>"
        details = "".join(f"<dt>{label}</dt><dd>{e(event[key])}</dd>" for key,label in
                          [("venue","会場"),("address","住所"),("admission","入場")] if event.get(key))
        events.append(f"""<article class="saww-event" data-event-end="{e(event["endsAt"])}">
<div class="saww-event-info">
<p class="saww-event-date"><time datetime="{e(event["startsAt"])}">{date}</time></p>
<h3>{e(title)}</h3>
<div class="saww-event-meta"><span>{e(event.get("set", ""))}</span><span>{e(event.get("popup", ""))}</span></div>
<p>{e(event["description"])}</p>
<dl class="dl">{hours}{details}</dl>
<div class="links"><a href="{e(event["post"])}">Instagramで告知を見る</a></div>
</div>
{ig_tile(event["post"], title)}
</article>""")
    return f"""<section class="sec saww-section" id="schedule" data-saww-schedule><div class="wrap">
<div class="sec-hd"><h2 class="h2">出店・DJスケジュール</h2></div>
<p class="lead" data-saww-empty hidden>現在掲載している次回予定はありません。</p>
<div class="saww-events" data-saww-upcoming>{"".join(events)}</div>
</div></section>"""


def saww_sections():
    ssa = S["soundArcheology"]
    official = next(s for s in S["social"] if s["id"] == "saw")
    sae = next(s for s in S["social"] if s["id"] == "saww")
    apps = (
        ("saww-audio-ecosystem", "SAE", sae["label"], "/assets/icon.svg", "/",
         "鳥の声をメロディに、雨音をリズムに。世界の自然音を楽器に重ねて演奏できます。",
         "/audio-ecosystem/?lang=ja", sae["url"]),
        ("sound-archeology", "SSA", ssa["name"], "/saw/assets/sound/ssa-icon.svg", ssa["url"],
         "クラシックの名曲を、弦楽器やピアノの実録音で演奏。編成を変えて響きの違いを楽しめます。",
         "/sound-archeology/?lang=ja", ssa["instagram"]["url"]),
    )
    features = "".join(
        f'<section class="sec feature audio-project{" soft" if short == "SAE" else ""}" id="{key}">'
        f'<div class="wrap split"><h2 class="h2 identity"><img src="{e(logo)}" alt="" width="88" height="88" loading="lazy">'
        f'<span>{short}<small>{e(name)}</small></span></h2>'
        f'<div><p class="lead">{e(text)}</p><div class="hero-cta">'
        f'<a class="btn" href="{e(url)}">{short}公式サイト</a>'
        f'<a class="hero-secondary" aria-label="{short}をブラウザで開く" href="{app}">ブラウザで開く ↗</a></div>'
        f'<a class="app-insta" aria-label="{short}のInstagram" href="{e(instagram)}">Instagram ↗</a></div></div></section>'
        for key, short, name, logo, url, text, app, instagram in apps
    )
    mixes = ""
    for m in S["mixes"]:
        pairs = "".join(
            f'<a href="{purl(p)}">合わせた香り · {e(plabel(p))} →</a>'
            for p in PRODUCTS if pid(p) in m["pairs"]
        )
        mixes += f"""<li class="saww-mix" id="{e(m["id"])}">
<figure>{mix_artwork(m)}
<figcaption><small>{e(m["type"])} {e(m["no"])}</small>
<a href="{e(m["credit"]["url"])}" rel="noopener">{e(m["credit"]["label"])}</a></figcaption></figure>
<div><h3>{e(m["title"])}</h3><p>{e(m["text"])}</p>
<div class="links"><a href="{e(m["soundcloud"])}">SoundCloudで聴く</a>{pairs}</div></div></li>"""
    posts = "".join(
        f'<article class="saww-post">{ig_tile(post["url"], post["title"])}'
        f'<div><h3>{e(post["title"])}</h3><p>{e(post["description"])}</p>'
        f'<div class="links"><a href="{e(post["url"])}">Instagramで投稿を見る</a></div></div></article>'
        for post in S["sawwInstagram"]
    )
    album = f"""<section class="sec saww-section" id="album"><div class="wrap">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));align-items:center;gap:clamp(22px,5vw,72px)">
<a href="/saww/sae-20261218/" style="display:block;max-width:520px"><img src="/saww/sae-20261218/cover.jpg" alt="SAE 2026.12.18" width="1080" height="1080" loading="lazy" style="border-radius:var(--r-s);display:block;width:100%;height:auto"></a>
<div><span class="kicker" lang="en">Film Album　/　15 Tracks　/　53:37　/　A4 = 432 Hz</span>
<h2 class="h-en" lang="en" style="font-size:clamp(32px,6vw,76px);letter-spacing:-.02em;line-height:1.13;margin:12px 0 18px">SAE 2026.12.18</h2>
<p class="lead" style="max-width:31em;margin:0">森でキツツキが刻むリズムから、柏の夜を満たす虫の声まで。<span lang="en">saww audio ecosystem</span>が野外録音と楽器の音を重ねた、全15曲の映像アルバムです。</p>
<div style="display:flex;align-items:center;gap:4px clamp(18px,3vw,32px);flex-wrap:wrap;margin-top:22px">
<a class="btn small" href="/saww/sae-20261218/">▶ アルバムを再生</a>
<a class="hero-secondary" href="/saww/sae-20261218/?at=424">7:04から聴く</a>
</div></div></div>
{sae_release.track_shelf()}
<a class="saww-commission" href="/saww/album-production/">
<span class="sc-label">制作依頼</span>
<strong class="sc-title">あなたの景色を、<br>一枚の音楽に。</strong>
<span class="sc-price"><b>1曲 11,000円</b><small>10曲 100,000円</small></span>
<span class="sc-offer"><span class="sc-chip"><b>20組限定</b>1曲 5,000円</span><small>SAEのInstagramの相互フォロワーが対象</small></span>
<span class="sc-go"><span>相談する</span><i aria-hidden="true">→</i></span></a>
<div class="saww-related"><a href="/daww/#ambient">DAWWの小品を聴く</a><a href="/doww/#film">DOWWの映像を観る</a></div>
</div></section>"""
    return f"""<div id="apps">{features}
<section class="sec feature" id="doww"><div class="wrap split">
<h2 class="h2 identity"><img src="/assets/apps/doww/favicon.svg" alt="" width="88" height="88" loading="lazy"><span>DOWW</span></h2>
<div><p class="lead">キック1本、ベース2本、ミドル3本。6本を重ねたり抜いたりして、同じテンポのまま四つ打ちのグルーヴを変えられます。</p>
<div class="hero-cta"><a class="btn" href="/doww/">DOWW公式サイト</a><a class="hero-secondary" href="/doww/app/">ブラウザーで演奏 ↗</a></div>
<a class="saww-listen" href="/doww/#listen"><i aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M6 3.5v13l11-6.5z"/></svg></i><span><strong>「潮の目」を聴く</strong><small>SAE・SSA・DOWWで作った曲</small></span></a></div></div></section>
<section class="sec soft feature" id="daww"><div class="wrap split">
<h2 class="h2 identity"><img src="/assets/apps/daww/favicon.svg" alt="" width="88" height="88" loading="lazy"><span>DAWW</span></h2>
<div><p class="lead">SAEやSSAで録った音をトラックに並べ、選んだ区間を繰り返し聴きながら一曲に仕上げます。</p>
<div class="hero-cta"><a class="btn" href="/daww/">DAWW公式サイト</a><a class="hero-secondary" href="/audio-ecosystem/?open=daw&amp;lang=ja">SAE版を開く ↗</a></div>
<p class="app-note">DAWWはPROプランの機能です。</p>
<a class="app-insta" id="axiom" href="/sawww/#axiom">音を映像にする　AXIOM VISION →</a></div></div></section></div>
{album}
<section class="sec saww-section" id="mixes"><div class="wrap"><h2 class="h2">DJ Mix</h2>
<details class="story-fold"><summary><img class="kamon" width="38" height="38" loading="lazy" src="{BASE}assets/kamon.svg" alt="">DJプロフィール</summary>
<div class="intro-text">{prose(S["artistBio"])}</div></details>
<ul class="saww-mixes">{mixes}</ul></div></section>
<section class="sec soft saww-section" id="instagram"><div class="wrap"><div class="sec-hd">
<h2 class="h2">Instagram</h2><a class="more" href="{e(official["url"])}">{e(official["handle"])}</a></div>
{posts}</div></section>
{saww_schedule()}"""


def plate_svg(key):
    """Two etched line studies. Static first frame also works without JS."""
    if key == "sou":
        curves = "".join(
            f'<ellipse rx="{34+i*5}" ry="{45+i*6}" transform="rotate({i*1.6:g})"/>'
            for i in range(28)
        )
        drawing = f'<g transform="rotate(20)">{curves}</g><g class="moving">{curves}</g>'
    elif key == "yu":
        curves = "".join(
            f'<ellipse rx="173" ry="64" transform="rotate({i*5})"/>' for i in range(36)
        )
        drawing = f'{curves}<g class="moving" transform="rotate(2) scale(.82)">{curves}</g>'
    else:
        return ""
    return f'''<svg aria-hidden="true" viewBox="-215 -215 430 430" fill="none" stroke="currentColor" stroke-width=".95">{drawing}</svg>'''


def sense_plate(key):
    if key not in ("sou", "yu"):
        return ""
    label = "線の重なりを変える" if key == "sou" else "花の形を変える"
    return f'''<div class="plate" data-plate="{key}">
{plate_svg(key)}
<label hidden>{label}<input type="range" min="0" max="100" value="50"></label></div>'''


def more_senses(key):
    # Keep the related pair first, with a direct link to every other sense.
    brands = {brand["id"]: brand for brand in S["brandSites"]}
    routes = {
        "saw": ("#explore", "植物から香りを選ぶ", "/saw/assets/products/perfume-forest.webp"),
        "saww": ("#mixes", "香水に合わせたDJ Mix", "/saw/assets/sound/from-furniture-to-ambient.webp"),
        "sawww": ("#design", "家紋がひらく映像", "/saw/assets/kamon.svg"),
        "taste": ("#farm", S["food"]["title"], "/saw/assets/izu/leaves-small.webp"),
        "sou": ("#massage", "身体の柔らかさを探る", ""),
        "yu": ("#tour", "富士山周辺を旅する", f"/saw/assets/izu/{FUJI}-small.webp"),
    }
    if key != "saw":
        routes["saww"] = ("#apps", "自然の音で演奏し、曲をつくる", "/assets/icon.svg")
    if key == "saww":
        routes["sawww"] = ("#axiom", "音を映像にする", "/assets/axiom-mark.svg")
    first = {
        "saw": ("saww", "taste"), "saww": ("saw", "sawww"), "sawww": ("saww", "yu"),
        "taste": ("saw", "yu"), "sou": ("yu", "saww"), "yu": ("taste", "sou"),
    }[key]
    order = [*first, *(k for k in routes if k != key and k not in first)]
    cards = []
    for k in order:
        brand = brands[k]
        anchor, title, image = routes[k]
        url = brand["path"] + anchor
        if image:
            art = f'<img src="{image}" alt="" loading="lazy" width="96" height="96">'
        else:
            art = plate_svg(k)
        cards.append(f'<a href="{e(url)}">{art}<small>{e(brand["focus"])}<span translate="no">{e(brand["name"])}</span></small>{e(title)}</a>')
    return f"""<nav class="sense-trail wrap" aria-labelledby="trail-title">
<div class="trail-head"><h2 id="trail-title">次は、どの感覚へ？</h2>
<button type="button" aria-label="前の感覚" aria-controls="sense-links" hidden>←</button>
<button type="button" aria-label="次の感覚" aria-controls="sense-links" hidden>→</button></div>
<div class="trail-cards" id="sense-links">{"".join(cards)}</div></nav>
<script src="{versioned("/saw/assets/sense-trail.js")}" defer></script>"""


def ipad_drawings():
    descriptions = [
        "細い曲線の集まりを横切る大きな白い帯",
        "格子と曲線の間に広がる階段状の模様",
        "右下の一点へ向かって小さくなる四角い枠",
        "点と曲線が交わる中に浮かぶ四角い輪郭",
        "放射状に広がる線の先にある小さな赤いハート",
        "斜めに並ぶ波線の間に浮かぶ赤い模様",
    ]
    tiles = []
    for i, description in enumerate(descriptions, 1):
        src = f"/assets/art/ipad-{i:02}"
        tiles.append(f'<a href="{src}.jpg"><img src="{src}.webp" width="720" height="720" loading="lazy" alt="{e(description)}"><span>{i:02}　拡大 ＋</span></a>')
    return '<div class="ipad-drawings" role="region" aria-label="iPadの線画">' + "".join(tiles) + '</div>'


def design_examples():
    bloom = '''<div class="bloom"><video controls muted playsinline preload="none" width="1280" height="1280"
src="/assets/v/bloom-square-saw.mp4" poster="/assets/v/bloom-motion.webp"
aria-label="Kamon Bloom — 篠崎颯太の家紋とsawのロゴアニメーション">
<a href="/assets/v/bloom-square-saw.mp4">Kamon Bloom を再生</a></video>
<span>Kamon Bloom<button type="button" hidden>▶ 再生</button><button class="expand-film" type="button" hidden aria-label="Kamon Bloomを拡大">拡大 ＋</button></span></div>'''
    works = [
        ("篠崎颯太の家紋", "/saw/assets/kamon.svg", ""),
        ("SAE", "/assets/icon.svg", "/"),
        ("SSA", "/saw/assets/sound/ssa-icon.svg", S["soundArcheology"]["url"]),
        ("DAWW", "/assets/apps/daww/icon-512.png", "/daww/"),
        ("AXIOM VISION", "/assets/axiom-mark.svg", "/axiom-vision/"),
        (S["press"]["name"], "/saw/assets/anomaly-press-print.jpg", "#press"),
        ("saw", "/saw/assets/logo.webp", "/saw/"),
    ]
    jacket = '''<div class="design-piece">
<a class="view-logo" href="/saww/sae-20261218/cover.jpg" aria-label="SAE 2026.12.18 のジャケットを拡大"><img src="/saww/sae-20261218/cover.jpg" width="1080" height="1080" alt="SAE 2026.12.18" loading="lazy"></a>
<a class="design-link" href="/saww/sae-20261218/"><span>SAE 2026.12.18　アルバムを聴く</span></a><a class="design-link" href="/saww/album-production/"><span>楽曲制作の流れと料金</span></a></div>'''
    items = [jacket, bloom]
    for name, src, url in works:
        label = ('<img src="/assets/apps/daww/wordmark.svg" width="71" height="16" alt="DAWW" loading="lazy">'
                 if name == "DAWW" else e(name))
        mark = f'<img src="{e(src)}" width="240" height="240" alt="{e(name)}" loading="lazy">'
        if url:
            content = (f'<a class="view-logo" href="{e(src)}" aria-label="{e(name)}を拡大">{mark}</a>'
                       f'<a class="design-link" href="{e(url)}"><span>{label}</span></a>')
        else:
            content = (f'<a class="view-mark" href="{e(src)}" aria-label="家紋の配色を見る・拡大する">'
                       f'{mark}<span>家紋</span></a>')
        items.append(f'<div class="design-piece">{content}</div>')
    return '<div class="design-examples" aria-label="制作例の一覧" role="region">' + "".join(items) + '</div>'


def sense_share(key, title, description, canonical):
    # A separate full-bleed image prevents Safari from falling back to the
    # root site's favicon or cropping art from the page.
    if key == "yu":
        return (f'<meta property="og:type" content="website"><meta property="og:url" content="{e(canonical)}">'
                f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(description)}">'
                f'<meta property="og:image" content="{urljoin(canonical, BASE)}assets/izu/{FUJI}.webp">'
                f'<meta property="og:image:alt" content="{IZU_PHOTOS[FUJI]}">')
    assets = {"saww": ("sae", "share-sae.png"), "sawww": ("axiom", "share-axiom.png")}
    if key not in assets:
        return ""
    directory, image = assets[key]
    base = f"/assets/apps/{directory}/"
    return f"""<meta property="og:type" content="website">
<meta property="og:url" content="{e(canonical)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:image" content="{urljoin(canonical, base + image)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{key}">
<meta name="twitter:card" content="summary_large_image">"""


def build_brand_roots():
    art = S["visual"]
    press = S["press"]
    touch = S["touch"]
    axiom = S["axiom"]
    yu = S["yu"]
    play = f"""<section id="serena" class="sec feature"><div class="wrap split top">
<div><span class="kicker">Femcare Project　/　構想中</span><h2>{e(yu["project"])}</h2></div>
<div><p class="lead">{e(yu["description"])}</p><div class="links"><a href="{e(yu["url"])}">{e(yu["partner"])}　{e(yu["handle"])} ↗</a></div></div></div></section>"""
    visual_demo = featured_film(axiom["opening"], 1280, 720, player_id="axiom-opening", excerpt=True)
    visual_work = featured_film(axiom["work"], 960, 960, excerpt=True)
    visual = f"""<section class="sec soft feature" id="axiom"><div class="wrap split">
<h2 class="h2 identity"><img src="/assets/axiom-mark.svg" width="88" height="88" alt="" loading="lazy">AXIOM VISION</h2>
<div><p class="lead">{e(axiom["description"])}</p>
<div class="hero-cta"><a class="btn" href="/axiom-vision/">AXIOM VISION公式サイト</a><a class="hero-secondary" href="{e(axiom["app"])}">ブラウザで開く ↗</a></div></div>
</div></section>
<section class="sec feature" id="films"><div class="wrap split"><h2 class="h2">映像作品</h2>{visual_work}</div></section>
<section class="sec feature" id="press"><div class="wrap split rev">
{ig_tile(press["post"], press["name"])}
<div><span class="kicker">The Anomaly Press</span><h2 class="h2 identity"><img src="{BASE}assets/anomaly-press-print.jpg" width="88" height="88" alt="" loading="lazy">{e(press["name"])}</h2>
<p class="lead">{e(press["text"])}</p><div class="links"><a href="{e(press["post"])}">Instagramで投稿を見る</a><a href="{e(press["profile"])}">{e(press["handle"])}</a></div></div></div></section>
<section class="sec feature" id="design"><div class="wrap split top">
<div><span class="kicker">Artwork, Web &amp; Logo Design</span><h2 class="h2">デザイン</h2>
<p class="lead">{e(art["design"])}</p>
<p class="lead">用途や届けたい相手、希望の納期や予算をお聞かせください。</p>
<div class="hero-cta"><a class="btn" href="{BASE}contact/?type=design#inquiry">デザインを依頼する</a>{line_link("LINEで相談する ↗", "hero-secondary")}</div></div>
<div class="portfolio"><div class="portfolio-head"><h3 class="kicker">制作例</h3><span class="work-position"></span>
<button type="button" aria-label="前の制作例">←</button><button type="button" aria-label="次の制作例">→</button></div>{design_examples()}</div>
</div></section>
<section class="sec feature" id="art"><div class="wrap split">
<div><h2 class="h2">絵</h2>
<p class="lead">iPadで描く線画。細かな線と点を重ね、余白のかたちを探ります。</p>
<div class="links"><a href="{e(art["art"])}">Instagramの投稿を見る ↗</a>
<a href="{e(art["highlight"])}">筆ペンシリーズをストーリーハイライトで見る ↗</a></div></div>
<div class="drawing-gallery">
<div class="portfolio-head"><h3 class="kicker" lang="en">iPad Drawings</h3><span class="work-position"></span>
<button type="button" aria-label="前の線画">←</button><button type="button" aria-label="次の線画">→</button></div>
{ipad_drawings()}</div></div></section>
"""
    play += f"""<section class="sec feature" id="tour"><div class="wrap split">
<div class="fuji-pair">{izu_photo(FUJI, "遊", "(min-width:900px) 30vw, 56vw")}{izu_photo("mist", "遊", "(min-width:900px) 18vw, 34vw")}</div>
<div><span class="kicker">観光　/　Private Tour</span>
<h2 class="h2">{e(art["fujiTitle"]).replace("プライベートツアー", "<wbr>プライベートツアー")}</h2>
<div class="links"><a href="{e(art["fujiSite"])}">富士山ツアー公式サイト ↗</a><a href="{e(art["fuji"])}">Instagram @fujiprivatetour ↗</a></div>
<details class="story-fold"><summary>Instagramの投稿をここで見る</summary>{ig_tile(art["fuji"], art["fujiTitle"])}</details>
<div class="region"><strong>{e(art["izuTitle"])}</strong><span>{e(art["izuStatus"])}</span></div></div></div></section>
<section class="wrap izu-album"><h2 class="kicker" lang="en">Izu　/　Sea &amp; Sky</h2>
<div class="izu-strip">{''.join(izu_photo(n, "遊", "(min-width:900px) 16vw, 42vw") for n in ("coast","moon","clouds","sun","horizon","ridge"))}</div></section>"""
    body = f"""<section class="sec feature" id="massage"><div class="wrap split">
{ig_tile(touch["post"], "柔 — JU / SOFTNESS")}
<div><span class="kicker">マッサージ / JU</span><h2 class="h2">硬さを知り、<wbr>柔らかさを探る。</h2>
<p class="lead">{e(touch["story"])}</p><p>{e(touch["approach"])}</p>
<div class="links"><a href="{e(touch["post"])}">「柔」の投稿を読む</a><a href="{BASE}research/body/">身体感覚の研究</a></div>
<h3 class="session-heading">施術のご相談</h3>
<dl class="dl session-info"><dt>場所</dt><dd>{e(touch["location"])}</dd>
<dt>交通費</dt><dd>{e(touch["travel"])}</dd>
<dt>日程</dt><dd>{e(touch["schedule"])}</dd></dl>
<div class="hero-cta">{line_link("LINEで日程を相談する", "btn")}</div>
</div></div></section>
<section class="sec soft feature" id="yoga"><div class="wrap split"><div class="yoga-sky">{izu_photo("trees", "颯")}</div><div><span class="kicker">Yoga</span><h2 class="h2">ヨガレッスン</h2>
<p class="lead">{e(touch["yoga"])}</p><div class="hero-cta"><a class="btn" href="{BASE}contact/?type=yoga#inquiry">メールで受講を相談する</a></div></div></div></section>"""
    for brand in S["brandSites"]:
        key = brand["id"]
        if key in ("saw", "taste"):
            continue
        output = ROOT / brand["path"].strip("/") / "index.html"
        output.parent.mkdir(exist_ok=True)
        canonical = urljoin(CANONICAL, brand["path"])
        robots = '<meta name="robots" content="noindex,nofollow">' if STAGING else ""
        media = {"saww": featured_film(S["visualFilm"], excerpt=True), "sawww": visual_demo}
        if key in media:
            sections = f"""<section class="sec brand-intro"><div class="wrap split"><div>
{brand_intro(brand)}
</div>
{media[key]}
</div></section>"""
        else:
            photo = FUJI if key == "yu" else "ridge"
            plate_title = "花の形を変える" if key == "yu" else "線の重なりを変える"
            sections = f"""<section class="landscape-intro">
<img src="{BASE}assets/izu/{photo}.webp" alt="{IZU_PHOTOS[photo]}" width="1108" height="1477" fetchpriority="high">
<div class="wrap">{brand_intro(brand)}</div>
</section>
<details class="plate-study"><summary class="wrap">{plate_title}</summary>
{sense_plate(key)}</details>"""
        sections += saww_sections() if key == "saww" else {"sawww": visual, "sou": body, "yu": play}[key]
        topics = {"saww": "DJ・即興演奏・音響生成と出演予定", "sawww": "映像・ウェブとロゴのデザイン・絵",
                  "sou": "伊豆の国市のマッサージとヨガ", "yu": "Serenaとプライベートツアー"}
        title = f'{brand["name"]} | {brand["focus"]}・{topics[key]}'
        metadata = {"@context": "https://schema.org", "@type": "WebPage", "url": canonical,
                    "name": title, "description": brand["intro"], "publisher": publisher(), "inLanguage": "ja"}
        extra_nav = categories(key)
        files = {"saww": ("films.js", "saww.js", "plays.js"), "sawww": ("films.js", "portfolio.js")}.get(key, ("plate.js",))
        scripts = "".join(f'<script src="{versioned(BASE + "assets/" + file)}" defer></script>' for file in files)
        output.write_text(protect(f"""<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(brand["name"])}</title>
<meta name="apple-mobile-web-app-title" content="{e(brand["name"])}">
<meta name="application-name" content="{e(brand["name"])}">
{sense_icons(key)}{sae_release.stylesheet() if key == "saww" else ""}
{structured_data([metadata])}
<meta name="description" content="{e(brand["intro"])}">
{robots}
<link rel="canonical" href="{e(canonical)}">{sense_share(key, title, brand["intro"], canonical)}{viewer_assets() if key in ("sawww", "yu", "sou") else ""}
<link rel="stylesheet" href="{versioned('/saw/assets/saw.css')}">
<link rel="stylesheet" href="/assets/senses.css">
<link rel="stylesheet" href="{versioned('/assets/language-menu.css')}">
{'<script src="/assets/instagram-size.js"></script>' if 'class="ig-win"' in sections else ""}
</head><body class="brand-root brand-root-{e(key)}">
<a class="skip" href="#main">本文へ移動</a>
<header>{strip_nav(key)}{extra_nav}</header>
<div class="wrap brand-language"><span data-saw-language hidden></span></div>
<script src="{versioned('/assets/language-menu.js')}" defer></script>
<main id="main">{sections}{more_senses(key)}</main>
{brand_footer(key)}
{strip_nav(key, bottom=True)}
{scripts}
</body></html>
"""), encoding="utf-8")


def build_business():
    partners = S["plantCollaboration"]
    partner_query = urlencode({"type": partners["contactType"]})
    c = f"""{crumbs([("Home", BASE), ("Business", None)])}
<section class="sec"><div class="wrap"><span class="kicker">BUSINESS</span><h1 class="h-en">BUSINESS</h1><p class="lead" style="margin-top:12px">卸売、OEM、共同制作、Web制作、楽曲制作。sawと一緒に仕事をする方法です。</p>
<div class="grid g2" style="margin-top:28px">
<a class="card" href="{BASE}business/wholesale/"><div class="body"><span class="nm">WHOLESALE</span><span class="th">店舗・サロン・ギャラリーでsawを取り扱う</span></div></a>
<a class="card" href="{BASE}business/oem/"><div class="body"><span class="nm">OEM</span><span class="th">オリジナルの香りの商品をつくる</span></div></a>
<a class="card" href="{BASE}business/collaboration/"><div class="body"><span class="nm">COLLABORATION</span><span class="th">アーティスト・ブランド・地域との共同制作</span></div></a>
<a class="card" href="{BASE}business/web/"><div class="body"><span class="nm">WEB / E-COMMERCE</span><span class="th">商品をWebで売れるところまで</span></div></a>
<a class="card" href="{BASE}space/"><div class="body"><span class="nm">SCENT FOR SPACE</span><span class="th">空間・イベントの香り</span></div></a>
<a class="card" href="/saww/album-production/"><div class="body"><span class="nm">MUSIC</span><span class="th">ブランドや空間のための楽曲・アルバム制作</span></div></a>
<a class="card" href="{plant_partner_url()}"><div class="body"><span class="nm">PLANT / LOCAL</span><span class="th">{e(partners["title"])}</span></div></a>
</div></div></section>
"""
    page("business/", "Business", "saw の卸売・OEM・共同制作・Web制作。", "business/", c)

    c = f"""{crumbs([("Home", BASE), ("Business", BASE + "business/"), ("Wholesale", None)])}
<section class="sec"><div class="wrap split"><div><span class="kicker">BUSINESS / WHOLESALE</span><h1 class="h-en">STOCK saw</h1><p class="lead" style="margin-top:12px">店舗、サロン、セレクトショップ、ギャラリー、イベントスペースで、sawの商品を取り扱えます。</p></div>
<dl class="dl"><dt>対象商品</dt><dd>公開中の Yadom Premium と Perfume</dd><dt>売上の配分</dt><dd>saw 70%：取扱店 30%（基本）</dd><dt>そのほか</dt><dd>契約内容・税・送料・返品・精算日は、取り扱い開始時にご説明します。</dd></dl></div></section>
<section class="sec"><div class="wrap"><h2 class="h2">流れ</h2><ol class="steps"><li>問い合わせて、取り扱いを相談</li><li>商品と数量を決める</li><li>商品を受け取り、販売を始める</li><li>売上にもとづいて精算</li></ol>
<div class="hero-cta"><a class="btn" href="{BASE}contact/?type=stockist">取り扱いを相談する</a><a class="btn ghost" href="{BASE}activities/#stockists">取扱店を見る</a></div></div></section>
"""
    page("business/wholesale/", "Wholesale", "saw の商品を店舗・サロンで取り扱う。売上配分 saw 70%：取扱店 30%（基本）。", "business/", c)

    prod = [a for a in S["activities"] if a["area"] == "product"]
    c = f"""{crumbs([("Home", BASE), ("Business", BASE + "business/"), ("OEM", None)])}
<section class="sec"><div class="wrap split"><div><span class="kicker">BUSINESS / OEM</span><h1 class="h-en">MAKE A SCENT PRODUCT</h1><p class="lead" style="margin-top:12px">植物・精油・原料から、オリジナルの香りの商品をつくります。</p></div>
<dl class="dl"><dt>最小ロット</dt><dd>30個から</dd><dt>価格</dt><dd>個別見積もり（植物・精油・原料・原料費・容器・仕様・製造内容によって変わります）</dd></dl></div></section>
<section class="sec"><div class="wrap"><h2 class="h2">流れ</h2><ol class="steps"><li>Concept — 一緒にコンセプトをつくる</li><li>Make — 試作する</li><li>Feedback — 香りと使い心地を確かめて調整する</li><li>Production — 承認後に本生産へ</li></ol></div></section>
<section class="sec"><div class="wrap"><h2 class="h2">これまでの制作</h2>{act_cards(prod)}<div class="hero-cta"><a class="btn" href="{BASE}contact/?type=product">OEMを相談する</a></div></div></section>
"""
    page("business/oem/", "OEM", "saw のOEM。最小ロット30個、個別見積もり。伊予柑 Yadom、Oh!yadom、NON PLEX。", "business/", c)

    collab = [a for a in S["activities"] if a["id"] in ("bakuka", "watermelon", "take") or (a["area"] == "product" and a["id"] != "iyokan")]
    iyokan = next(a for a in S["activities"] if a["id"] == "iyokan")
    iyokan_post = instagram_post_url(iyokan)
    iyokan_media = (f'<div class="plant-partner-photo">{ig_tile(iyokan_post, iyokan["title"])}</div>'
                    if iyokan_post else "")
    iyokan_link = (f'<div class="links"><a href="{e(iyokan_post)}">生産者のInstagram投稿</a></div>'
                   if iyokan_post else "")
    c = f"""{crumbs([("Home", BASE), ("Business", BASE + "business/"), ("Collaboration", None)])}
<section class="sec"><div class="wrap"><span class="kicker">BUSINESS / COLLABORATION</span><h1 class="h-ja">共同制作</h1><p class="lead" style="margin-top:12px">アーティストやブランドの世界観から香りと商品をつくる。地域で育った植物から商品をつくる。</p></div></section>
<section class="sec"><div class="wrap"><h2 class="h2">これまでの共同制作</h2>{act_cards(collab)}<div class="hero-cta"><a class="btn" href="{BASE}contact/?type=artist%20%2F%20brand">共同制作を相談する</a></div></div></section>
<section class="sec soft" id="plant-partners"><div class="wrap">
<h2 class="h2">{e(partners["title"])}</h2>
<div class="plant-partner-case split top" id="iyokan">
{iyokan_media}
<div class="prose"><h3>伊予柑 Yadom</h3><p>{e(iyokan["text"])}</p>
{iyokan_link}
<h3>地域の植物から、次の香りを</h3><p>{e(partners["text"])}</p>
<div class="hero-cta"><a class="btn" href="{BASE}contact/?{e(partner_query)}">原料・精油について相談する</a></div></div>
</div>
</div></section>
"""
    page("business/collaboration/", "Collaboration", "saw の共同制作。アーティスト・ブランド・地域との香りと商品づくり。", "business/", c)

    # 制作費の単位は万円、税別。税込の目安も同じ金額から計算する。
    web_rates = [
        ("小規模なブランドサイト", "構成・デザイン、スマホ対応、お問い合わせ、基本のSEO対策から公開まで。", 15, 30),
        ("商品と読み物のサイト", "sawの嗅覚サイトと同規模。商品一覧・詳細、記事検索、カートを含みます。決済機能は含みません。", 50, 80),
        ("ECサイト", "商品ページ、カート、決済、配送設定、法務ページを整え、購入の流れを確認します。", 60, 100),
        ("複数ブランドの統合サイト", "sawの六感サイト全体と同規模。ブランドごとに表現を変え、共通のナビゲーションでつなぎます。", 80, 120),
    ]
    rates = "".join(
        f'<div><dt>{e(name)}</dt><dd>{e(scope)}</dd>'
        f'<dd class="web-fee"><strong>{low}万〜{high}万円 <small>税別</small></strong>'
        f'<span>税込 {low * 11 / 10:g}万〜{high * 11 / 10:g}万円</span></dd></div>'
        for name, scope, low, high in web_rates
    )
    c = f"""{crumbs([("Home", BASE), ("Business", BASE + "business/"), ("Web / E-Commerce", None)])}
<section class="sec web-intro"><div class="wrap"><span class="kicker">BUSINESS / WEB</span><h1 class="h-en">WEB / <span class="nb">E-COMMERCE</span></h1><p class="lead">ブランドを伝えるサイトから、商品を購入できるオンラインストアまで制作します。</p></div></section>
<section class="sec web-pricing" id="pricing"><div class="wrap">
<h2 class="h2">制作料金の目安</h2>
<p class="lead">原稿と画像をご用意いただく場合の料金です。撮影・映像制作・アプリ開発は別料金です。</p>
<dl class="web-rates">{rates}</dl>
<p class="note">外部サービスの費用は、お客様のアカウントで実費をご負担ください。</p>
<details class="web-partner"><summary>Early partner 特別料金</summary>
<p>Instagramでsawまたは篠﨑颯太と相互フォローの方が対象です。定員に達し次第終了します。</p>
<p><span class="nb">Web Site ¥90,000〜</span>　<span class="nb">E-Commerce ¥130,000〜</span></p></details>
<h3>個別開発・公開後のサポート</h3>
<dl class="web-rates web-support">
<div><dt>Custom</dt><dd>複雑なEC、会員機能、データベースやAPIとの連携、特殊なUI</dd><dd class="web-fee">個別見積もり</dd></div>
<div><dt>Maintenance</dt><dd>文章・画像・価格・リンクの更新、フォームの保守</dd><dd class="web-fee">¥5,000〜／月</dd></div>
<div><dt>Grow</dt><dd>新商品の追加、サイト改善、LP制作、SEO対策、キャンペーン</dd><dd class="web-fee">¥30,000〜／月</dd></div>
</dl>
<div style="margin-top:20px">{act_cards([a for a in S["activities"] if a["id"]=="turning-point"])}</div>
<div class="hero-cta"><a class="btn" href="{BASE}contact/?type=web">Web制作を相談する</a></div></div></section>
"""
    page("business/web/", "Web / E-Commerce", "sawのWeb・ECサイト制作。小規模なブランドサイトは15万〜30万円、決済機能を含むECサイトは60万〜100万円が目安です（税別）。", "business/", c)


CONTACT_TYPES = ["SPACE", "PRODUCT / OEM", "EVENT", "WHOLESALE", "DESIGN", "WEB", "E-COMMERCE", "CUSTOM", "ARTIST / BRAND", "PLANT / LOCAL", "FOOD", "YOGA", "GENERAL"]


def build_contact():
    opts = "".join(f"<option>{e(t)}</option>" for t in CONTACT_TYPES)
    sns = "".join(f'<a href="{e(s["url"])}" rel="noopener"><span><b>{e(s["label"])}</b><br><span>{e(s["handle"])}</span></span><span aria-hidden="true">→</span></a>' for s in S["social"])
    # SNS のカードの下で浮いていた小さな文字リンクを、行の一覧に（行き先のドメインを添える）
    host = lambda url: re.sub(r"^www\.", "", re.sub(r"^https?://([^/]+).*$", r"\1", url))
    related = "".join(f'<a href="{e(link["url"])}" rel="noopener"><span>{e(link["label"])}<small>{e(host(link["url"]))}</small></span><i aria-hidden="true">↗</i></a>' for link in S["related"])
    c = f"""{crumbs([("Home", BASE), ("Contact", None)])}
<section class="sec"><div class="wrap split" style="align-items:start">
<div><h1 class="h-en">CONTACT</h1><p class="lead" style="margin-top:12px">商品・空間の香り・出店・卸売・OEM・共同制作・デザインのご相談はこちらから。</p>
<div class="hero-cta">{line_link("LINEで問い合わせる", "btn")}<a class="hero-secondary" href="#inquiry">メールで相談する ↓</a></div>

<dl class="dl" style="margin-top:20px"><dt>メール</dt><dd><a href="mailto:{e(S["contact"]["email"])}">{e(S["contact"]["email"])}</a></dd></dl>
<div class="sns" style="margin-top:20px">{sns}</div><div class="related-links">{related}</div></div>
<form class="form" id="inquiry" data-contact>
<h2 class="h2">メールで相談する</h2>
<label>お名前<input name="name" autocomplete="name" required></label>
<label>メールアドレス<input name="email" type="email" autocomplete="email" required></label>
<label>ご依頼種別<select name="type">{opts}</select></label>
<fieldset style="border:0;padding:0;margin:0"><legend class="note">EARLY PARTNER</legend><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="early" value="希望しない" checked style="width:auto;min-height:0">希望しない</label><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="early" value="希望する" style="width:auto;min-height:0">希望する</label></fieldset>
<label>内容<textarea name="message" required></textarea></label>
<button class="btn" type="submit">メールの下書きを開く</button>
<p class="note">メールアプリで内容を確認し、送信してください。このサイトには入力内容を保存しません。</p>
</form></div></section>
"""
    page("contact/", "Contact", "saw へのお問い合わせ。商品、空間の香り、出店、卸売、OEM、共同制作。", "contact/", c)


def checkout_endpoint():
    if STAGING:
        return SANDBOX_CHECKOUT_URL or None
    return S["sales"]["checkoutEndpoint"] if SALES_ENABLED else None


def validate_checkout_endpoint(value):
    endpoint = urlsplit(value or "")
    if endpoint.scheme != "https" or not endpoint.hostname or endpoint.path not in ("", "/") or endpoint.query or endpoint.fragment or endpoint.username or endpoint.password:
        raise SystemExit("Stripe Checkout WorkerのHTTPS URLを設定してください。")


def build_cart():
    purchasing = bool(checkout_endpoint())
    label = "Stripeテスト決済へ" if STAGING else "まとめて支払う"
    notice = ("ヤードムと香水をまとめて1回で支払えます。お届け先とお支払い情報はStripeの決済ページで入力してください。"
              if purchasing else "商品と送料の試算用です。複数の商品を入れても、送料は1回分です。このカートでは注文・決済はできません。")
    status = '<p class="note" data-checkout-status role="status"></p>' if purchasing else ''
    payment = (f'<button class="btn" type="button" data-checkout hidden>{label}</button>' if purchasing
               else f'<a class="btn ghost" href="{e(S["sales"]["mercariUrl"])}" rel="noopener">メルカリShopsで商品を見る</a>')
    c = f"""{crumbs([("Home", BASE), ("Cart", None)])}
<section class="sec"><div class="wrap"><h1 class="h-en">CART</h1>
<p class="lead">{notice}</p>
{status}
<div data-cart><noscript>カートの表示にはJavaScriptが必要です。</noscript></div>
<div class="cart-actions">
<a class="btn ghost" href="{BASE}products/">商品一覧へ</a>
{payment}
</div>
</div></section>"""
    page("cart/", "Cart", "saw のカート。" if purchasing else "saw の試算用カート。", "", c, noindex=True)


def build_legal():
    s, ct = S["sales"], S["contact"]
    mail = f'<a href="mailto:{e(ct["email"])}">{e(ct["email"])}</a>'
    sales_open = SALES_ENABLED and not STAGING
    sales_notice = (f'<p>このサイトのカートは試算用です。現在の販売価格・送料・販売条件は、'
                    f'<a href="{e(s["mercariUrl"])}" rel="noopener">メルカリShops</a>でご確認ください。</p>'
                    f'<p>メルカリShopsで購入できるのは香水です。ヤードム 13〜18 の公式サイトでの販売は準備中です。購入のご相談は'
                    f'<a href="{e(ct["lineUrl"])}" rel="noopener">LINE</a>または{mail}へ。</p>')
    seller_details = (f'<dt>販売事業者名</dt><dd>{e(ct["seller"])}</dd><dt>運営責任者</dt><dd>{e(ct["manager"])}</dd>'
                      f'<dt>所在地</dt><dd>{e(ct["address"])}</dd><dt>電話番号</dt><dd>{e(ct["phone"])}</dd>'
                      f'<dt>メールアドレス</dt><dd>{mail}</dd>')
    purchase_terms = (f'<h2 class="h2">2. 購入</h2><p>注文手続きの完了をもって売買契約が成立します。</p>'
                      '<h2 class="h2">3. 支払い</h2><p>利用できる方法はStripeの決済画面に表示されます。</p>'
                      f'<h2 class="h2">4. 発送</h2><p>{e(s["leadTime"])}</p>') if sales_open else sales_notice
    bodies = {
        "shopping-guide": f"""<h2 class="h2">ご注文</h2><p>商品をカートに入れ、Stripeの決済ページへお進みください。複数の商品をまとめて注文できます。</p>
<h2 class="h2">お支払い</h2><p>ご利用いただけるお支払い方法は、Stripeの決済画面に表示されます。</p>
<h2 class="h2">発送</h2><p>{e(s["leadTime"])}送料 {yen(s["shippingFee"])}。{e(s["shippingNote"])}</p>
<h2 class="h2">匿名配送</h2><p>{e(s["mercariNote"])} <a href="{e(s["mercariUrl"])}" rel="noopener">メルカリShops</a></p>
<h2 class="h2">お問い合わせ</h2><p>{mail} または <a href="{BASE}contact/?type=general">お問い合わせフォーム</a></p>""",
        "shipping": f"""<dl class="dl"><dt>送料</dt><dd>{yen(s["shippingFee"])}</dd><dt>発送時期</dt><dd>{e(s["leadTime"])}</dd><dt>同梱</dt><dd>{e(s["shippingNote"])}</dd><dt>遅延</dt><dd>{e(s["delayNote"])}</dd></dl>""",
        "returns": f"""<h2 class="h2">破損・内容相違について</h2><p>商品が破損していた場合や、ご注文と異なる商品が届いた場合は、{mail} までご連絡ください。内容を確認のうえ対応します。</p>""",
        "privacy": f"""<h2 class="h2">1. 取得する情報</h2><p>氏名、メールアドレス、住所、注文内容、お問い合わせ内容など、サービスの提供に必要な情報。</p>
<h2 class="h2">2. 利用目的</h2><p>注文の処理、商品の発送、お問い合わせへの回答、サービスの運営、必要なご連絡のため。</p>
<h2 class="h2">3. 第三者への提供</h2><p>法令に基づく場合等を除き、適切な理由なく個人情報を第三者へ提供することはありません。</p>
<h2 class="h2">4. 外部サービス</h2><p>決済やサイトの運営に外部サービスを利用する場合があります。</p>
<h2 class="h2">5. お問い合わせ</h2><p>個人情報の取り扱いに関するお問い合わせは {mail} まで。</p>""",
        "terms": f"""<h2 class="h2">1. 適用</h2><p>本規約は、sawのWebサイトとオンラインショップの利用に適用されます。</p>
{purchase_terms}
<h2 class="h2">5. 禁止事項</h2><p>サイトの運営を妨げる行為、他者の権利を侵害する行為を禁止します。</p>
<h2 class="h2">6. 知的財産</h2><p>写真・文章・ロゴ・デザインはsawまたは正当な権利者に帰属します。無断での複製・転用はできません。</p>
<h2 class="h2">7. サービスの変更・停止</h2><p>sawは予告なくサービスを変更・停止することがあります。</p>
<h2 class="h2">8. 免責</h2><p>法令で認められる範囲を超えて、サイトに関する損害の責任を負いません。</p>
<h2 class="h2">9. 規約の変更</h2><p>必要に応じて本規約を変更することがあります。</p>
<h2 class="h2">10. お問い合わせ</h2><p>{mail}</p>""",
        "tokushoho": f"""<dl class="dl">{seller_details}
<dt>販売価格</dt><dd>各商品ページに表示{tax_label()}</dd><dt>商品代金以外の必要料金</dt><dd>送料{s["shippingFee"]}円。</dd><dt>支払方法</dt><dd>Stripeの決済画面に表示される方法</dd><dt>引き渡し時期</dt><dd>{e(s["leadTime"])}</dd><dt>返品・交換</dt><dd><a href="{BASE}legal/returns/">Returns</a> をご覧ください。</dd></dl>""",
    }
    for k, t in LEGAL_TITLES.items():
        sales_page = k in ("shopping-guide", "shipping", "tokushoho")
        body = sales_notice if sales_page and not sales_open else bodies[k]
        if k == "tokushoho" and not sales_open:
            body += f'<dl class="dl">{seller_details}</dl>'
        if k == "tokushoho":
            # saww の曲（デジタル）。saw の商品の受注とは別に販売するので、受注開始前でも表示する（オーナー決定 2026-12-19）。
            body += """<h2 class="h2" id="music" style="margin-top:40px">音源（saww の曲）</h2><dl class="dl">
<dt>販売価格</dt><dd>各作品の購入ページに表示（税込）</dd>
<dt>商品代金以外の必要料金</dt><dd>なし（ダウンロードの通信料はお客様のご負担）</dd>
<dt>支払方法</dt><dd>Stripeの決済画面に表示される方法</dd>
<dt>引き渡し時期</dt><dd>お支払いの確認後すぐに、購入完了画面と確認メールのリンクからダウンロードできます。期限・回数の制限はありません。</dd>
<dt>返品・キャンセル</dt><dd>デジタル商品のため、購入後の返品・キャンセル・返金はできません。購入前に全曲を聴けます。</dd>
<dt>動作環境</dt><dd>WAV・AIFF を再生できる機器。アルバムは形式ごとのZIPファイル（各約851 MB）</dd></dl>"""
        c = f"""{crumbs([("Home", BASE), (t, None)])}
<section class="sec"><div class="wrap" style="max-width:820px"><span class="kicker">LEGAL</span><h1 class="h2" style="font-size:clamp(26px,4vw,36px)">{e(t)}</h1><div class="prose" style="margin-top:20px">{body}</div></div></section>
"""
        page(f"legal/{k}/", t, f"saw {t}", "", c, noindex=sales_page and not sales_open)


# ───────── 旧URL → 新URL ─────────
OLD_YADOM_SLUGS = ["peppermint-rosemary", "lavender-ylang", "lemon-lemongrass", "eucalyptus-may-chang", "geranium", "plumeria",
                   "cinnamon-clove-pepper", "pine-juniper", "fig-peony", "frankincense-patchouli", "grapefruit-ho-wood", "iyokan"]


def redirects():
    m = {"shop/": "products/", "shop/yadom/": "products/yadom/", "shop/perfume/": "products/perfume/",
         "body-research/": "research/body/",
         "cooperation/": "business/", "cooperation/space/": "space/", "cooperation/product/": "business/oem/",
         "cooperation/event/": "space/popup/", "cooperation/wholesale/": "business/wholesale/", "cooperation/web/": "business/web/",
         "cooperation/turning-point/": "activities/#turning-point", "stockists/": "activities/#stockists",
         "yadom/": "products/yadom/", "yadom/oem/": "business/oem/", "yadom/why-yadom/": "products/yadom/",
         "yadom/brand/": "about/", "yadom/origin/": "activities/#iyokan", "about/shinozakisouta/": "about/#profile",
         "order-status/": "contact/"}
    for p in PRODUCTS:
        for lp in p.get("legacyPaths", []):
            m[lp.strip("/") + "/"] = purl(p).replace(BASE, "", 1)
    for s in OLD_YADOM_SLUGS:  # 非公開になった旧商品は一覧へ（noindex・サイトマップ除外）
        m[f"yadom/flavor/{s}/"] = "products/yadom/"
    ext = {"sound/": "/saww/", "space/sound/": "/saww/", "saww/": "https://sawwaudio.github.io/"}
    rows = []
    for old, new in sorted(m.items()):
        to = BASE + new
        rows.append((old, to))
        write(old, redirect_html(to), sitemap=False)
    for old, to in ext.items():
        rows.append((old, to))
        write(old, redirect_html(to), sitemap=False)
    return rows


def redirect_html(to):
    return f"""<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>移動しました | saw</title>
<link rel="canonical" href="{e(urljoin(CANONICAL, to))}"><meta http-equiv="refresh" content="0; url={e(to)}">
<script>
const target = new URL({json.dumps(to)}, location.href);
target.search = location.search;
if (!target.hash) target.hash = location.hash;
location.replace(target.href);
</script></head><body><p><a href="{e(to)}">新しいページへ移動しました</a></p></body></html>
"""


def catalog_js():
    items = [{"id": pid(p), "sku": p["sku"], "label": plabel(p), "price": p["price"], "sort": p["sortOrder"], "url": purl(p),
              "color": p["colorHex"], "img": product_image_url(p)} for p in PRODUCTS]
    sales_open = SALES_ENABLED and not STAGING
    data = {"base": BASE, "email": S["contact"]["email"], "shippingFee": S["sales"]["shippingFee"],
            "preview": not sales_open, "checkout": checkout_endpoint(), "products": items, "yadomSet": TRIO}
    (OUT / "assets/catalog.js").write_text("/* 自動生成（tools/build_saw.py）。編集は saw/data/products.json で。 */\nwindow.SAW_CATALOG=" + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")


def music_catalog():
    """saww の曲の販売（tools/saw-checkout/music.mjs）。saww/<release>/album.json の sale がある作品だけ。"""
    catalog = {}
    for path in sorted((ROOT / "saww").glob("*/album.json")):
        album = json.loads(path.read_text(encoding="utf-8"))
        sale = album.get("sale")
        if not sale:
            continue
        release = sale["release"]
        assert release == path.parent.name and sale["currency"] in ("usd", "jpy") and set(sale["formats"]) <= {"wav", "aiff"}
        assert all(isinstance(sale[k], int) and sale[k] > 0 for k in ("album", "track")) and sale["taxIncluded"] is True
        catalog[release] = {
            "title": album["title"], "artist": album["artist"], "enabled": sale["enabled"] is True,
            "currency": sale["currency"], "album": sale["album"], "track": sale["track"], "formats": sale["formats"],
            "page": f"/saww/{release}/store/",
            "tracks": [[f"{i:02}", t["title"]] for i, t in enumerate(album["tracks"], 1)],
        }
    return catalog


def checkout_worker():
    """Stripe Checkout 用 Cloudflare Worker（未公開・未設定）。価格は商品マスターから生成し、サーバー側だけで持つ。"""
    tpl = (ROOT / "tools/saw-checkout/worker.template.js").read_text(encoding="utf-8")
    prices = {pid(p): p["price"] for p in PRODUCTS}
    names = {pid(p): plabel(p).upper() for p in PRODUCTS}
    out = (tpl.replace("/*PRICES*/", json.dumps(prices, ensure_ascii=False))
           .replace("/*NAMES*/", json.dumps(names, ensure_ascii=False))
           .replace("/*SHIPPING*/", json.dumps(S["sales"]["shippingFee"]))
           .replace("/*TAX_INCLUDED*/", json.dumps(S["sales"]["taxIncluded"]))
           .replace("/*MUSIC*/", json.dumps(music_catalog(), ensure_ascii=False)))
    (ROOT / "tools/saw-checkout/worker.js").write_text("// 自動生成（tools/build_saw.py）。編集は worker.template.js と saw/data/products.json で。\n" + out, encoding="utf-8")


def og_source():
    (OUT / "assets/og-source.html").write_text("""<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>saw</title><style>body{margin:0;width:1200px;height:630px;overflow:hidden;display:grid;place-content:center;background:#148218}img{display:block}</style></head><body><img src="logo.webp" alt="saw" width="1000" height="1000"></body></html>""", encoding="utf-8")


def sitemap():
    urls = [p for p, sm in PAGES if sm and not p.startswith("cart")]
    body = "".join(f"<url><loc>{CANONICAL}{u}</loc></url>\n" for u in urls)
    (OUT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n', encoding="utf-8")


def clean():
    keep = {"assets", "data", "docs"}
    for p in OUT.iterdir():
        if p.name in keep:
            continue
        if p.is_dir():
            shutil.rmtree(p)
        elif p.suffix in (".html", ".xml", ".txt"):
            p.unlink()


def main():
    if SALES_ENABLED and not STAGING:
        sales = S["sales"]
        if sales["taxIncluded"] is not True or not sales["shippingVerified"]:
            raise SystemExit("受注開始前に税区分と送料を確認してください。")
        if any(not p["verified"]["ingredients"] or (p["category"] != "yadom" and not verified_volume(p))
               for p in PRODUCTS):
            raise SystemExit("受注開始前に原料・香水の容量を実物と照合してください。")
        validate_checkout_endpoint(checkout_endpoint())
    if SANDBOX_CHECKOUT_URL:
        validate_checkout_endpoint(SANDBOX_CHECKOUT_URL)
    clean()
    og_source(); catalog_js(); checkout_worker()
    build_bookmark_fallbacks()
    build_home(); build_food(); build_products(); build_space(); build_research(); build_activities(); build_about(); build_business(); build_contact(); build_cart(); build_legal(); build_brand_roots()
    rows = redirects()
    sitemap()
    (OUT / "data/redirects.json").write_text(json.dumps([{"old": "/" + o, "new": n} for o, n in rows], ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"pages: {sum(1 for _, s in PAGES if s)}  redirects: {len(rows)}  products: {len(PRODUCTS)}")


if __name__ == "__main__":
    main()
