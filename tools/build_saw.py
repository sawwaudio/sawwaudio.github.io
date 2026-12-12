#!/usr/bin/env python3
"""saw 公式サイト（再構築版）の静的ビルダー。2026-12-12。
python3 tools/build_saw.py → saw/ 以下の全ページ・catalog.js・sitemap.xml・旧URLのリダイレクトを書き出す。

- 商品・価格：saw/data/products.json（商品マスター）だけが出典。published=false は出力しない。
- 問い合わせ・SNS・販売条件・活動実績：saw/data/site.json。
- BASE：公開パス。sawwaudio.github.io 上の検証用は "/saw/"。独自ドメインへ切り替えるときは "/" にして、CANONICAL と STAGING を見直す。
- STAGING=True のあいだは全ページ noindex（現行サイトと重複させないため）。
- 効能はうたわない。原料は商品マスターの記載のみ。
"""
import json, html, os, re, shutil
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "saw"
BASE = "/saw/"
CANONICAL = "https://saw-saww-official.com/"
STAGING = True
SITE_URL = f"https://sawwaudio.github.io{BASE}" if STAGING else CANONICAL
YEAR = 2026

P = json.loads((OUT / "data/products.json").read_text(encoding="utf-8"))
S = json.loads((OUT / "data/site.json").read_text(encoding="utf-8"))
PRODUCTS = sorted([p for p in P["products"] if p.get("published")], key=lambda p: p["sortOrder"])
e = html.escape


def yen(n):
    return f"¥{n:,}"


def pid(p):
    return f"{p['category']}-{p['sku']}"


def purl(p):
    return f"{BASE}products/{p['category']}/{p['sku']}/"


def plabel(p):
    if p["category"] == "yadom":
        return f"Yadom Premium {p['sku']} {p['theme']}"
    return f"Perfume {p['sku']} {p['name']}"


def img_of(p):
    return p["images"][0] if p.get("images") else None


def product_image_url(p, base=BASE):
    image = img_of(p)
    return urljoin(base, image["src"]) if image else None


def wordmark():
    return f'<a class="logo" href="{BASE}" aria-label="saw ホーム"><img src="{BASE}assets/wordmark.webp" alt="saw" width="448" height="244"></a>'


def vein_svg(cls="pattern"):
    """葉脈（主脈から側脈が分かれる）と細胞の六角格子。背景の幾何学模様。"""
    import math
    paths = []

    def branch(x, y, ang, ln, depth):
        if depth == 0 or ln < 6:
            return
        x2, y2 = x + math.cos(ang) * ln, y + math.sin(ang) * ln
        paths.append(f"M{x:.1f} {y:.1f}L{x2:.1f} {y2:.1f}")
        for k in (1, 2, 3):
            t = k / 4
            bx, by = x + (x2 - x) * t, y + (y2 - y) * t
            for sgn in (-1, 1):
                branch(bx, by, ang + sgn * (0.72 + 0.05 * ((depth + k) % 3)), ln * 0.38, depth - 1)

    branch(-40, 560, -0.42, 820, 3)
    cells = []
    r = 26
    for row in range(10):
        for col in range(12):
            cx = 860 + col * r * 1.5
            cy = row * r * 1.732 + (col % 2) * r * 0.866
            pts = " ".join(f"{cx + r * math.cos(math.pi / 3 * i):.1f},{cy + r * math.sin(math.pi / 3 * i):.1f}" for i in range(6))
            cells.append(f'<polygon points="{pts}"/>')
    return (f'<svg class="{cls}" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'
            f'<g fill="none" stroke="currentColor" stroke-width="1.1"><path d="{" ".join(paths)}"/>{"".join(cells)}</g></svg>')


def diagram(kind):
    """写真のかわりに使う図版。space＝香りが空間へ広がる同心円と細胞、menthol＝メンソールの骨格式。"""
    import math
    if kind == "space":
        rings = "".join(f'<circle cx="300" cy="225" r="{r}" stroke-opacity="{1 - i * 0.11:.2f}"/>' for i, r in enumerate(range(28, 260, 30)))
        dots = "".join(f'<circle cx="{300 + math.cos(a) * d:.1f}" cy="{225 + math.sin(a) * d * .75:.1f}" r="{2.2 if d < 150 else 1.6}" fill="currentColor" stroke="none" opacity="{max(.15, 1 - d / 260):.2f}"/>'
                       for a, d in ((i * 2.399, 18 + (i * 11) % 240) for i in range(90)))
        body = f'<g fill="none" stroke="currentColor" stroke-width="1.2">{rings}</g>{dots}<rect x="280" y="205" width="40" height="40" rx="8" fill="currentColor"/>'
        label = "SCENT DIFFUSION"
    else:
        # メンソール：シクロヘキサン環＋OH・イソプロピル・メチル
        cx, cy, R = 300, 225, 70
        pts = [(cx + R * math.cos(math.pi / 6 + i * math.pi / 3), cy + R * math.sin(math.pi / 6 + i * math.pi / 3)) for i in range(6)]
        ring = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        def arm(p, dx, dy):
            return (p[0] + dx, p[1] + dy)
        oh = arm(pts[0], 60, 30); ip = arm(pts[2], -60, 30); ip1 = arm(ip, -50, -30); ip2 = arm(ip, -10, 58); me = arm(pts[4], 0, -70)
        lines = [(pts[0], oh), (pts[2], ip), (ip, ip1), (ip, ip2), (pts[4], me)]
        seg = "".join(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}"/>' for a, b in lines)
        body = (f'<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><polygon points="{ring}"/>{seg}</g>'
                f'<text x="{oh[0] + 10:.1f}" y="{oh[1] + 12:.1f}" font-family="Impact,Anton,sans-serif" font-size="34" fill="currentColor">OH</text>')
        label = "MENTHOL  C10H20O"
    return (f'<div class="ph diagram" role="img" aria-label="{"香りが空間へ広がる図" if kind == "space" else "メンソールの構造式"}">'
            f'<svg viewBox="0 0 600 450" aria-hidden="true">{body}<text x="24" y="430" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="12" letter-spacing="3" fill="currentColor" opacity=".6">{label}</text></svg></div>')


def photo(key, cls="ph"):
    ph = (S.get("photos") or {}).get(key)
    if not ph:
        return diagram("menthol")
    return f'<div class="{cls}"><img src="{e(ph["src"])}" alt="{e(ph["alt"])}" loading="lazy" decoding="async" width="1200" height="900"></div>'


def ig_embed(a):
    """活動の Instagram 投稿を埋め込む（押すまで重くならないよう lazy）。投稿URLがなければ何も出さない。"""
    for l in a.get("links", []):
        m = re.fullmatch(r"https://www\.instagram\.com(/(?:p|reel)/[\w-]+)/?", l["url"])
        if m:
            post = f"https://www.instagram.com{m.group(1)}/"
            return f'<div class="ig-embed"><iframe src="{e(post)}embed/" title="Instagram：{e(a["title"])}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'
    return ""


def mol_svg():
    # 単純な分子構造（六員環＋側鎖）。Yadom のタイルに使う。
    return ('<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3">'
            '<polygon points="60,20 95,40 95,80 60,100 25,80 25,40"/><path d="M60 20V2M95 80l16 9M25 80 9 89M60 100v18"/></g></svg>')


# ───────── 共通の枠 ─────────
NAV = [("products/", "Products", "商品"), ("space/", "Space", "空間・音"), ("research/", "Research", "研究"),
       ("activities/", "Activities", "活動実績"), ("about/", "About", "sawについて"), ("business/", "Business", "卸・OEM・協業"),
       ("contact/", "Contact", "問い合わせ")]


def head(title, desc, path, og_type="website", jsonld=None, og_image=None, noindex=False):
    canon = CANONICAL + path
    full = title if title.startswith("saw") else f"{title} | saw"
    og_img = og_image or urljoin(SITE_URL, "assets/og.png")
    ld = "".join(f'<script type="application/ld+json">{json.dumps(j, ensure_ascii=False)}</script>' for j in (jsonld or []))
    robots = '<meta name="robots" content="noindex,nofollow">' if (STAGING or noindex) else ""
    return f"""<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(full)}</title>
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
<meta property="og:image" content="{e(og_img)}">
<meta property="og:image:alt" content="saw | 植物は使える">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{BASE}assets/favicon.png" type="image/png">
<link rel="preload" href="{BASE}assets/anton-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{BASE}assets/saw.css">
{ld}
</head>
<body>
<a class="skip" href="#main">本文へ移動</a>
"""


def header(active):
    links = "".join(f'<a href="{BASE}{u}"{" aria-current=page" if active == u else ""}>{en}</a>' for u, en, ja in NAV)
    drawer = "".join(f'<a href="{BASE}{u}">{en}<small>{ja}</small></a>' for u, en, ja in NAV)
    cart = f'<a class="cartlink" href="{BASE}cart/" aria-label="カート"><span>Cart</span><b data-cart-count hidden>0</b></a>'
    staging = ('<div class="staging">検証用プレビューです。現在の公式サイトは <a href="https://saw-saww-official.com/">saw-saww-official.com</a>。</div>' if STAGING else "")
    return f"""{staging}<header class="hd"><div class="wrap">
{wordmark()}
<nav class="nav" aria-label="メイン">{links}</nav>
<details class="menu"><summary aria-label="メニュー">Menu</summary><nav class="drawer" aria-label="メニュー">{drawer}</nav></details>
{cart}
</div></header>
{appbar()}
<main id="main">
"""


GROUP = "https://sawwaudio.github.io/"
FAMILY = [("saw", "植物は使える", BASE, True),
          ("SAE", "自然を楽器にする", GROUP, False),
          ("SSA", "名曲を、実録の楽器で鳴らす", GROUP + "sound-archeology/home.html", False),
          ("DAWW", "素材を、曲に仕上げる", GROUP + "daww/", False),
          ("AXIOM VISION", "音を形にする", GROUP + "axiom-vision/", False)]


def appbar():
    items = "".join(f'<a href="{e(u)}"{" aria-current=page" if cur else ""}><b>{e(n)}</b><span>{e(d)}</span></a>' for n, d, u, cur in FAMILY)
    return f'<nav class="appbar" aria-label="saw のサイト"><div class="wrap"><span class="appbar-k">saw のサイト</span>{items}</div></nav>'


def footer():
    sns = "".join(f'<li><a href="{e(s["url"])}" rel="noopener">Instagram {e(s["handle"])}</a></li>' for s in S["social"])
    rel = "".join(f'<li><a href="{e(r["url"])}" rel="noopener">{e(r["label"])}</a></li>' for r in S["related"])
    prods = "".join(f'<li><a href="{BASE}products/{c}/">{n}</a></li>' for c, n in (("yadom", "Yadom Premium"), ("perfume", "Perfume")))
    legal = "".join(f'<a href="{BASE}legal/{k}/">{v}</a>' for k, v in LEGAL_TITLES.items())
    return f"""</main>
<footer class="ft"><div class="wrap">
<div class="cols">
<div>{wordmark()}<p>{e(S["tagline"])}<br><span class="en" style="font-size:14px">{e(S["taglineEn"])}</span></p></div>
<div><h2>Products</h2><ul>{prods}<li><a href="{BASE}cart/">Cart</a></li></ul></div>
<div><h2>Space / Research</h2><ul><li><a href="{BASE}space/">Scent</a></li><li><a href="{BASE}space/sound/">Sound</a></li><li><a href="{BASE}space/popup/">Pop-up</a></li><li><a href="{BASE}research/">Research</a></li><li><a href="{BASE}research/body/">Body Research</a></li><li><a href="{BASE}activities/">Activities</a></li><li><a href="{BASE}activities/#stockists">Stockists</a></li></ul></div>
<div><h2>Business</h2><ul><li><a href="{BASE}business/wholesale/">Wholesale</a></li><li><a href="{BASE}business/oem/">OEM</a></li><li><a href="{BASE}business/collaboration/">Collaboration</a></li><li><a href="{BASE}business/web/">Web / E-Commerce</a></li><li><a href="{BASE}about/">About</a></li><li><a href="{BASE}contact/">Contact</a></li></ul></div>
<div><h2>Follow</h2><ul>{sns}{rel}</ul></div>
</div>
<nav class="legal" aria-label="規約・表記">{legal}</nav>
<p class="copy">&copy; saw {YEAR}</p>
</div></footer>
<script src="{BASE}assets/catalog.js"></script>
<script src="{BASE}assets/saw.js" defer></script>
</body>
</html>
"""


def crumbs(items):
    lis = "".join((f'<li><a href="{u}">{e(t)}</a></li>' if u else f'<li aria-current="page">{e(t)}</li>') for t, u in items)
    return f'<nav class="crumbs wrap" aria-label="パンくず"><ol>{lis}</ol></nav>'


def crumbs_ld(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": t, "item": CANONICAL + (u or "").replace(BASE, "", 1)} for i, (t, u) in enumerate(items) if u is not None or i == len(items) - 1]}


PAGES = []  # (path, include_in_sitemap)


def write(path, body, sitemap=True):
    f = OUT / path / "index.html" if (path == "" or path.endswith("/")) else OUT / path
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(body, encoding="utf-8")
    PAGES.append((path, sitemap))


def page(path, title, desc, active, content, **kw):
    write(path, head(title, desc, path, **kw) + header(active) + content + footer())


# ───────── 商品カード ─────────
def visual(p, big=False):
    im = img_of(p)
    if im:
        return f'<img src="{e(product_image_url(p))}" alt="{e(im["alt"])}" loading="lazy" decoding="async" width="800" height="1000">'
    light = p.get("color") == "White"
    return (f'<div class="tile{" light" if light else ""}" style="background:{p["colorHex"]}" role="img" aria-label="{e(plabel(p))}（{e(p["color"] or "")}）">'
            f'<span class="cap">YADOM PREMIUM</span>{mol_svg()}<span class="big">{p["sku"]}</span><span class="cap">{e(p["theme"])} · {e((p["color"] or "").upper())}</span></div>')


def card(p):
    nm = p["theme"] if p["category"] == "yadom" else p["name"]
    th = p["themeJa"] + (f" · {p['volume']}" if p.get("volume") else "")
    return (f'<a class="card" href="{purl(p)}"><div class="vis">{visual(p)}</div><div class="body">'
            f'<span class="no">{"YADOM" if p["category"]=="yadom" else "PERFUME"} {p["sku"]}</span><span class="nm">{e(nm)}</span>'
            f'<span class="th">{e(th)}</span><span class="pr">{yen(p["price"])}</span></div></a>')


def grid(cat):
    items = [p for p in PRODUCTS if p["category"] == cat]
    return f'<div class="grid g-prod {"y" if cat=="yadom" else "p"}">{"".join(card(p) for p in items)}</div>'


def scent_explorer():
    tabs = []
    panels = []
    for index, product in enumerate(PRODUCTS):
        key = pid(product)
        name = product["theme"] if product["category"] == "yadom" else product["name"]
        label = e(plabel(product))
        panels.append(f"""<article class="scent-panel" id="scent-{key}">
<div class="scent-image vis">{visual(product)}</div>
<div class="scent-copy">
<p class="scent-series">{e(product["series"])} {e(product["sku"])}</p>
<h3>{e(name)}</h3>
<p class="scent-theme">{e(product["themeJa"])}</p>
<p>{e(product["description"])}</p>
<p class="scent-scene">{e(product["scene"])}</p>
<div class="scent-action"><span class="scent-price">{yen(product["price"])} <small>税込</small></span>
<a class="btn" href="{purl(product)}" aria-label="{label} の詳細を見る">詳しく見る <span aria-hidden="true">↗</span></a></div>
</div></article>""")
        tabs.append(f"""<button type="button" role="tab" id="pick-{key}" aria-controls="scent-{key}" aria-selected="{str(index == 0).lower()}" tabindex="{0 if index == 0 else -1}" aria-label="{label}">
<span class="scent-swatch" style="--scent-color:{e(product["colorHex"])}" aria-hidden="true"></span><span><small>{e(product["sku"])}</small><strong>{e(name)}</strong></span></button>""")
    return f"""<section class="sec scent-section" id="explore" aria-labelledby="explore-title"><div class="wrap">
<div class="sec-hd"><div><span class="kicker">Scent Guide</span><h2 class="h-ja" id="explore-title">シーンで、選ぶ。</h2><p class="lead">眠る前、集中したいとき、出かける前。使う場面から、ヤードムと香水を見比べる。</p></div><a class="more" href="{BASE}products/">すべての商品</a></div>
<div class="scent-explorer" data-scent-explorer>
<div class="scent-tabs" role="tablist" aria-label="香りを切り替える" hidden>{"".join(tabs)}</div>
<div class="scent-panels">{"".join(panels)}</div>
</div></div></section>"""


def next_pages(links):
    cards = "".join(f'<a class="next-card" href="{e(url)}"><span><strong>{e(title)}</strong><small>{e(detail)}</small></span><span aria-hidden="true">↗</span></a>'
                    for url, title, detail in links)
    return f'<nav class="next-pages" aria-label="関連ページ"><div class="wrap"><h2 class="h2">もう少し、見てみる。</h2><div class="next-grid">{cards}</div></div></nav>'


def product_ld(p):
    d = {"@context": "https://schema.org", "@type": "Product", "name": f"saw {plabel(p)}", "sku": f"saw-{pid(p)}",
         "brand": {"@type": "Brand", "name": "saw"}, "description": p["description"], "category": p["series"],
         "url": CANONICAL + purl(p).replace(BASE, "", 1),
         "offers": {"@type": "Offer", "price": str(p["price"]), "priceCurrency": "JPY", "url": CANONICAL + purl(p).replace(BASE, "", 1),
                    "seller": {"@type": "Organization", "name": "saw"}}}
    image_url = product_image_url(p, SITE_URL)
    if image_url:
        d["image"] = [image_url]
    return d


# ───────── ページ ─────────
LEGAL_TITLES = {"shopping-guide": "Shopping Guide", "shipping": "Shipping", "returns": "Returns", "privacy": "Privacy",
                "terms": "Terms", "tokushoho": "特定商取引法に基づく表記"}


def instagram_posts():
    cards = []
    activities = {activity["id"]: activity for activity in S["activities"]}
    for key in S["featuredInstagram"]:
        activity = activities[key]
        for link in activity["links"]:
            url = urlsplit(link["url"])
            if url.scheme != "https" or url.hostname != "www.instagram.com" or not re.fullmatch(r"/(?:p|reel)/[\w-]+/?", url.path):
                continue
            post = f"https://www.instagram.com{url.path.rstrip('/')}/"
            title = e(activity["title"])
            cards.append(f"""<article class="instagram-card">
<h3><a href="{BASE}activities/#{e(activity["id"])}">{title}</a></h3>
<iframe src="{e(post)}embed/" title="Instagram：{title}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
<a class="more" href="{e(post)}" rel="noopener">Instagramで開く<span class="vh">（{title}）</span></a>
</article>""")
            break
    return "".join(cards)


def build_home():
    acts = [a for a in S["activities"] if a["area"] == "scent"]
    act_list = "".join(f'<li><div class="item-hd"><h3>{e(a["title"])}</h3><span class="tag">{e(a["kind"])}</span></div><p class="note" style="margin:4px 0 0">{e(a["text"])}</p><div class="links"><a href="{BASE}activities/#{e(a["id"])}">活動の詳細を見る <span class="vh">（{e(a["title"])}）</span></a></div></li>' for a in acts[:5])
    mixes = "".join(f'<li><div class="item-hd"><h3>{e(m["no"])} {e(m["title"])}</h3><span class="tag">{e(m["type"])}</span></div><p class="note" style="margin:4px 0 0">{e(m["text"])}</p><div class="links"><a href="{BASE}space/sound/#{e(m["id"])}">Mix と香りを見る <span class="vh">（{e(m["title"])}）</span></a><a href="{e(m["soundcloud"])}" rel="noopener">SoundCloudで聴く</a></div></li>' for m in S["mixes"])
    sns = "".join(f'<a href="{e(s["url"])}" rel="noopener"><span><b>{e(s["label"])}</b><br><span>{e(s["handle"])}</span></span><span aria-hidden="true">→</span></a>' for s in S["social"])
    org = {"@context": "https://schema.org", "@type": "Organization", "name": "saw", "url": CANONICAL, "slogan": S["tagline"],
           "email": S["contact"]["email"], "sameAs": [s["url"] for s in S["social"]]}
    site = {"@context": "https://schema.org", "@type": "WebSite", "name": "saw", "url": CANONICAL, "inLanguage": "ja"}
    specimen = "".join(f'<a href="{purl(p)}" aria-label="{e(plabel(p))}"><img src="{e(product_image_url(p))}" alt="" width="312" height="390" decoding="async"><span>{e(p["sku"])}</span></a>' for p in PRODUCTS)
    acts_cards = "".join(f'<a class="act" href="{BASE}activities/#{e(a["id"])}"><span class="tag" style="align-self:flex-start">{e(a["kind"])}</span><h3>{e(a["title"])}</h3><p>{e(a["text"])}</p><span class="go">Read →</span></a>' for a in acts[:6])
    wave = '<svg class="mix-wave" viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="' + "".join(f"{'M' if i==0 else 'L'}{i*3} {23+ (((i*37)%19)-9)*(1.6 if 30<i<70 else .7):.1f}" for i in range(101)) + '"/></svg>'
    mix_cards = "".join(f'<article class="mix-card" id="mix-{e(m["id"])}"><span class="no">{e(m["type"])} {e(m["no"])}</span><h3>{e(m["title"])}</h3>{wave}<p>{e(m["text"])}</p><div class="links"><a href="{e(m["soundcloud"])}" rel="noopener">SoundCloudで聴く</a><a href="{BASE}space/sound/#{e(m["id"])}">Mix と香り</a></div></article>' for m in S["mixes"])
    fam = "".join(f'<a href="{e(u)}" rel="noopener"><b>{e(n)}</b><span>{e(d)}</span></a>' for n, d, u, cur in FAMILY if not cur)
    n_scent = len([a for a in S["activities"] if a["area"] == "scent"])
    c = f"""<section class="hero" aria-labelledby="home-title">{vein_svg()}<div class="wrap hero-grid">
<div class="hero-copy">
<img class="hero-mark" src="{BASE}assets/wordmark.webp" alt="saw" width="448" height="244" fetchpriority="high">
<p class="hero-en">{e(S["taglineEn"])}</p>
<h1 id="home-title" class="hero-tag">植物は<br>使える</h1>
<p class="lead">植物を起点に香りをつくり、商品・音・空間・共同制作へ。育った土地と育てた人まで含めて、使える形にして届けます。</p>
<div class="hero-cta"><a class="btn" href="{BASE}products/">商品を見る</a><a class="btn ghost" href="#explore">シーンで選ぶ</a></div>
</div>
<figure class="specimen" style="margin:0"><div class="specimen-grid">{specimen}</div>
<figcaption class="specimen-cap"><span><b>Yadom Premium</b> 13–18</span><span><b>Perfume</b> 01–04</span></figcaption></figure>
</div></section>

<div class="stats-band"><div class="wrap stats">
<div><b>{len(PRODUCTS)}</b><span>種類の香り</span></div>
<div><b>{len(S["stockists"])}</b><span>取扱店</span></div>
<div><b>{n_scent}</b><span>空間の香りの実績</span></div>
<div><b>{len(S["mixes"])}</b><span>香りと対になるDJ Mix</span></div>
</div></div>

<section class="sec" id="philosophy"><div class="wrap split top">
<div><span class="kicker">Philosophy</span><h2 class="h-ja">植物の背景ごと、<br>使える形にする。</h2></div>
<div class="prose" style="padding-top:clamp(0px,4vw,52px)"><p>植物を起点に香りをつくり、商品・音・空間・共同制作へ広げる。育った土地や育てた人まで含めて、プロダクトとして届けます。</p><p>科学と芸術とビジネスのあいだで、植物の研究を商品設計へ、香りを音楽へ、生産者との関係を新しい仕事へつなげていきます。</p><a class="more" href="{BASE}about/">About saw</a></div>
</div></section>

<section class="sec paper" id="yadom"><div class="wrap">
<div class="sec-hd"><div><span class="kicker">01 — Yadom Premium</span><h2 class="h-en">YADOM</h2><p class="lead">香りを嗅覚へまっすぐ届ける、手のひらの道具。鼻に近づけて3秒、ゆっくり吸い込む。</p></div><a class="more" href="{BASE}products/yadom/">All Yadom</a></div>
{grid("yadom")}
</div></section>

<section class="sec" id="perfume"><div class="wrap">
<div class="sec-hd"><div><span class="kicker">02 — Perfume</span><h2 class="h-en">PERFUME</h2><p class="lead">香りで空間や雰囲気を変える道具。衣服、寝具、部屋の空気に。</p></div><a class="more" href="{BASE}products/perfume/">All Perfume</a></div>
{grid("perfume")}
</div></section>

{scent_explorer()}

<section class="sec soft" id="space"><div class="wrap split">
{diagram("space")}
<div><span class="kicker">03 — Scent for Space</span><h2 class="h-ja">香りで、<br>場をつくる。</h2><p class="lead" style="margin-top:18px">店舗・サロン・イベント・展示のために、その場所に合わせた香りを設計します。縛華外伝、SONIC BOOM、MAVERICK、WATERMELON。</p><div class="hero-cta"><a class="btn" href="{BASE}space/">空間演出の事例</a><a class="btn ghost" href="{BASE}space/popup/">ポップアップ</a></div></div>
</div></section>

<section class="night" id="sound"><div class="glow"></div><div class="wrap" style="position:relative">
<div class="sec-hd"><div><span class="kicker">04 — Sound</span><h2 class="h-en">SOUND</h2><p class="lead">香りと同じ世界を、音で。DJ Mixと、自然の音を楽器にする saww のアプリ群。</p></div><a class="more" href="{BASE}space/sound/">Sound</a></div>
<div class="mix">{mix_cards}</div>
<div class="fam">{fam}</div>
</div></section>

<section class="sec" id="research"><div class="wrap split rev">
{photo("menthol")}
<div><span class="kicker">05 — Research</span><h2 class="h-ja">植物から、<br>分子まで。</h2><p class="lead" style="margin-top:18px">メンソールと冷感受容体 TRPM8、伊予柑の原料づくり、からだの観察。論文を読み、試作して、商品にします。</p><div class="hero-cta"><a class="btn ghost" href="{BASE}research/">Research</a></div></div>
</div></section>

<section class="sec soft" id="activities"><div class="wrap">
<div class="sec-hd"><div><span class="kicker">06 — Activities</span><h2 class="h-en">ACTIVITIES</h2></div><a class="more" href="{BASE}activities/">All Activities</a></div>
<div class="acts">{acts_cards}</div>
</div></section>

<section class="sec" id="business"><div class="wrap">
<div class="sec-hd"><div><span class="kicker">07 — Business</span><h2 class="h-ja">卸売・OEM・共同制作</h2></div><a class="more" href="{BASE}business/">Business</a></div>
<div class="grid g3">
<a class="card text" href="{BASE}business/wholesale/"><div class="body"><span class="no">01</span><span class="nm">WHOLESALE</span><span class="th">店舗・サロン・ギャラリーでsawを取り扱う。</span></div></a>
<a class="card text" href="{BASE}business/oem/"><div class="body"><span class="no">02</span><span class="nm">OEM</span><span class="th">植物と精油から、オリジナルの香りの商品を30個から。</span></div></a>
<a class="card text" href="{BASE}business/collaboration/"><div class="body"><span class="no">03</span><span class="nm">COLLABORATION</span><span class="th">アーティスト・ブランド・地域と、香りをつくる。</span></div></a>
</div></div></section>

<section class="sec paper" id="follow"><div class="wrap split top">
<div><span class="kicker">08 — Follow / Contact</span><h2 class="h-ja">新作と出店は、<br>Instagramで。</h2><p class="lead" style="margin-top:18px">ご相談・ご注文はメールまたはフォームから。</p><div class="hero-cta"><a class="btn" href="{BASE}contact/">お問い合わせ</a></div></div>
<div class="sns">{sns}</div>
</div><div class="wrap instagram-posts" id="instagram">
<h3>Instagramの投稿</h3>
<div class="instagram-grid">{instagram_posts()}</div>
</div></section>
"""
    page("", "saw | 植物は使える", S["description"], "", c, jsonld=[org, site])


def build_products():
    def compare(cat):
        items = [p for p in PRODUCTS if p["category"] == cat]
        rows = "".join(f'<tr><th scope="row"><a href="{purl(p)}">{p["sku"]} {e(p["theme"] if cat=="yadom" else p["name"])}</a></th><td>{e(p["themeJa"])}</td><td>{e(" / ".join(p["ingredients"]))}</td><td>{e(p["volume"] or "—")}</td><td class="en">{yen(p["price"])}</td></tr>' for p in items)
        return f'<div class="tbl-scroll"><table class="compare"><caption class="vh">{cat} の比較</caption><thead><tr><th scope="col">No.</th><th scope="col">用途</th><th scope="col">原料</th><th scope="col">容量</th><th scope="col">価格</th></tr></thead><tbody>{rows}</tbody></table></div>'

    il = {"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "url": CANONICAL + purl(p).replace(BASE, "", 1), "name": f"saw {plabel(p)}"} for i, p in enumerate(PRODUCTS)]}
    c = f"""{crumbs([("Home", BASE), ("Products", None)])}
<section class="sec"><div class="wrap"><span class="kicker">PRODUCTS</span><h1 class="h-en">PRODUCTS</h1><p class="lead" style="margin-top:12px">公開中の商品は Yadom Premium 6種と Perfume 4種です。価格はすべて税込。</p>
<nav class="hero-cta" aria-label="商品一覧の目次"><a class="btn ghost small" href="#yadom">ヤードム</a><a class="btn ghost small" href="#perfume">香水</a><a class="btn ghost small" href="#compare">原料・価格を比較</a></nav></div></section>
<section class="sec" id="yadom"><div class="wrap"><div class="sec-hd"><h2 class="h-en" style="font-size:44px">YADOM PREMIUM</h2><a class="more" href="{BASE}products/yadom/">Yadom</a></div>{grid("yadom")}</div></section>
<section class="sec" id="perfume"><div class="wrap"><div class="sec-hd"><h2 class="h-en" style="font-size:44px">PERFUME</h2><a class="more" href="{BASE}products/perfume/">Perfume</a></div>{grid("perfume")}</div></section>
<section class="sec" id="compare"><div class="wrap"><h2 class="h2">原料・価格をくらべる</h2>{compare("yadom")}<div style="height:28px"></div>{compare("perfume")}</div></section>
"""
    page("products/", "Products", "saw の公開商品一覧。Yadom Premium 13〜18（各¥1,200）と Perfume 01〜04。", "products/", c, jsonld=[il])

    for cat, title, lead, desc in (
        ("yadom", "YADOM PREMIUM", "ヤードムは、香りを嗅覚へ効率よく届けるための道具です。鼻に近づけて3秒、ゆっくり吸い込む。持ち歩いて、場所を選ばず香りを切り替えられます。", "saw Yadom Premium 13〜18。香りを嗅覚へ効率よく届ける、手のひらサイズの吸入アロマ。各¥1,200（税込）。"),
        ("perfume", "PERFUME", "香水は、香りで空間や雰囲気を変えるための道具です。衣服や寝具、部屋の空気に。植物由来の原料だけでつくっています。", "saw Perfume 01〜04。植物由来の原料でつくる、空間と雰囲気を変える香り。")):
        usage = "".join(f"<li>{e(u)}</li>" for u in P["usage"][cat])
        extra = ""
        if cat == "yadom":
            extra = f'<section class="sec"><div class="wrap split"><div><span class="kicker">ORIGIN</span><h2 class="h2">伊予柑 Yadom から始まった。</h2><p class="lead">愛媛で農薬を使わずに育てられた伊予柑の果皮から生まれた、最初のYadom。</p><a class="more" href="{BASE}activities/#iyokan">Story</a></div><div><span class="kicker">HOW TO USE</span><ol class="steps">{usage}</ol></div></div></section>'
        else:
            extra = f'<section class="sec"><div class="wrap"><span class="kicker">HOW TO USE</span><ol class="steps">{usage}</ol></div></section>'
        c = f"""{crumbs([("Home", BASE), ("Products", BASE + "products/"), (title.title(), None)])}
<section class="sec"><div class="wrap"><span class="kicker">PRODUCTS / {title}</span><h1 class="h-en">{title}</h1><p class="lead" style="margin-top:12px">{e(lead)}</p></div></section>
<section class="sec"><div class="wrap">{grid(cat)}</div></section>
{extra}"""
        page(f"products/{cat}/", title.title(), desc, "products/", c)

    for p in PRODUCTS:
        build_product(p)


def build_product(p):
    cat = p["category"]
    label = plabel(p)
    ing = "".join(f"<li>{e(x)}</li>" for x in p["ingredients"])
    notes = ""
    if p.get("notes"):
        n = p["notes"]
        notes = (f'<h2>NOTES</h2><div class="pyramid" role="list" aria-label="香りの構造">'
                 f'<div class="tier" role="listitem"><b>TOP</b><span>{e(" / ".join(n["top"]))}</span></div>'
                 f'<div class="tier" role="listitem"><b>MIDDLE</b><span>{e(" / ".join(n["middle"]))}</span></div>'
                 f'<div class="tier" role="listitem"><b>BASE</b><span>{e(" / ".join(n["base"]))}</span></div></div>')
    usage = "".join(f"<li>{e(u)}</li>" for u in P["usage"][cat])
    caut = "".join(f"<li>{e(u)}</li>" for u in P["cautions"][cat])
    vol = f'<dt>容量</dt><dd>{e(p["volume"])}</dd>' if p.get("volume") else ""
    amazon = f'<a class="btn ghost" href="{e(p["purchaseUrl"])}" rel="noopener">Amazonで購入</a>' if p.get("purchaseUrl") else ""
    heading = p["theme"] if cat == "yadom" else p["name"]
    series = "YADOM PREMIUM" if cat == "yadom" else "PERFUME"
    others = [q for q in PRODUCTS if q["category"] == cat and q is not p]
    mixes = [m for m in S["mixes"] if pid(p) in m["pairs"]]
    related = [(f'{BASE}?scent={pid(p)}#explore', "香りを見比べる", "この香りから、ほかの商品へ切り替える。")]
    related += [(f'{BASE}space/sound/#{m["id"]}', f'{m["no"]} {m["title"]}', "この香りに合わせた DJ Mix。") for m in mixes]
    related.append((f"{BASE}research/", "植物と香りの研究", "メンソール、伊予柑、からだの観察。"))
    cr = [("Home", BASE), ("Products", BASE + "products/"), (series.title(), f"{BASE}products/{cat}/"), (f"{p['sku']} {heading}", None)]
    c = f"""{crumbs(cr)}
<div class="wrap"><article class="pd">
<div class="vis">{visual(p, True)}</div>
<div>
<span class="kicker">{series} {p["sku"]}</span>
<h1>{e(heading)}</h1>
<p style="margin:6px 0 0">{e(p["themeJa"])}{(" · " + e(p["volume"])) if p.get("volume") else ""}</p>
<p class="price">{yen(p["price"])} <span class="note">税込</span></p>
<p class="note">送料 {yen(S["sales"]["shippingFee"])}。{e(S["sales"]["leadTime"])}</p>
<div class="buy"><span class="qty" data-qty><button type="button" value="-" aria-label="1つ減らす">−</button><output aria-live="polite">1</output><button type="button" value="+" aria-label="1つ増やす">+</button></span><button class="btn" type="button" data-add="{pid(p)}">カートに入れる</button>{amazon}</div>
<p class="note"><a href="{e(S["sales"]["mercariUrl"])}" rel="noopener">メルカリShopsで匿名配送で購入</a>（価格は公式サイトより高めです）</p>
<p>{e(p["description"])}</p>
<dl class="dl"><dt>商品番号</dt><dd>{series} {p["sku"]}</dd><dt>テーマ</dt><dd>{e(p["theme"])}{(" / " + e(p["color"])) if p.get("color") else ""}</dd>{vol}<dt>使用シーン</dt><dd>{e(p["scene"])}</dd></dl>
{notes}
<h2>INGREDIENTS</h2><ul class="chips">{ing}</ul>
<h2>HOW TO USE</h2><ol class="steps">{usage}</ol>
<h2>CAUTION</h2><ul class="note" style="padding-left:1.2em;margin:0">{caut}</ul>
</div>
</article></div>
{next_pages(related)}
<section class="sec"><div class="wrap"><div class="sec-hd"><h2 class="h2">ほかの{series.title()}</h2><a class="more" href="{BASE}products/{cat}/">All</a></div>
<div class="grid g-prod {"y" if cat=="yadom" else "p"}">{"".join(card(q) for q in others)}</div></div></section>
"""
    desc = f"saw {label}（{p['themeJa']}）{yen(p['price'])}（税込）。{p['description']}"
    og = product_image_url(p, SITE_URL)
    page(purl(p).replace(BASE, "", 1), f"{label}", desc, "products/", c, og_type="product", jsonld=[product_ld(p), crumbs_ld(cr)], og_image=og)


def act_item(a):
    links = "".join(f'<a href="{e(l["url"])}" rel="noopener">{e(l["label"])}</a>' for l in a["links"])
    return f'<li id="{a["id"]}" class="act-row"><div><div class="item-hd"><h3>{e(a["title"])}</h3><span class="tag">{e(a["kind"])}</span></div><p style="margin:6px 0 0">{e(a["text"])}</p>{f"<div class=links>{links}</div>" if links else ""}</div>{ig_embed(a)}</li>'


def build_space():
    scent = [a for a in S["activities"] if a["area"] == "scent"]
    pr = "".join(f'<tr><th scope="row">{e(x["label"])}</th><td>{e(x["price"])}</td></tr>' for x in S["spacePricing"])
    c = f"""{crumbs([("Home", BASE), ("Space", None)])}
<section class="sec"><div class="wrap"><span class="kicker">SPACE / SCENT</span><h1 class="h-en">SCENT FOR SPACE</h1><p class="lead" style="margin-top:12px">店舗・サロン・イベント・展示のために、その場所に合わせた香りを設計します。</p>
<div class="hero-cta"><a class="btn ghost small" href="#cases">Cases</a><a class="btn ghost small" href="{BASE}space/sound/">Sound</a><a class="btn ghost small" href="{BASE}space/popup/">Pop-up</a></div></div></section>
<section class="sec" id="cases"><div class="wrap"><h2 class="h2">SCENT IN SPACE</h2><ul class="list">{"".join(act_item(a) for a in scent)}</ul></div></section>
<section class="sec" id="pricing"><div class="wrap split"><div><h2 class="h2">料金の目安</h2><p class="note">税込・交通費別。内容と規模によって変わります。</p></div><table class="price-tbl"><tbody>{pr}</tbody></table></div>
<div class="wrap" style="margin-top:24px"><a class="btn" href="{BASE}contact/?type=space">空間の香りを相談する</a></div></section>
"""
    c += next_pages([
        (f"{BASE}space/popup/", "ポップアップ", "DJ や香りの演出を組み合わせた出店。"),
        (f"{BASE}space/sound/", "音と香り", "香りと組み合わせて聴く DJ Mix。"),
        (f"{BASE}activities/", "活動実績", "出店や共同制作をたどる。"),
    ])
    page("space/", "Scent for Space", "saw の香りによる空間演出。縛華外伝、MAVERICK、SONIC BOOM、WATERMELON などの実績と料金の目安。", "space/", c)

    mixes = ""
    for m in S["mixes"]:
        pairs = [p for p in PRODUCTS if pid(p) in m["pairs"]]
        pl = "".join(f'<a href="{purl(p)}">Pairs with: {e(plabel(p))}</a>' for p in pairs)
        mixes += f"""<li id="{m["id"]}">
<span class="kicker">{e(m["type"])} {e(m["no"])}</span><h2 class="h2">{e(m["title"])}</h2><p>{e(m["text"])}</p>
<div class="links"><a href="{e(m["soundcloud"])}" rel="noopener">SoundCloudで聴く</a>{pl}<a href="{e(m["credit"]["url"])}" rel="noopener">元の写真クレジット · {e(m["credit"]["label"])}</a></div></li>"""
    c = f"""{crumbs([("Home", BASE), ("Space", BASE + "space/"), ("Sound", None)])}
<section class="sec"><div class="wrap"><span class="kicker">SPACE / SOUND</span><h1 class="h-en">SOUND</h1><p class="lead" style="margin-top:12px">香りと同じ世界を、音で。DJ・電子音楽・フィールドレコーディング。</p></div></section>
<section class="sec"><div class="wrap"><ul class="list">{mixes}</ul></div></section>
<section class="sec editorial"><div class="wrap">
<div><span class="kicker">NATURE AS AN INSTRUMENT</span><h2 class="h2">saww audio ecosystem</h2><p>世界中で録られた生き物と自然環境の実録音を、楽器のように組み合わせて鳴らすアプリ。上のMixはその試作から生まれました。</p>
<div class="links"><a href="https://sawwaudio.github.io/" rel="noopener">公式サイト</a><a href="https://www.instagram.com/saww_audio_ecosystem/" rel="noopener">Instagram @saww_audio_ecosystem</a></div></div></div></section>
"""
    c += next_pages([
        (f"{BASE}#explore", "香りを選ぶ", "ヤードムと香水を、使う場面から見比べる。"),
        (f"{BASE}space/popup/", "ポップアップ", "音と香りを組み合わせた出店。"),
    ])
    page("space/sound/", "Sound", "saw の音楽・Sound活動。DJ Mix #0101 From Furniture to Ambient、#0401 畏 Osore、saww audio ecosystem。", "space/", c)

    c = f"""{crumbs([("Home", BASE), ("Space", BASE + "space/"), ("Pop-up", None)])}
<section class="sec"><div class="wrap"><span class="kicker">SPACE / POP-UP</span><h1 class="h-en">POP-UP</h1><p class="lead" style="margin-top:12px">sawのポップアップは、商品を並べるだけではありません。音と香りで、その場をつくります。</p></div></section>
<section class="sec"><div class="wrap"><ul class="list">
<li><div class="item-hd"><h3>01 POP-UP + DJ</h3></div><p style="margin:6px 0 0">商品の販売とDJを組み合わせた出店。</p><div class="links"><a href="{BASE}space/sound/">Mixを聴く</a></div></li>
<li><div class="item-hd"><h3>02 POP-UP + SCENT</h3></div><p style="margin:6px 0 0">会場に合わせた香りの演出を組み合わせた出店。</p><div class="links"><a href="{BASE}space/">空間の香りを見る</a></div></li>
</ul><div class="hero-cta"><a class="btn" href="{BASE}contact/?type=event">出店・イベントを相談する</a><a class="btn ghost" href="{BASE}activities/">出店・活動実績</a></div></div></section>
"""
    page("space/popup/", "Pop-up", "saw のポップアップ出店。POP-UP + DJ、POP-UP + SCENT。", "space/", c)


def build_research():
    refs = "".join(f'<li>{(f"<a href={chr(34)}{e(u)}{chr(34)} rel=noopener>{e(t)}</a>") if u else e(t)}</li>' for t, u in S["menthol"]["refs"])
    c = f"""{crumbs([("Home", BASE), ("Research", None)])}
<section class="sec"><div class="wrap"><span class="kicker">RESEARCH</span><h1 class="h-en">RESEARCH</h1><p class="lead" style="margin-top:12px">植物の研究を、商品の設計へ。論文を読み、試作し、確かめながらつくります。</p></div></section>
<section class="sec editorial" id="menthol"><div class="wrap split top">
<div style="display:grid;gap:14px">{photo("mentha")}{photo("menthol")}</div>
<div class="prose"><span class="kicker">01 — MENTHOL</span><h2 class="h2">植物から、分子へ。</h2>
<p>メンソールはハッカ属（Mentha）の植物に由来します。和種ハッカ（Mentha arvensis）は代表的な天然の原料です。</p>
<p>メンソールは冷感受容体TRPM8に作用し、実際に体温を下げるのではなく「冷たい」という感覚をつくります。鼻の通りを楽に感じさせるという報告もありますが、sawは鼻づまりの治療をうたいません。運動時の冷感や主観的なきつさについての研究もありますが、回復やパフォーマンスの向上はうたいません。</p>
<p>SONIC BOOM（ダンスフロア）と NON PLEX（トレーニング用のYadom）は、この知見をもとにした実験的な取り組みです。</p></div></div>
<div class="wrap" style="margin-top:28px"><h3 class="h2" style="font-size:18px">参考文献</h3><ul class="note">{refs}</ul></div></section>
<section class="sec" id="origin"><div class="wrap">
<div><span class="kicker">02 — PLANT / LOCAL</span><h2 class="h2">原料の背景から、商品をつくる。</h2><p>愛媛の伊予柑農家が農薬を使わずに育てた伊予柑の果皮から精油をとり、Yadomにしました。</p><a class="more" href="{BASE}activities/#iyokan">Story</a></div></div></section>
<section class="sec"><div class="wrap split"><div><span class="kicker">03 — BODY RESEARCH</span><h2 class="h2">{e(S["body"]["title"])}</h2><p>{e(S["body"]["text"])}</p><a class="more" href="{BASE}research/body/">Body Research</a></div>
<div><span class="kicker">04 — ACADEMIC</span><h2 class="h2">分子生物学の研究</h2><p>{e(S["profile"]["research"])}</p><a class="more" href="{BASE}about/#profile">Profile</a></div></div></section>
"""
    c += next_pages([
        (f"{BASE}products/yadom/", "ヤードム", "持ち歩ける香りの6種。"),
        (f"{BASE}activities/#iyokan", "伊予柑 Yadom", "原料づくりから始まった活動を読む。"),
        (f"{BASE}space/", "空間の香り", "香りを使った空間演出の事例へ。"),
    ])
    page("research/", "Research", "saw の植物研究と商品開発。メンソール（TRPM8）、伊予柑 Yadom、Body Research。効能はうたいません。", "research/", c)

    b = S["body"]
    rows = "".join(f'<tr><th scope="row">{e(t)}</th><td>{e(v)}</td></tr>' for t, v in b["sessions"])
    c = f"""{crumbs([("Home", BASE), ("Research", BASE + "research/"), ("Body Research", None)])}
<section class="sec"><div class="wrap split"><div><span class="kicker">BODY RESEARCH</span><h1 class="h-en">{e(b["title"])}</h1><p class="lead" style="margin-top:12px">{e(b["text"])}</p></div>
<div><table class="price-tbl"><tbody>{rows}</tbody></table><p class="note" style="margin-top:12px">{e(b["note"])}</p><a class="btn" href="{BASE}contact/?type=general">予約・相談する</a></div></div></section>
"""
    page("research/body/", "Body Research", "柔 SOFTNESS — saw の指圧。30分 ¥4,000 / 60分 ¥7,000。", "research/", c)


def build_activities():
    groups = [("scent", "香りによる空間演出"), ("product", "共同制作・商品開発"), ("web", "Web / E-Commerce")]
    secs = "".join(f'<section class="sec"><div class="wrap"><h2 class="h2">{e(t)}</h2><ul class="list">{"".join(act_item(a) for a in S["activities"] if a["area"]==k)}</ul></div></section>' for k, t in groups)
    mixes = "".join(f'<li><div class="item-hd"><h3>{e(m["no"])} {e(m["title"])}</h3><span class="tag">{e(m["type"])}</span></div><div class="links"><a href="{e(m["soundcloud"])}" rel="noopener">SoundCloud</a><a href="{BASE}space/sound/#{m["id"]}">詳しく</a></div></li>' for m in S["mixes"])
    st = "".join(f'<li><div class="item-hd"><h3>{e(s["name"])}</h3>{f"<span class=tag>{e(s[chr(97)+chr(114)+chr(101)+chr(97)])}</span>" if s["area"] else ""}</div><p style="margin:6px 0 0">{e(s["text"])}</p><div class="links"><a href="{e(s["url"])}" rel="noopener">Instagram</a>{f"<a href={chr(34)}{e(s[chr(101)+chr(120)+chr(116)+chr(114)+chr(97)][chr(117)+chr(114)+chr(108)])}{chr(34)} rel=noopener>{e(s[chr(101)+chr(120)+chr(116)+chr(114)+chr(97)][chr(108)+chr(97)+chr(98)+chr(101)+chr(108)])}</a>" if s.get("extra") else ""}</div></li>' for s in S["stockists"])
    c = f"""{crumbs([("Home", BASE), ("Activities", None)])}
<section class="sec"><div class="wrap"><span class="kicker">ACTIVITIES</span><h1 class="h-en">ACTIVITIES</h1><p class="lead" style="margin-top:12px">出店、イベント、香りの演出、音楽、共同制作。これまでの活動です。</p></div></section>
{secs}
<section class="sec"><div class="wrap"><h2 class="h2">DJ・音楽</h2><ul class="list">{mixes}</ul></div></section>
<section class="sec" id="stockists"><div class="wrap"><h2 class="h2">取扱店 STOCKISTS</h2><ul class="list">{st}</ul><div class="hero-cta"><a class="btn ghost" href="{BASE}business/wholesale/">取り扱いについて</a></div></div></section>
"""
    page("activities/", "Activities", "saw の出店・活動実績。縛華外伝、MAVERICK、SONIC BOOM、WATERMELON、YASKA、伊予柑 Yadom、取扱店。", "activities/", c)


def build_about():
    pr = S["profile"]
    hist = "".join(f"<dt>{e(y)}</dt><dd>{e(t)}</dd>" for y, t in pr["history"])
    person = {"@context": "https://schema.org", "@type": "Person", "name": pr["name"], "alternateName": pr["nameEn"], "jobTitle": pr["role"],
              "worksFor": {"@type": "Organization", "name": "saw"}, "sameAs": ["https://www.instagram.com/souta_shinozaki/"]}
    c = f"""{crumbs([("Home", BASE), ("About", None)])}
<section class="sec"><div class="wrap"><span class="kicker">ABOUT</span><h1 class="h-en">{e(S["tagline"])}</h1><p class="lead" style="margin-top:16px">植物を知ることは、その植物が育った土地と人を知ること。sawはその背景ごと、商品にして届けます。</p></div></section>
<section class="sec"><div class="wrap split"><div><span class="kicker">WHY</span><h2 class="h2">原料の出どころが見える商品を。</h2></div>
<div class="prose"><p>愛媛の伊予柑からYadomをつくったとき、どこで、どう育った植物なのかが見える商品には、ちがう反応が返ってきました。原料の出どころまでたどれる商品は、まだ多くありません。sawはそういう商品を増やしていきます。</p></div></div></section>
<section class="sec"><div class="wrap split"><div><span class="kicker">BETWEEN</span><h2 class="h2">科学と芸術とビジネスのあいだ。</h2></div>
<div class="prose"><p>植物の研究を商品の設計へ、香りを音楽へ、生産者との関係を新しい仕事のかたちへ。sawは領域のあいだで仕事をします。</p></div></div></section>
<section class="sec" id="profile"><div class="wrap split"><div><span class="kicker">PROFILE</span><h2 class="h2">{e(pr["name"])} <span class="en" style="font-size:20px;color:var(--sub)">{e(pr["nameEn"])}</span></h2><p>{e(pr["role"])}。{e(pr["born"])}{e(pr["summary"])}</p><p class="note">{e(pr["research"])}</p>
<div class="links"><a href="https://www.instagram.com/souta_shinozaki/" rel="noopener">Instagram @souta_shinozaki</a><a href="{e(pr["awardUrl"])}" rel="noopener">修士論文特別奨励賞（東京大学）</a></div></div>
<dl class="dl">{hist}</dl></div></section>
"""
    page("about/", "About", "saw について。植物は使える。代表 篠﨑颯太のプロフィールと経歴。", "about/", c, jsonld=[person])


def build_business():
    c = f"""{crumbs([("Home", BASE), ("Business", None)])}
<section class="sec"><div class="wrap"><span class="kicker">BUSINESS</span><h1 class="h-en">BUSINESS</h1><p class="lead" style="margin-top:12px">卸売、OEM、共同制作、Web制作。sawと一緒に仕事をする方法です。</p>
<div class="grid g2" style="margin-top:28px">
<a class="card" href="{BASE}business/wholesale/"><div class="body"><span class="nm">WHOLESALE</span><span class="th">店舗・サロン・ギャラリーでsawを取り扱う</span></div></a>
<a class="card" href="{BASE}business/oem/"><div class="body"><span class="nm">OEM</span><span class="th">オリジナルの香りの商品をつくる</span></div></a>
<a class="card" href="{BASE}business/collaboration/"><div class="body"><span class="nm">COLLABORATION</span><span class="th">アーティスト・ブランド・地域との共同制作</span></div></a>
<a class="card" href="{BASE}business/web/"><div class="body"><span class="nm">WEB / E-COMMERCE</span><span class="th">商品をWebで売れるところまで</span></div></a>
<a class="card" href="{BASE}space/"><div class="body"><span class="nm">SCENT FOR SPACE</span><span class="th">空間・イベントの香り</span></div></a>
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
<section class="sec"><div class="wrap"><h2 class="h2">これまでの制作</h2><ul class="list">{"".join(act_item(a) for a in prod)}</ul><div class="hero-cta"><a class="btn" href="{BASE}contact/?type=product">OEMを相談する</a></div></div></section>
"""
    page("business/oem/", "OEM", "saw のOEM。最小ロット30個、個別見積もり。伊予柑 Yadom、Oh!yadom、NON PLEX。", "business/", c)

    collab = [a for a in S["activities"] if a["id"] in ("bakuka", "ohyadom", "iyokan", "watermelon", "take")]
    c = f"""{crumbs([("Home", BASE), ("Business", BASE + "business/"), ("Collaboration", None)])}
<section class="sec"><div class="wrap"><span class="kicker">BUSINESS / COLLABORATION</span><h1 class="h-en">COLLABORATION</h1><p class="lead" style="margin-top:12px">アーティストやブランドの世界観から香りと商品をつくる。地域で育った植物から商品をつくる。</p></div></section>
<section class="sec"><div class="wrap"><ul class="list">{"".join(act_item(a) for a in collab)}</ul><div class="hero-cta"><a class="btn" href="{BASE}contact/?type=artist / brand">共同制作を相談する</a></div></div></section>
"""
    page("business/collaboration/", "Collaboration", "saw の共同制作。アーティスト・ブランド・地域との香りと商品づくり。", "business/", c)

    c = f"""{crumbs([("Home", BASE), ("Business", BASE + "business/"), ("Web / E-Commerce", None)])}
<section class="sec"><div class="wrap"><span class="kicker">BUSINESS / WEB</span><h1 class="h-en">WEB / E-COMMERCE</h1><p class="lead" style="margin-top:12px">商品やサービスを、Webで売れるところまでつくります。</p></div></section>
<section class="sec"><div class="wrap"><table class="price-tbl"><tbody>
<tr><th scope="row">Web Site（構成・デザイン・スマホ対応・問い合わせ導線・基本SEO・公開）</th><td>¥100,000〜</td></tr>
<tr><th scope="row">E-Commerce（商品ページ・カート・決済・配送・法務ページ・購入導線の確認）</th><td>¥150,000〜</td></tr>
<tr><th scope="row">Custom（複雑なEC・会員・DB・API連携・特殊なUI）</th><td>個別見積もり</td></tr>
<tr><th scope="row">Maintenance（文言・画像・価格・リンク・フォームの保守）</th><td>¥5,000〜／月</td></tr>
<tr><th scope="row">Grow（新商品・改善・LP・SEO・キャンペーン）</th><td>¥30,000〜／月</td></tr>
</tbody></table>
<p class="note" style="margin-top:12px">Early partner（sawまたは篠﨑颯太とInstagramで相互フォロー）：Web Site ¥90,000〜、E-Commerce ¥130,000〜（定数に達し次第終了）。外部サービスの費用は、お客様のアカウントで実費をご負担ください。</p>
<ul class="list" style="margin-top:20px">{act_item([a for a in S["activities"] if a["id"]=="turning-point"][0])}</ul>
<div class="hero-cta"><a class="btn" href="{BASE}contact/?type=web">Web制作を相談する</a></div></div></section>
"""
    page("business/web/", "Web / E-Commerce", "saw のWeb・ECサイト制作。Web Site ¥100,000〜、E-Commerce ¥150,000〜。", "business/", c)


CONTACT_TYPES = ["SPACE", "PRODUCT / OEM", "EVENT", "WHOLESALE", "WEB", "E-COMMERCE", "CUSTOM", "ARTIST / BRAND", "PLANT / LOCAL", "GENERAL"]


def build_contact():
    opts = "".join(f"<option>{e(t)}</option>" for t in CONTACT_TYPES)
    sns = "".join(f'<a href="{e(s["url"])}" rel="noopener"><span><b>{e(s["label"])}</b><br><span>{e(s["handle"])}</span></span><span aria-hidden="true">→</span></a>' for s in S["social"])
    c = f"""{crumbs([("Home", BASE), ("Contact", None)])}
<section class="sec"><div class="wrap split" style="align-items:start">
<div><span class="kicker">CONTACT</span><h1 class="h-en">CONTACT</h1><p class="lead" style="margin-top:12px">ご注文・空間の香り・出店・卸売・OEM・共同制作のご相談はこちらから。</p>
<dl class="dl" style="margin-top:20px"><dt>メール</dt><dd><a href="mailto:{e(S["contact"]["email"])}">{e(S["contact"]["email"])}</a></dd></dl>
<div class="sns" style="margin-top:20px">{sns}</div></div>
<form class="form" data-contact>
<label>お名前<input name="name" autocomplete="name" required></label>
<label>メールアドレス<input name="email" type="email" autocomplete="email" required></label>
<label>ご依頼種別<select name="type">{opts}</select></label>
<fieldset style="border:0;padding:0;margin:0"><legend class="note">EARLY PARTNER</legend><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="early" value="希望しない" checked style="width:auto;min-height:0">希望しない</label><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="early" value="希望する" style="width:auto;min-height:0">希望する</label></fieldset>
<label>内容<textarea name="message" required></textarea></label>
<button class="btn" type="submit">メールアプリで送信する</button>
<p class="note">送信ボタンを押すと、入力内容を入れたメールがお使いのメールアプリで開きます。このサイトには入力内容を保存しません。</p>
</form></div></section>
"""
    page("contact/", "Contact", "saw へのお問い合わせ。ご注文、空間の香り、出店、卸売、OEM、共同制作。", "contact/", c)


def build_cart():
    s = S["sales"]
    pay = "".join(f"<option>{e(x)}</option>" for x in s["payment"])
    c = f"""{crumbs([("Home", BASE), ("Cart", None)])}
<section class="sec"><div class="wrap"><span class="kicker">CART</span><h1 class="h-en">CART</h1>
<div data-cart style="margin-top:20px"><noscript>カートの表示にはJavaScriptが必要です。ご注文はメール（{e(S["contact"]["email"])}）でも承ります。</noscript></div>
<form class="form" data-order hidden style="margin-top:28px">
<h2 class="h2">お届け先</h2>
<label>お名前<input name="name" autocomplete="name" required></label>
<label>メールアドレス<input name="email" type="email" autocomplete="email" required></label>
<label>郵便番号<input name="zip" autocomplete="postal-code" inputmode="numeric" required></label>
<label>住所<input name="address" autocomplete="street-address" required></label>
<label>電話番号<input name="tel" type="tel" autocomplete="tel"></label>
<label>お支払い方法の希望<select name="pay">{pay}</select></label>
<label>備考<textarea name="memo"></textarea></label>
<button class="btn" type="submit">注文メールを作成する</button>
<p class="note">ボタンを押すと、注文内容と合計金額を入れたメールがお使いのメールアプリで開きます。送信後、sawからお支払い方法をご案内します。{e(s["transferFee"])}。{e(s["leadTime"])}</p>
<p class="note">{e(s["mercariNote"])} <a href="{e(s["mercariUrl"])}" rel="noopener">メルカリShops</a></p>
</form></div></section>
"""
    page("cart/", "Cart", "saw のカート。", "", c, noindex=True)


def build_legal():
    s, ct = S["sales"], S["contact"]
    mail = f'<a href="mailto:{e(ct["email"])}">{e(ct["email"])}</a>'
    bodies = {
        "shopping-guide": f"""<h2 class="h2">ご注文</h2><p>商品をカートに入れて、注文メールを作成してください。複数の商品をまとめて注文できます。</p>
<h2 class="h2">お支払い</h2><p>{e("・".join(s["payment"]))}。{e(s["transferFee"])}。銀行振込は入金確認後の発送です。</p>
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
<h2 class="h2">2. 購入</h2><p>注文手続きの完了をもって売買契約が成立します。</p>
<h2 class="h2">3. 支払い</h2><p>{e("・".join(s["payment"]))}。{e(s["transferFee"])}。</p>
<h2 class="h2">4. 発送</h2><p>{e(s["leadTime"])}</p>
<h2 class="h2">5. 禁止事項</h2><p>サイトの運営を妨げる行為、他者の権利を侵害する行為を禁止します。</p>
<h2 class="h2">6. 知的財産</h2><p>写真・文章・ロゴ・デザインはsawまたは正当な権利者に帰属します。無断での複製・転用はできません。</p>
<h2 class="h2">7. サービスの変更・停止</h2><p>sawは予告なくサービスを変更・停止することがあります。</p>
<h2 class="h2">8. 免責</h2><p>法令で認められる範囲を超えて、サイトに関する損害の責任を負いません。</p>
<h2 class="h2">9. 規約の変更</h2><p>必要に応じて本規約を変更することがあります。</p>
<h2 class="h2">10. お問い合わせ</h2><p>{mail}</p>""",
        "tokushoho": f"""<dl class="dl"><dt>販売事業者名</dt><dd>{e(ct["seller"])}</dd><dt>運営責任者</dt><dd>{e(ct["manager"])}</dd><dt>所在地</dt><dd>{e(ct["address"])}</dd><dt>電話番号</dt><dd>{e(ct["phone"])}</dd><dt>メールアドレス</dt><dd>{mail}</dd>
<dt>販売価格</dt><dd>各商品ページに表示（税込）</dd><dt>商品代金以外の必要料金</dt><dd>送料{s["shippingFee"]}円。{e(s["transferFee"])}。</dd><dt>支払方法</dt><dd>{e("・".join(s["payment"]))}</dd><dt>引き渡し時期</dt><dd>{e(s["leadTime"])}</dd><dt>返品・交換</dt><dd><a href="{BASE}legal/returns/">Returns</a> をご覧ください。</dd></dl>""",
    }
    for k, t in LEGAL_TITLES.items():
        c = f"""{crumbs([("Home", BASE), (t, None)])}
<section class="sec"><div class="wrap" style="max-width:820px"><span class="kicker">LEGAL</span><h1 class="h2" style="font-size:clamp(26px,4vw,36px)">{e(t)}</h1><div class="prose" style="margin-top:20px">{bodies[k]}</div></div></section>
"""
        page(f"legal/{k}/", t, f"saw {t}", "", c)


# ───────── 旧URL → 新URL ─────────
OLD_YADOM_SLUGS = ["peppermint-rosemary", "lavender-ylang", "lemon-lemongrass", "eucalyptus-may-chang", "geranium", "plumeria",
                   "cinnamon-clove-pepper", "pine-juniper", "fig-peony", "frankincense-patchouli", "grapefruit-ho-wood", "iyokan"]


def redirects():
    m = {"shop/": "products/", "shop/yadom/": "products/yadom/", "shop/perfume/": "products/perfume/",
         "sound/": "space/sound/", "body-research/": "research/body/", "research/menthol/": "research/#menthol",
         "cooperation/": "business/", "cooperation/space/": "space/", "cooperation/product/": "business/oem/",
         "cooperation/event/": "space/popup/", "cooperation/wholesale/": "business/wholesale/", "cooperation/web/": "business/web/",
         "cooperation/turning-point/": "activities/#turning-point", "stockists/": "activities/#stockists",
         "yadom/origin/": "activities/#iyokan", "about/shinozakisouta/": "about/#profile", "order-status/": "contact/"}
    for p in PRODUCTS:
        for lp in p.get("legacyPaths", []):
            m[lp.strip("/") + "/"] = purl(p).replace(BASE, "", 1)
    for s in OLD_YADOM_SLUGS:  # 非公開になった旧商品は一覧へ（noindex・サイトマップ除外）
        m[f"yadom/flavor/{s}/"] = "products/yadom/"
    ext = {"saww/": "https://sawwaudio.github.io/"}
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
<link rel="canonical" href="{e(to if to.startswith("http") else CANONICAL + to.replace(BASE, "", 1))}"><meta http-equiv="refresh" content="0; url={e(to)}">
<script>location.replace({json.dumps(to)}+location.search)</script></head><body><p><a href="{e(to)}">新しいページへ移動しました</a></p></body></html>
"""


def catalog_js():
    items = [{"id": pid(p), "sku": p["sku"], "label": plabel(p), "price": p["price"], "sort": p["sortOrder"], "url": purl(p),
              "color": p["colorHex"], "img": product_image_url(p)} for p in PRODUCTS]
    data = {"base": BASE, "email": S["contact"]["email"], "shippingFee": S["sales"]["shippingFee"], "checkout": S["sales"].get("checkoutEndpoint"), "products": items}
    (OUT / "assets/catalog.js").write_text("/* 自動生成（tools/build_saw.py）。編集は saw/data/products.json で。 */\nwindow.SAW_CATALOG=" + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")


def checkout_worker():
    """Stripe Checkout 用 Cloudflare Worker（未公開・未設定）。価格は商品マスターから生成し、サーバー側だけで持つ。"""
    tpl = (ROOT / "tools/saw-checkout/worker.template.js").read_text(encoding="utf-8")
    prices = {pid(p): p["price"] for p in PRODUCTS}
    names = {pid(p): plabel(p).upper() for p in PRODUCTS}
    out = tpl.replace("/*PRICES*/", json.dumps(prices, ensure_ascii=False)).replace("/*NAMES*/", json.dumps(names, ensure_ascii=False))
    (ROOT / "tools/saw-checkout/worker.js").write_text("// 自動生成（tools/build_saw.py）。編集は worker.template.js と saw/data/products.json で。\n" + out, encoding="utf-8")


def og_source():
    (OUT / "assets/og-source.html").write_text("""<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>saw</title><style>body{margin:0;width:1200px;height:630px;overflow:hidden;display:grid;place-content:center;background:#148218}img{display:block}</style></head><body><img src="logo.webp" alt="saw" width="1000" height="1000"></body></html>""", encoding="utf-8")


def sitemap():
    urls = [p for p, sm in PAGES if sm and not p.startswith("cart")]
    body = "".join(f"<url><loc>{CANONICAL}{u}</loc></url>\n" for u in urls)
    (OUT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n', encoding="utf-8")
    (OUT / "robots.txt").write_text(f"# 独自ドメインへ切り替えたときのための robots.txt（検証中は各ページが noindex）\nUser-agent: *\nAllow: /\nDisallow: /cart/\n\nSitemap: {CANONICAL}sitemap.xml\n", encoding="utf-8")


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
    clean()
    og_source(); catalog_js(); checkout_worker()
    build_home(); build_products(); build_space(); build_research(); build_activities(); build_about(); build_business(); build_contact(); build_cart(); build_legal()
    rows = redirects()
    sitemap()
    (OUT / "data/redirects.json").write_text(json.dumps([{"old": "/" + o, "new": n} for o, n in rows], ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"pages: {sum(1 for _, s in PAGES if s)}  redirects: {len(rows)}  products: {len(PRODUCTS)}")


if __name__ == "__main__":
    main()
