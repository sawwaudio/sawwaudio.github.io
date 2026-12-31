"""Run after build_family.py and build_saw.py to check the handoff preview."""
import json
import re
import unittest
from pathlib import Path
from unittest.mock import patch
from xml.etree import ElementTree

import build_saw
from asset_version import versioned

ROOT = Path(__file__).resolve().parents[1]
SAW = ROOT / "saw"
PRICES = {f"yadom-{sku}": 1200 for sku in range(13, 19)} | {
    "perfume-01": 2480, "perfume-02": 2480, "perfume-03": 3980, "perfume-04": 2480,
}
PUBLIC_URL = "https://sawwaudio.github.io/saw/"


class SawPreview(unittest.TestCase):
    def test_language_resources(self):
        menu = (ROOT / "assets/language-menu.js").read_text()
        self.assertNotIn("translate.goog", menu)
        self.assertNotIn("window.open(", menu)
        keys = {"本文へ移動", "このページは一部のみ翻訳されています。"}
        keys.update(item["focus"] for item in build_saw.S["brandSites"])
        keys.update(item["intro"] for item in build_saw.S["brandSites"] if "intro" in item)
        keys.add(build_saw.S["food"]["title"])
        keys.add("ザトウクジラの歌")
        for lang in ("en", "ko", "zh-CN", "zh-TW", "th", "vi", "id", "fr", "de", "es", "pt", "it"):
            with self.subTest(lang=lang):
                self.assertIn(f'["{lang}",', menu)
                words = json.loads((ROOT / f"assets/languages/{lang}.json").read_text())
                for key in keys:
                    self.assertTrue(words.get(key), key)
                self.assertNotEqual(words["聴覚"], "聴覚")
                self.assertTrue(all(isinstance(v, str) and v.strip() for v in words.values()))

    def test_yadom_galleries(self):
        self.check_galleries("yadom")

    def test_perfume_galleries(self):
        self.check_galleries("perfume")

    def check_galleries(self, category):
        pages = {"": build_saw.P[f"{category}CollectionImages"]}
        pages.update({p["sku"]: p["images"] for p in build_saw.PRODUCTS if p["category"] == category})
        for sku, images in pages.items():
            with self.subTest(category=category, sku=sku):
                html = (SAW / "products" / category / sku / "index.html").read_text()
                self.assertEqual(len(images), 3 if sku else 2)
                self.assertEqual(html.count('name="yadom-shot"'), len(images))
                self.assertEqual(html.count('name="yadom-shot" checked'), 1)
                self.assertIn(versioned("/saw/assets/yadom.css"), html)
                self.assertIn(versioned("/saw/assets/viewer.js"), html)
                self.assertIn(versioned("/saw/assets/viewer.css"), html)
                self.assertNotIn("拡大画像を新しいタブで開く", html)
                self.assertIn(f'property="og:image" content="{PUBLIC_URL}{build_saw.large_image(images[0])}"', html)
                for image in images:
                    self.assertIn(f'alt="{build_saw.e(image["alt"])}"', html)
                    self.assertIn(f'href="/saw/{build_saw.large_image(image)}"', html)
                    for path in [image["src"], *image.get("variants", {}).values()]:
                        self.assertTrue((SAW / path).is_file(), path)
                        self.assertIn("/saw/" + path, html)

    def test_saww_order(self):
        entries = build_saw.S["sawwSchedule"]
        expected = sorted(e["startsAt"] for e in entries)
        self.assertEqual([e["startsAt"] for e in entries], expected)
        with patch.dict(build_saw.S, sawwSchedule=entries[::-1]):
            schedule = build_saw.saww_schedule()
        self.assertEqual(re.findall(r'<time datetime="([^"]+)"', schedule), expected)
        for event in entries:
            self.assertIn(event["post"] + "embed/", schedule)

    def test_public_catalog(self):
        master = json.loads((SAW / "data/products.json").read_text())
        catalog = (SAW / "assets/catalog.js").read_text().split("window.SAW_CATALOG=", 1)[1]
        data = json.loads(catalog.strip().removesuffix(";"))
        items = {p["id"]: p for p in data["products"]}
        active = [p for p in master["products"] if p["published"]]
        self.assertEqual(len(active), len(PRICES))
        self.assertEqual(len(data["products"]), len(PRICES))
        self.assertEqual({p["category"] + "-" + p["sku"]: p["price"] for p in active}, PRICES)
        self.assertEqual({key: p["price"] for key, p in items.items()}, PRICES)
        sitemap = {item.text for item in ElementTree.parse(SAW / "sitemap.xml").findall(".//{*}loc")}
        self.assertTrue(all(url.startswith(PUBLIC_URL) for url in sitemap))
        self.assertEqual({url for url in sitemap if re.search(r"/products/[^/]+/\d+/$", url)},
                         {PUBLIC_URL + p["url"].removeprefix("/saw/") for p in items.values()})
        self.assertIn(PUBLIC_URL + "food/", sitemap)
        self.assertNotIn(PUBLIC_URL + "research/body/", sitemap)
        self.assertFalse((ROOT / "docs/saw/legacy-products.json").exists())
        for path in SAW.rglob("*.html"):
            html = path.read_text()
            if path == SAW / "about/index.html":
                self.assertEqual(html.count("CBD"), 1)
                self.assertIn('<p class="note" id="brand-note">', html)
                self.assertNotIn('/yu/#policy', html)
                html = re.sub(r'<div class="intro-text" data-nosnippet>.*?</div>', "", html, flags=re.S)
            self.assertNotRegex(html, r"(?i)\bCBD\b")

    def test_trio(self):
        data = json.loads((SAW / "assets/catalog.js").read_text().split("window.SAW_CATALOG=")[1].strip().rstrip(";"))
        self.assertEqual(data["yadomSet"], {"quantity": 3, "price": 3000})
        page = (SAW / "products/yadom/index.html").read_text()
        self.assertEqual(re.findall(r'data-trio-id="([^"]+)"', page), [f"yadom-{i}" for i in range(13,19)])
        self.assertIn("単品より¥600お得", page)
        self.assertNotIn("data-trio", (SAW / "products/perfume/index.html").read_text())

    def test_preview_cart_and_body_page(self):
        catalog = (SAW / "assets/catalog.js").read_text()
        cart = (SAW / "cart/index.html").read_text()
        body = (SAW / "research/body/index.html").read_text()
        self.assertIn('"preview": true, "checkout": null', catalog)
        self.assertIn("注文・決済はできません", cart)
        self.assertNotIn("data-order", cart)
        self.assertNotIn("予約・相談する", body)
        self.assertIn('name="robots" content="noindex,nofollow"', body)

    def test_search_discovery(self):
        urls = {item.text for path in (ROOT / "sitemap.xml", SAW / "sitemap.xml")
                for item in ElementTree.parse(path).findall(".//{*}loc")}
        for brand in build_saw.S["brandSites"]:
            self.assertIn("https://sawwaudio.github.io" + brand["path"], urls)

        def metadata(path):
            url = PUBLIC_URL + path
            html = (SAW / path / "index.html").read_text()
            data = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', html)[1])
            self.assertIn(f'rel="canonical" href="{url}"', html)
            self.assertIn(f'property="og:url" content="{url}"', html)
            self.assertEqual(data["url"], url)
            self.assertIn(url, urls)
            return data, html

        for product in build_saw.PRODUCTS:
            data, _ = metadata(build_saw.purl(product).removeprefix("/saw/"))
            self.assertEqual(data["@type"], "Product")
            self.assertEqual(data["sku"], "saw-" + build_saw.pid(product))
            self.assertEqual(data["image"], [PUBLIC_URL + build_saw.large_image(im) for im in product["images"]])

        collection, _ = metadata("research/")
        articles = collection["hasPart"]
        self.assertCountEqual([a["url"] for a in articles],
                              [PUBLIC_URL + "research/" + n["id"] + "/" for n in build_saw.S["plantNotes"]])
        for note in build_saw.S["plantNotes"]:
            article, page = metadata(f'research/{note["id"]}/')
            self.assertEqual(article["url"], article["mainEntityOfPage"])
            self.assertEqual(article["isPartOf"]["url"], collection["url"])
            self.assertEqual(article["author"]["name"], "saw")
            self.assertEqual(article["author"]["url"], PUBLIC_URL + "about/")
            self.assertIn('rel="author" href="/saw/about/">saw</a>', page)
            self.assertIn("？", note["title"])
            self.assertIn(f'<h1 class="h2">{build_saw.e(note["title"])}</h1>', page)
            self.assertEqual(article["description"], note["paragraphs"][0])
            description = build_saw.e(article["description"])
            self.assertIn(f'name="description" content="{description}"', page)
            self.assertIn(f'property="og:description" content="{description}"', page)
            self.assertIn(build_saw.prose(note["paragraphs"]), page)
            for ref in article["citation"]:
                self.assertIn(f'href="{build_saw.e(ref["url"])}">{build_saw.e(ref["name"])} ↗</a>', page)
            self.assertEqual(article["citation"][0]["name"], note["source"])
            self.assertEqual(article["@type"], "Article")
            self.assertEqual(article["headline"], note["title"])
            self.assertEqual(article["citation"][0]["url"], note["url"])
            self.assertIn(article["mainEntityOfPage"], urls)
            self.assertEqual(article["publisher"]["url"], PUBLIC_URL)
            self.assertTrue((SAW / article["image"].removeprefix(PUBLIC_URL)).is_file())

    def test_research_result_in_body_only(self):
        notes = {note["id"]: note for note in build_saw.S["plantNotes"]}
        for key, points in {
            "caraway-steam": ("DPPH", "ABTS", "0.99", "2.30"),
            "menthol": ("31人", "抵抗の値には一貫した変化がありませんでした"),
            "vanilla-beans": ("バニリン", "ポンポナ種"),
        }.items():
            note = notes[key]
            for point in points:
                with self.subTest(key=key, point=point):
                    self.assertNotIn(point, note["title"] + note["paragraphs"][0])
                    self.assertIn(point, "".join(note["paragraphs"][1:]))

    def test_github_pages_metadata(self):
        home = (SAW / "index.html").read_text()
        product = (SAW / "products/perfume/01/index.html").read_text()
        redirect = (SAW / "shop/perfume/night/index.html").read_text()
        self.assertIn(f'rel="canonical" href="{PUBLIC_URL}"', home)
        self.assertNotIn('name="robots" content="noindex,nofollow"', home)
        robots = (ROOT / "robots.txt").read_text()
        self.assertIn(f"Sitemap: {PUBLIC_URL}sitemap.xml", robots)
        self.assertIn('Sitemap: https://sawwaudio.github.io/sitemap.xml', robots)
        self.assertNotIn('"offers"', product)
        self.assertIn("（税込）", product)
        self.assertIn("36ml", product)
        self.assertIn(f'property="og:url" content="{PUBLIC_URL}products/perfume/01/"', product)
        self.assertIn(f'rel="canonical" href="{PUBLIC_URL}products/perfume/01/"', redirect)
        self.assertIn('id="senses"', home)
        self.assertNotIn("mentha.webp", (SAW / "research/index.html").read_text())
        for name in ("menthol",):
            self.assertTrue((SAW / f"assets/research/{name}.webp").is_file())
            self.assertIn(f'src="/saw/assets/research/{name}.webp"', (SAW / "research/index.html").read_text())
        self.assertIn('class="ig-win"', (SAW / "activities/index.html").read_text())
        self.assertIn('"shippingFee": 500', (SAW / "assets/catalog.js").read_text())
        self.assertIn("この香りに合わせたMix · From Furniture to Ambient", home)

    def test_sense_entrances(self):
        for page in ("index.html", "products/yadom/13/index.html", "cart/index.html"):
            head = (SAW / page).read_text().split('<header class="hd"', 1)[1].split("</header>", 1)[0]
            categories = re.findall(r'<nav class="sense-categories".*?</nav>', head)
            self.assertEqual(len(categories), 2)
            self.assertEqual(categories[0], categories[1])
            self.assertIn(categories[1], head.split('<div class="shop-menu">')[1])
            self.assertIn('data-cart-count', head.split('</details>')[-1])
        for key, image in (("yu", "fuji"), ("sou", "ridge")):
            html = (ROOT / key / "index.html").read_text()
            intro = html.split('class="landscape-intro">')[1].split("</section>")[0]
            self.assertIn(f'assets/izu/{image}.webp', intro)
            plate = html.split('class="plate-study">')[1].split("</details>")[0]
            self.assertIn(f'data-plate="{key}"', plate)
            self.assertIn('type="range"', plate)

    def test_sae_album_entry(self):
        album = ROOT / "saww/sae-20261218"
        self.assertEqual(len(json.loads((album / "album.json").read_text())["tracks"]), 15)
        for path in ("index.html", "en/index.html", "download/index.html", "en/download/index.html"):
            with self.subTest(path=path):
                html = (ROOT / path).read_text()
                marker = '<a class="sae-release" href="/saww/sae-20261218/">'
                self.assertEqual(html.count(marker), 1)
                self.assertIn(versioned("/assets/sae-release.css"), html)
                self.assertLess(html.index(marker), html.index("<video") if "<video" in html else html.index("</main>"))
                head = html.split(marker)[1].split("</a>")[0]
                self.assertIn(versioned("/assets/sae-album-cover.jpg"), head)  # 小さいジャケット（元の cover.jpg は 364KB）
                # 曲の帯：album.json の曲順・長さどおりに、各曲から再生するリンク
                block = html.split('<section class="sae-album"', 1)[1].split("</section>", 1)[0]
                tracks = json.loads((album / "album.json").read_text())["tracks"]
                grows = re.findall(r'<li style="flex-grow:(\d+)"><a href="/saww/sae-20261218/\?track=(\d\d)"', block)
                self.assertEqual(grows, [(str(t["duration"]), f"{i:02}") for i, t in enumerate(tracks, 1)])
                self.assertIn(versioned("/assets/sae-album-strip.jpg"), block)
                for href in ('/saww/sae-20261218/store/', '/saww/sae-20261218/credits.html', '/saww/album-production/'):
                    self.assertIn(f'href="{href}"', block.split('class="sae-album-actions"', 1)[1])

    def test_music_commission_routes(self):
        studio = 'href="/saww/album-production/"'
        for folder in ("saw", "saww", "sawww", "saw/food", "sou", "yu", "saw/space", "saw/business",
                       "saww/sae-20261218", "saww/sae-20261218/store"):
            self.assertIn(studio, (ROOT / folder / "index.html").read_text(), folder)
        self.assertIn(studio, (ROOT / "saww/sae-20261218/credits.html").read_text())
        for prefix in ("", "en"):
            for app in ("", "download", "daww", "doww", "axiom-vision"):
                page = ROOT / prefix / app / "index.html"
                self.assertIn(studio, page.read_text(), page)
        service = (ROOT / "saww/album-production/index.html").read_text()
        for anchor in ("rates", "contact", "listen"):
            self.assertIn(f'id="{anchor}"', service)
            self.assertIn(f'href="#{anchor}"', service)
        self.assertIn('href="../sae-20261218/store/"', service)
        self.assertIn('href="https://www.instagram.com/saww_audio_ecosystem/"', service)

    def test_album_routes(self):
        album = ROOT / "saww/sae-20261218"
        tracks = json.loads((album / "album.json").read_text())["tracks"]
        titles = [track["title"] for track in tracks]
        hub = (album.parent / "index.html").read_text()
        store = (album / "store/index.html").read_text()
        credits = (album / "credits.html").read_text()
        self.assertEqual(re.findall(r'<span class="name"><span>(.*?)</span>', store), titles)
        for i, track in enumerate(tracks, 1):
            number = f"{i:02}"
            # 全曲をフルで聴かせる：曲の棚はアルバムの再生ページへ、試聴ページはアルバムの音源の曲の位置から再生
            self.assertIn(f'href="/saww/sae-20261218/?track={number}"', hub)
            self.assertIn(f'class="row" data-id="{number}" data-start="{track["start"]}" data-dur="{track["duration"]}"', store)
            article = credits.split(f'<article id="track{number}">')[1].split("</article>")[0]
            self.assertIn(f'<h3 lang="en">{track["title"]}</h3>', article)
            self.assertIn(f'href="./?track={number}"', article)
            self.assertIn(f'href="store/#track{number}"', article)
            self.assertTrue((album / f"store/art/{number}.jpg").is_file())
        player = (album / "store/art/player.js").read_text()
        self.assertIn("'../album.m4a?v=432-58-native'", player)
        duration = 0
        for track in tracks:
            self.assertEqual(track["start"], duration)
            duration += track["duration"]
        self.assertEqual(duration, 3124)
        self.assertEqual((album / "analysis.bin").stat().st_size, duration * 120)
        self.assertIn("analysis.bin?v=432-58", (album / "player.js").read_text())
        self.assertEqual((album / "energy.bin").stat().st_size, duration * 180)
        self.assertIn("energy.bin?v=58", (album / "film.js").read_text())
        self.assertEqual(tracks[11]["duration"], 150)
        self.assertIn("art/player.js?v=native58", store)
        # iOS can suspend an AudioContext in the background. Keep both
        # playback paths on the native audio element.
        for code in (player, (album / "player.js").read_text()):
            self.assertNotIn("createMediaElementSource", code)
            self.assertNotIn("albumTransitions", code)
        for page in (store, (album / "index.html").read_text()):
            self.assertNotIn("joins.js", page)
        self.assertIn("A4 = 432 Hz", (album / "index.html").read_text())
        self.assertIn("Wilfredor", credits.split('<article id="track13">')[1].split("</article>")[0])
        self.assertIn('src="album.m4a?v=432-58-native"', (album / "index.html").read_text())
        self.assertEqual(titles[5:7], ["Surfacing", "Tidal Semaphore"])
        self.assertEqual(tracks[9]["duration"], 330)
        self.assertEqual([t["bpm"] for t in tracks[8:10]], [122, 122])
        self.assertIn("12:26</span>", (album / "index.html").read_text())
        self.assertNotIn(".mp3", player)
        production = (ROOT / "saww/album-production/index.html").read_text()
        self.assertNotIn(".mp3", production)  # 20秒の試聴ファイルではなく、アルバムの音源で1曲を通して聴く
        for page in (hub, store, credits, production, (album / "index.html").read_text()):
            for word in ("20秒試聴", "各20秒", "各曲20秒", "を20秒"):
                self.assertNotIn(word, page)
            self.assertNotIn("20s preview", page)

    def test_album_pages_share_bar_and_footer(self):
        import sae_album_nav
        files = {key: ROOT / cfg["file"] for key, cfg in sae_album_nav.PAGES.items()}
        before = {key: path.read_text() for key, path in files.items()}
        for key in files:
            sae_album_nav.sync(key)
        for key, path in files.items():
            html = path.read_text()
            self.assertEqual(html, before[key], f"{key}: python3 tools/sae_album_nav.py を実行してコミットする")
            self.assertEqual(html.count('class="sae-bar"'), 1)
            self.assertEqual(html.count('class="sae-foot"'), 1)
            self.assertEqual(html.count("<footer"), 0, key)  # フッターは共通のものだけ
            bar = html.split('class="sae-bar"', 1)[1].split("<!-- /sae-bar -->", 1)[0]
            current = re.findall(r'<a href="([^"]+)" aria-current="page"', bar)
            self.assertEqual(current, [next(href for k, href, *_ in sae_album_nav.TABS if k == key)])
            self.assertIn('href="/saww/"', bar)
            self.assertIn(versioned("/assets/sae-album.css"), html)

    def test_music_sales_switch(self):
        # 曲の購入：album.json の sale.enabled と site.json の checkoutEndpoint がそろうまで、購入ボタンは押せない（販売準備中）
        import sae_album_nav
        sale = json.loads((ROOT / "saww/sae-20261218/album.json").read_text())["sale"]
        store = (ROOT / "saww/sae-20261218/store/index.html").read_text()
        endpoint = sae_album_nav.checkout_endpoint()
        self.assertIn(f'<meta name="saww-checkout" content="{endpoint}">', store)
        csp = re.search(r"connect-src ([^;\"]+)", store).group(1)
        self.assertEqual(csp.split()[1:], ([re.match(r"https://[^/]+", endpoint).group(0)] if endpoint else []) + [sae_album_nav.PLAYS_URL])
        self.assertEqual(len(re.findall(r'data-buy="(album|\d\d)" (?:aria-label="[^"]+" )?disabled', store)), 16)
        self.assertNotIn("<form", store)
        # 税込・返品不可（オーナー決定 2026-12-19）：購入ボタンの下と特商法の表記
        self.assertIn("価格は税込。デジタル商品のため、購入後の返品・キャンセル・返金はできません。", store)
        self.assertIn('href="/saw/legal/tokushoho/#music"', store)
        legal = (SAW / "legal/tokushoho/index.html").read_text()
        music_terms = legal.split('id="music"', 1)[1]
        for word in ("税込", "返品・キャンセル・返金はできません", "期限・回数の制限はありません"):
            self.assertIn(word, music_terms)
        self.assertIn('src="./art/buy.js', store)
        # 決済サーバーの金額は album.json から
        worker = (ROOT / "tools/saw-checkout/worker.js").read_text()
        music = json.loads(re.search(r"const MUSIC = (\{.*?\});\n", worker).group(1))
        release = music["sae-20261218"]
        self.assertEqual((release["album"], release["track"], release["currency"]), (sale["album"], sale["track"], sale["currency"]))
        self.assertEqual(len(release["tracks"]), 15)
        self.assertEqual(release["enabled"], sale["enabled"] is True)
        # 表示の金額と一致
        self.assertIn(f'<strong>US${sale["album"] // 100}</strong>', store)
        self.assertEqual(store.count(f'>US${sale["track"] // 100}</button>'), 15)

    def test_brand_roots_and_app_referrals(self):
        site = "https://sawwaudio.github.io"
        pages = {brand: (ROOT / brand / "index.html").read_text() for brand in ("saw", "saww", "sawww", "saw/food", "sou", "yu")}
        for brand, html in pages.items():
            self.assertIn(f'rel="canonical" href="{site}/{brand}/"', html)
            bars = re.findall(r'<nav class="senses"[^>]*>(.*?)</nav>', html)
            self.assertEqual(len(bars), 2)
            self.assertEqual(bars[0], bars[1])
            self.assertEqual(re.findall(r'href="([^"]+)"', bars[0]), [f"/{key}/" for key in pages])
            self.assertIn(f'href="/{brand}/" aria-current="true"', bars[0])
            for label in ("嗅覚", "聴覚", "視覚", "味覚", "触覚", "第六感"):
                self.assertIn(f"<span>{label}</span>", bars[0])
        for key, sense in (("saw", "嗅覚"), ("saww", "聴覚"), ("sawww", "視覚")):
            self.assertRegex(pages[key], rf'<h1[^>]*class="h-en">{key}</h1>\s*<h2>{sense}</h2>\s*<p class="lead">')
        intro = pages["saw"].split('id="home-title"', 1)[1].split("</p>", 1)[0]
        self.assertIn('<p class="hero-motto"><span lang="en">PLANTS ARE USEFUL.</span><strong>植物は使える</strong>', pages["saw"])
        for word in ("香りと脳", "神経科学", "植物の精油を調合して、"):
            self.assertIn(word, intro)
        taste = pages["saw/food"]
        for member in build_saw.S["food"]["members"]:
            self.assertIn(member["url"], taste)
        self.assertIn("販売準備中", taste)
        self.assertIn('href="/saw/contact/?type=food#inquiry"', taste)
        self.assertNotIn("data-add", taste)
        ssa = build_saw.S["soundArcheology"]
        self.assertNotIn('class="sound-apps', pages["saw"])
        self.assertNotIn('aria-label="トップページの目次"', pages["saw"])
        music = pages["saww"]
        self.assertIn('href="/">SAE公式サイト', music)
        self.assertIn('href="/daww/">DAWW公式サイト', music)
        self.assertIn(f'href="{ssa["url"]}">SSA公式サイト', music)
        self.assertIn(f'href="{ssa["instagram"]["url"]}">Instagram', music)
        self.assertIn('src="/assets/icon.svg"', music)
        self.assertIn('src="/saw/assets/sound/ssa-icon.svg"', music)
        visual = pages["sawww"]
        self.assertLess(visual.index('id="design"'), visual.index('id="art"'))
        design = visual.split('id="design"', 1)[1].split('id="art"', 1)[0]
        self.assertLess(design.index('src="/assets/v/bloom-square-saw.mp4"'), design.index('src="/saw/assets/logo.webp"'))
        self.assertLess(design.index('anomaly-press-print.jpg'), design.index('src="/saw/assets/logo.webp"'))
        self.assertIn('class="view-mark"', design)
        self.assertIn('class="expand-film"', design)
        for ext in ("mp4", "webp"):
            self.assertTrue((ROOT / f"assets/v/bloom-square-saw.{ext}").is_file())
        self.assertNotIn('id="tour"', visual)
        self.assertNotIn("CBD", pages["yu"])
        self.assertNotIn("#policy", pages["yu"])
        self.assertLess(pages["yu"].index('id="serena"'), pages["yu"].index('id="tour"'))
        self.assertIn('/yu/#tour', pages['sou'])
        self.assertIn('href="/saw/contact/?type=design#inquiry"', visual)
        self.assertIn("<option>DESIGN</option>", (SAW / "contact/index.html").read_text())
        for path, labels in {
            "saw": ["ヤードム", "香水", "空間演出", "研究"],
            "saww": ["SAE", "SSA", "DOWW", "DAWW", "DJ"],  # アルバムは SAE の作品なので目次に出さない（オーナー 2026-12-19）
            "sawww": ["AXIOM VISION", "異常記録舎", "デザイン", "絵"],
            "saw/food": ["伊豆の畑", "カレー"],
            "sou": ["マッサージ", "Yoga"],
            "yu": ["Serena", "観光"],
        }.items():
            html = pages[path]
            nav = html.split('class="sense-categories"', 1)[1].split("</nav>", 1)[0]
            self.assertEqual(re.findall(r'>([^<>]+)</a>', nav), labels)
            self.assertIn("<footer", html)
            for anchor in re.findall(r'href="#([^"]+)"', nav):
                self.assertIn(f'id="{anchor}"', html)
        for html in pages.values():
            self.assertIn("data-saw-language", html)
            self.assertIn(versioned("/assets/language-menu.js"), html)
            self.assertIn(versioned("/assets/language-menu.css"), html)
        visual = build_saw.S["visual"]
        self.assertIn(f'src="{visual["fuji"]}embed/"', pages["yu"])
        self.assertIn(visual["art"], pages["sawww"])
        self.assertIn("筆ペンシリーズ", pages["sawww"])
        self.assertIn('class="ipad-drawings"', pages["sawww"])
        for i in range(1, 7):
            for attr, ext in (("href", "jpg"), ("src", "webp")):
                file = f"assets/art/ipad-{i:02}.{ext}"
                self.assertIn(f'{attr}="/{file}"', pages["sawww"])
                self.assertTrue((ROOT / file).is_file())
        self.assertIn(visual["highlight"].replace("&", "&amp;"), pages["sawww"])
        self.assertIn(visual["izuStatus"], pages["yu"])
        intro, works = pages["sawww"].split('id="films"')
        for section, name in ((intro, "opening"), (works, "work")):
            film = build_saw.S["axiom"][name]
            for attr, key in (("src", "src"), ("poster", "poster")):
                self.assertEqual(section.count(f'{attr}="{versioned(film[key])}"'), 1)
                self.assertTrue((ROOT / film[key].lstrip("/")).is_file())
            self.assertIn(f'href="{film["source"]}"', section)
            self.assertIn(f'href="{film["licenseUrl"]}"', section)
        self.assertNotEqual(build_saw.S["axiom"]["opening"]["src"], build_saw.S["axiom"]["work"]["src"])
        self.assertIn('id="team"', taste.split("<footer")[1])
        self.assertNotIn("カリー", taste)
        positions = [music.index(token) for token in ('<h1 class="h-en">saww</h1>', '<h2>聴覚</h2>', 'humpback.mp4', 'id="apps"', 'id="saww-audio-ecosystem"', 'id="sound-archeology"', 'id="daww"', 'id="album"', 'id="mixes"', 'id="instagram"', 'id="schedule"')]
        self.assertEqual(positions, sorted(positions))
        self.assertNotIn('class="sae-release"', music)  # /saww/ は音楽活動全体の入口：冒頭はアルバムの帯ではなく活動の紹介
        album = music.split('id="album"', 1)[1].split('</section>', 1)[0]
        self.assertIn('href="/saww/sae-20261218/"', album)
        self.assertIn('src="/saww/sae-20261218/cover.jpg"', album)
        player = (ROOT / 'saww/sae-20261218/index.html').read_text()
        production = (ROOT / 'saww/album-production/index.html').read_text()
        for section in (album, player, production):
            self.assertIn('href="/saww/sae-20261218/?at=424">7:04から聴く</a>', section)
            self.assertNotIn('TeaGaYKxN3E', section)
            self.assertNotIn('dVQOOw-PfGU', section)
        self.assertIn('id="highlight"', player)
        self.assertNotIn("音をつくる", music)
        self.assertNotIn("hero-cta", music.split('id="apps"')[0])
        self.assertEqual(pages["sawww"].count('src="/saw/assets/anomaly-press-print.jpg"'), 2)
        self.assertIn('class="view-logo" href="/saw/assets/anomaly-press-print.jpg"', pages["sawww"])
        self.assertNotIn("data-saww-archive", music)
        self.assertIn('<p class="taste-mark">saw</p>', taste)
        self.assertIn('portfolio.js', pages["sawww"])
        self.assertIn('type=yoga#inquiry', pages["sou"])
        research = (SAW / "research/index.html").read_text()
        self.assertLess(research.index('id="menthol"'), research.index('id="plants"'))
        self.assertIn('href="https://www.instagram.com/saw___official/"', music)
        for entry in build_saw.S["sawwSchedule"]:
            self.assertIn(f'data-event-end="{entry["endsAt"]}"', music)
            self.assertIn(f'src="{entry["post"]}embed/"', music)
        for post in build_saw.S["sawwInstagram"]:
            self.assertIn(f'src="{post["url"]}embed/"', music)
        self.assertIn('href="/axiom-vision/">AXIOM VISION公式サイト', pages["sawww"])
        self.assertNotIn("/assets/v/humpback.", pages["sawww"])
        self.assertIn(f'src="{versioned("/assets/v/humpback.mp4")}"', music)
        self.assertIn('<h1 class="h-ja">颯</h1>', pages["sou"])
        for legacy in ("sound", "space/sound"):
            archive = (SAW / legacy / "index.html").read_text()
            self.assertIn('content="0; url=/saww/"', archive)
            self.assertIn("target.hash = location.hash", archive)
        self.assertNotIn("/space/sound/", (SAW / "sitemap.xml").read_text())
        for mix in build_saw.S["mixes"]:
            card = music.split(f'id="{mix["id"]}"', 1)[1].split("</li>", 1)[0]
            self.assertIn(f'href="{mix["credit"]["url"]}" rel="noopener">Photo by 8</a>', card)
            for product in build_saw.PRODUCTS:
                if build_saw.pid(product) in mix["pairs"]:
                    path = build_saw.purl(product)
                    self.assertIn(f'href="{path}"', card)
                    product_html = (ROOT / path.strip("/") / "index.html").read_text()
                    self.assertIn(f'href="/saww/#{mix["id"]}"', product_html)
        for origin, page in pages.items():
            self.assertNotIn('href="/saw/space/sound/', page)
            trail = page.split('id="sense-links">', 1)[1].split("</div>", 1)[0]
            links = re.findall(r'href="/([^#]+)/#([^"]+)"', trail)
            self.assertCountEqual([brand for brand, _ in links], set(pages) - {origin})
            for brand, anchor in links:
                self.assertIn(f'id="{anchor}"', pages[brand])
            if origin != "yu":
                self.assertIn('href="/yu/#tour"><img src="/saw/assets/izu/fuji-small.webp"', trail)

    def test_izu_photographs(self):
        tour = (ROOT / "yu/index.html").read_text()
        pages = tour + (SAW / "food/index.html").read_text() + (ROOT / "sou/index.html").read_text()
        self.assertIn('property="og:image" content="https://sawwaudio.github.io/saw/assets/izu/fuji.webp"', tour)
        for name in build_saw.IZU_PHOTOS:
            self.assertIn(f"/saw/assets/izu/{name}.webp", pages)
            for suffix in ("", "-small"):
                self.assertTrue((SAW / "assets/izu" / f"{name}{suffix}.webp").is_file())

    def test_kamon_share_image(self):
        shared = f'{PUBLIC_URL}assets/icons/share-kamon.png'
        self.check_png_size(SAW / "assets/icons/share-kamon.png", "1200x630")
        for path in ("", "about", "business/web"):
            head = (SAW / path / "index.html").read_text().split("</head>")[0]
            self.assertEqual(re.findall(r'property="og:image" content="([^"]+)"', head), [shared])
            self.assertIn('property="og:image:width" content="1200"', head)
            self.assertIn('property="og:image:height" content="630"', head)
        for path in ("products/yadom/13", "products/perfume/01", "research/menthol", "food"):
            head = (SAW / path / "index.html").read_text().split("</head>")[0]
            self.assertIn('property="og:image"', head)
            self.assertNotIn(shared, head)

    def test_portfolio_viewer(self):
        html = (ROOT / "sawww/index.html").read_text()
        design = html.split('id="design"', 1)[1].split('id="art"', 1)[0]
        self.assertNotIn('デザインについて', design)
        self.assertNotIn('design-note', design)
        self.assertEqual(design.count('class="view-logo"'), 7)
        self.assertLess(design.index('sae-20261218/cover.jpg'), design.index('bloom-square-saw.mp4'))
        self.assertIn('class="design-link" href="/saww/sae-20261218/"', design)
        self.assertEqual(design.count('class="view-mark"'), 1)
        self.assertIn('href="/daww/"', design)
        for asset in ('icon-512.png', 'wordmark.svg'):
            self.assertIn(f'src="/assets/apps/daww/{asset}"', design)
            self.assertTrue((ROOT / "assets/apps/daww" / asset).is_file())
        self.assertIn('alt="DAWW"', design)
        for ext in ("css", "js"):
            self.assertIn(versioned(f"/saw/assets/viewer.{ext}"), html)

    def test_web_service_estimates(self):
        html = (SAW / "business/web/index.html").read_text()
        for low, high in ((15, 30), (50, 80), (60, 100), (80, 120)):
            self.assertIn(f"{low}万〜{high}万円", html)
            self.assertIn(f"税込 {low * 1.1:g}万〜{high * 1.1:g}万円", html)
        self.assertNotIn("Web Site ¥100,000", html)
        self.assertNotIn("E-Commerce ¥150,000", html)

    def test_share_marks(self):
        for path, mark in (("", "sae/share-sae"), ("saww", "sae/share-sae"),
                           ("sawww", "axiom/share-axiom"), ("axiom-vision", "axiom/share-axiom"),
                           ("daww", "daww/share-d")):
            html = (ROOT / path / "index.html").read_text()
            urls = re.findall(r'property="og:image" content="([^"]+)"', html)
            self.assertEqual(urls, [f"https://sawwaudio.github.io/assets/apps/{mark}.png"])
            self.assertIn('rel="apple-touch-icon"', html)
            self.check_png_size(ROOT / f"assets/apps/{mark}.png", "1200x630")

    def test_saw_bookmark_fallbacks(self):
        icons = SAW / "assets/icons"
        crest = (icons / "apple-touch-icon.png").read_bytes()
        self.assertNotEqual(crest, (ROOT / "assets/apps/sae/apple-touch-icon.png").read_bytes())
        for old, current in (("favicon-site-32.png", "favicon-32.png"),
                             ("icon-site-small.svg", "favicon.svg"),
                             ("icon-site-512.png", "icon-512.png")):
            self.assertEqual((ROOT / "assets" / old).read_bytes(), (icons / current).read_bytes())
        self.assertEqual((icons / "kamon-180.png").read_bytes(), crest)
        self.assertIn('href="/saw/assets/icons/kamon-180.png"', (SAW / "index.html").read_text())
        for directory in (ROOT, SAW):
            for name in ("apple-touch-icon.png", "apple-touch-icon-precomposed.png", "apple-touch-icon-180x180.png"):
                self.assertEqual((directory / name).read_bytes(), crest)
            ico = (directory / "favicon.ico").read_bytes()
            for size in (16, 32, 48):
                self.assertIn((icons / f"favicon-{size}.png").read_bytes(), ico)

    def test_saw_touch_priority(self):
        icon = versioned("/saw/assets/icons/icon-512.png")
        for page in ("index.html", "products/yadom/13/index.html", "products/perfume/01/index.html"):
            head = (SAW / page).read_text().split("</head>")[0]
            self.assertIn(f'rel="apple-touch-icon-precomposed" type="image/png" sizes="512x512" href="{icon}"', head)
            self.assertNotIn("/assets/apps/sae/", head)
        self.assertNotIn("kamon-180.png", (SAW / "food/index.html").read_text().split("</head>")[0])

    def test_bookmark_identity(self):
        names = {"": "SAE", "saw": "saw", "saww": "saww", "sawww": "sawww",
                 "saw/food": "伊寿", "sou": "颯", "yu": "遊", "doww/app": "DOWW",
                 "saw/products/yadom/13": "13 SLEEP", "saw/products/perfume/01": "01 NIGHT"}
        for lang in ("", "en/"):
            for path, name in (("axiom-vision", "SAV"), ("daww", "DAWW"), ("doww", "DOWW"), ("download", "SAE")):
                names[lang + path] = name
        for path, name in names.items():
            with self.subTest(path=path):
                page = ROOT / path / "index.html"
                head = page.read_text().split("</head>")[0]
                self.assertIn(f"<title>{name}</title>", head)
                for tag in ("apple-mobile-web-app-title", "application-name"):
                    self.assertIn(f'name="{tag}" content="{name}"', head)
                icons = re.findall(r'<link rel="apple-touch-icon"[^>]*href="([^"]+)"', head)
                self.assertEqual(len(icons), 1)
                icon = icons[0]
                self.check_png_size((ROOT if icon.startswith("/") else page.parent) / icon.lstrip("/"), "180x180")

    def test_browser_icons(self):
        sets = (
            ("saw", "saw/assets/icons", "saw.webmanifest", ("saw", "saw/products/yadom/13", "saw/products/perfume/01")),
            ("DAWW", "assets/apps/daww", "site.webmanifest", ("daww", "en/daww")),
            ("SAV", "assets/apps/axiom", "site.webmanifest", ("axiom-vision", "en/axiom-vision")),
        )
        for name, directory, manifest, pages in sets:
            folder = ROOT / directory
            data = json.loads((folder / manifest).read_text())
            self.assertEqual(data["name"], name)
            self.assertTrue(any(item.get("purpose") == "maskable" for item in data["icons"]))
            for item in data["icons"]:
                self.check_png_size(folder / item["src"], item["sizes"])
            for page in pages:
                head = (ROOT / page / "index.html").read_text().split("</head>")[0]
                self.assertIn(f'rel="manifest" href="/{directory}/{manifest}"', head)
                self.assertIn(f'sizes="any" href="/{directory}/favicon.svg"', head)
                self.assertNotIn("icon-site-small.svg", head)
                ElementTree.parse(folder / "favicon.svg")
                sizes = re.findall(r'sizes="(\d+x\d+)" href="/' + directory + r'/([^"]+\.png)"', head)
                self.assertTrue({"16x16", "32x32", "48x48", "180x180"} <= {size for size, _ in sizes})
                for size, icon in sizes:
                    self.check_png_size(folder / icon, size)
                if name == "DAWW":
                    self.assertIn('property="og:image" content="https://sawwaudio.github.io/assets/apps/daww/share-d.png"', head)
                    self.check_png_size(folder / "share-d.png", "1200x630")

    def check_png_size(self, path, size):
        header = path.read_bytes()[:24]
        self.assertEqual(header[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual([int.from_bytes(header[i:i+4], "big") for i in (16, 20)], list(map(int, size.split("x"))))

    def test_media_releases(self):
        self.assertEqual((ROOT / "assets/p/axv.mp4").read_bytes(),
                         (ROOT / "assets/p/axv-higurashi.mp4").read_bytes())
        self.assertEqual((ROOT / "assets/p/axv-poster.webp").read_bytes(),
                         (ROOT / "assets/p/axv-higurashi.webp").read_bytes())
        for lang, folder in (("ja", ROOT), ("en", ROOT / "en")):
            home = (folder / "index.html").read_text()
            video = versioned("/assets/v/humpback.mp4")
            poster = versioned("/assets/v/humpback.webp")
            self.assertIn(f'<video src="{video}" poster="{poster}"', home)
            self.assertIn(f'data-src="{video}" data-poster="{poster}"', home)
            data = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', home, re.S)[1])
            whale = next(item for item in data if item.get("contentUrl", "").endswith(video))
            self.assertEqual(whale["duration"], "PT10S")
            self.assertTrue(whale["thumbnailUrl"].endswith(poster))
            for path, media in (("", f"sae-find-{lang}"), ("daww", f"daww-{lang}"), ("axiom-vision", "axv")):
                html = (folder / path / "index.html").read_text()
                tag = next(t for t in re.findall(r"<video [^>]+>", html)
                           if versioned(f"/assets/p/{media}.mp4") in t)
                self.assertIn('preload="none"', tag)
                self.assertIn("playsinline", tag)
                self.assertNotIn("autoplay", tag)
                if path == "daww":
                    self.assertIn("SAE版" if lang == "ja" else "in SAE", html)
                    self.assertIn(f"?open=daw&amp;lang={lang}", html)
        sound = (ROOT / "saww/index.html").read_text()
        for url in ("/audio-ecosystem/?lang=ja", "/sound-archeology/?lang=ja", "/audio-ecosystem/?open=daw&amp;lang=ja"):
            self.assertIn(f'href="{url}"', sound)

    def test_public_updates(self):
        visual = (ROOT / "sawww/index.html").read_text()
        touch = (ROOT / "sou/index.html").read_text()
        play = (ROOT / "yu/index.html").read_text()
        self.assertIn("Dgt9v6HDM1_/embed/", visual)
        self.assertLess(play.index("富士山ツアー公式サイト"), play.index("伊豆周辺のプライベートツアー"))
        self.assertIn("伊豆の国市", touch)
        self.assertIn("交通費", touch)
        self.assertIn('href="https://lin.ee/Qe5cvtY" rel="noopener">LINEで日程', touch)
        self.assertIn("発送のご相談", (SAW / "about/index.html").read_text())
        tour = play.split('id="tour"', 1)[1].split("</section>", 1)[0]
        self.assertIn('src="/saw/assets/izu/fuji.webp"', tour)
        self.assertIn(f'href="{build_saw.S["visual"]["fujiSite"]}"', tour)
        self.assertIn(f'href="{build_saw.S["visual"]["fuji"]}"', tour)
        self.assertNotIn('href=', tour.split("伊豆周辺のプライベートツアー", 1)[1])
        self.assertNotIn('/yu/#tour', touch.split('id="massage"', 1)[1].split('id="yoga"', 1)[0])
        self.assertNotIn("data-add", play)
        for path in ("index.html", "activities/index.html", "business/collaboration/index.html"):
            site = (SAW / path).read_text()
            for slug in ("DU-v4sJkk72", "Dbpd0q4kcOa", "DTHtCxXkQIp", "shamanriyo", "mikonikoeco"):
                self.assertIn(f"/{slug}/embed/", site)

    def test_plant_index_and_profiles(self):
        index = (SAW / "research/index.html").read_text()
        clove = index.split('id="plant-clove"', 1)[1].split("</section>", 1)[0]
        for key in ("clove", "clove-curry"):
            self.assertIn(f'/saw/research/{key}/', clove)
        food = (SAW / "food/index.html").read_text()
        self.assertIn('/saw/research/clove-curry/', food)
        self.assertIn('/saw/research/clove-minutes/', food)
        self.assertNotIn('/saw/research/clove/', food)
        yadom = (SAW / "products/yadom/index.html").read_text()
        self.assertNotIn("ORIGIN", yadom)
        self.assertIn("HOW TO USE", yadom)
        space = (SAW / "space/index.html").read_text()
        self.assertIn("DegB_AoTS3C/embed/", space)
        self.assertLess(space.index(build_saw.S["spaceIntro"]), space.index('id="pricing"'))
        self.assertLess(space.index('id="pricing"'), space.index('class="story-fold"'))
        music = (ROOT / "saww/index.html").read_text()
        for page, key in ((music, "artistBio"), (space, "scentDirection")):
            folded = page.split('<details class="story-fold">')[1].split("</details>")[0]
            for text in build_saw.S[key]:
                self.assertIn(text, folded)
                self.assertEqual(page.count(text), 1)

    def test_ingredient_coverage(self):
        site = build_saw.S
        expected = {note["id"]: set() for note in site["plantNotes"]}
        for product in build_saw.PRODUCTS:
            output = (SAW / "products" / product["category"] / product["sku"] / "index.html").read_text()
            if not product["verified"]["ingredients"]:
                self.assertNotIn("ingredient-studies", output)
                continue
            section = output.split('class="readings ingredient-studies">')[1].split("</section>")[0]
            for name in product["ingredients"]:
                if name == "Plant-derived Ethanol":
                    continue
                key = site["ingredientResearch"][name]
                articles = [n for n in site["plantNotes"] if n.get("plant", n["id"]) == key]
                self.assertGreaterEqual(len(articles), 2, name)
                self.assertIn(name, section)
                for note in articles:
                    self.assertIn(f'href="{build_saw.reading_url(note)}"', section)
                    expected[note["id"]].add(build_saw.purl(product))
        for key, links in expected.items():
            output = (SAW / "research" / key / "index.html").read_text()
            self.assertEqual(output.count('class="study-products"'), int(bool(links)), key)
            if not links:
                continue
            self.assertLess(output.index("参考文献"), output.index("この原料を使った商品"))
            products = output.split('class="study-products"', 1)[1].split("</section>", 1)[0]
            self.assertCountEqual(re.findall(r'href="([^"]+)"', products), links, key)

    def test_ingredient_exclusions_and_aliases(self):
        product = dict(build_saw.PRODUCTS[0], ingredients=[
            "Plant-derived Ethanol", "Clove Bud", "Clove Buds", "Clove Bud",
        ])
        with patch.object(build_saw, "PRODUCTS", [product]):
            products = build_saw.study_products()
            self.assertEqual(list(products), ["clove"])
            self.assertEqual(products["clove"].count('href="'), 1)
            self.assertNotIn("Ethanol", products["clove"])
            product["verified"] = {"ingredients": False}
            self.assertEqual(build_saw.product_readings(product), "")
            self.assertEqual(build_saw.study_products(), {})

    def test_ai_search_and_training_policies(self):
        groups = (ROOT / "robots.txt").read_text().split("\n\n")
        for agent in ("GPTBot", "Google-Extended", "ClaudeBot"):
            group, = [g.splitlines() for g in groups if f"User-agent: {agent}" in g.splitlines()]
            self.assertIn("Disallow: /", group)
            self.assertFalse(any(line.startswith("Allow:") for line in group))
        for agent in ("OAI-SearchBot", "ChatGPT-User"):
            group, = [g.splitlines() for g in groups if f"User-agent: {agent}" in g.splitlines()]
            self.assertIn("Allow: /saw/", group)
            for path in ("/saw/cart/", "/saw/data/", "/saw/assets/", "/audio-ecosystem/"):
                self.assertIn("Disallow: " + path, group)

    def test_browser_policy(self):
        for path in ROOT.rglob("index.html"):
            page = path.read_text()
            self.assertEqual(page.count('http-equiv="Content-Security-Policy"'), 1, path)
            self.assertIn("object-src 'none'", page)
            self.assertIn("base-uri 'none'", page)
            self.assertIn('name="tdm-reservation" content="1"', page)
            self.assertNotIn("script-src 'self' 'unsafe-inline'", page)

    def test_reading_navigation(self):
        notes = list(build_saw.S["plantNotes"])
        index = (SAW / "research/index.html").read_text()
        self.assertEqual(index.count('aria-pressed="false"'), len(build_saw.S["plantGroups"]))
        self.assertEqual(index.count('class="reading"'), len(notes))
        self.assertGreaterEqual(len(notes), 100)
        self.assertEqual([g["name"] for g in build_saw.S["plantGroups"]], ["花","葉","根","実","スパイス","成分"])
        menthol = (SAW / "research/menthol/index.html").read_text()
        for post in ("DZ7QoYxhHvn", "DTHtCxXkQIp"):
            self.assertIn(post + "/embed/", menthol)
        self.assertNotIn(">Sound</a>", (SAW / "space/index.html").read_text().split('id="cases"')[0])
        self.assertEqual(len({n["id"] for n in notes}), len(notes))
        order = re.findall(r'class="reading"[^>]*href="/saw/research/([^/]+)/"', index)
        self.assertCountEqual(order, [n["id"] for n in notes])
        self.assertEqual(order[:3], ["lavender", "rose", "ylang"])
        notes.sort(key=lambda n: order.index(n["id"]))
        for i, note in enumerate(notes):
            html = (SAW / "research" / note["id"] / "index.html").read_text()
            self.assertIn(build_saw.reading_url(note), index)
            self.assertIn("参考文献", html)
            self.assertIn(note["url"], html)
            self.assertIn(note["category"], index)
            photo = build_saw.S["photos"][note.get("plant", note["id"])]
            self.assertTrue((SAW / photo["src"]).is_file())
            self.assertIn(photo["src"], html)
            if "author" in photo:
                self.assertIn(photo["source"], html)
                self.assertIn(photo["author"], html)
            self.assertIn(f'rel="next" href="{build_saw.reading_url(notes[(i + 1) % len(notes)])}"', html)
            self.assertIn(f'rel="prev" href="{build_saw.reading_url(notes[i - 1])}"', html)

    def test_sae_homepage_referrals(self):
        for path in (ROOT / "index.html", ROOT / "en/index.html"):
            page = path.read_text()
            appbar = page.split('id="appbar"', 1)[1].split("</nav>", 1)[0]
            self.assertIn('href="/saw/"', page)
            self.assertEqual(re.findall(r"<b>([^<]+)</b>", appbar), ["SAE", "SSA", "DOWW", "DAWW", "DJ"])
            self.assertIn('id="sister"', page)
            self.assertIn('id="pricing"', page)

    def test_site_navigation_and_plant_collaboration(self):
        home = (SAW / "index.html").read_text()
        drawer = home.split('class="drawer"', 1)[1].split("</nav>", 1)[0]
        self.assertEqual(re.findall(r'href="/saw/([^"]+)"', drawer),
                         ["products/", "activities/", "business/", "contact/"])
        self.assertLess(home.index('id="explore"'), home.index('id="business"'))
        self.assertLess(home.index('id="business"'), home.index('id="activities"'))
        self.assertIn('href="/saww/#schedule">出店・DJ予定', home)
        for path, section in (
            ("products/yadom/13", "products"),
            ("business/collaboration", "business"),
            ("space/popup", "activities"),
        ):
            page = (SAW / path / "index.html").read_text()
            self.assertIn(f'href="/saw/{section}/" data-current-section', page)

        about = (SAW / "about/index.html").read_text()
        self.assertIn('id="brands"', about)
        self.assertIn("現在は原料がなく、製造は終了", about)
        collab = (SAW / "business/collaboration/index.html").read_text()
        self.assertIn('id="plant-partners"', collab)
        self.assertIn('href="/saw/contact/?type=plant+%2F+local"', collab)
        self.assertIn('https://www.instagram.com/p/DSWfdEjDz5f/embed/', collab)
        partners = collab.split('id="plant-partners"', 1)[1].split("</section>", 1)[0]
        self.assertIn('伊予柑 Yadom', partners)
        self.assertIn('製造は終了しています', partners)
        self.assertIn('https://www.instagram.com/p/DFMG1TaTMp4/embed/', partners)
        space = (SAW / "space/index.html").read_text()
        self.assertIn("店舗・サロン（sawの香り）</th><td>¥50,000〜／年", space)
        self.assertIn("店舗・サロン（オリジナルの香り）</th><td>¥80,000〜／年", space)

    def test_home_instagram_rail_contains_all_confirmed_posts(self):
        home = (SAW / "index.html").read_text()
        section = home.split('<section class="sec" id="activities">', 1)[1].split("</section>", 1)[0]
        expected = {url for activity in build_saw.S["activities"] for url in build_saw.instagram_post_urls(activity)}
        embeds = re.findall(r'<iframe src="(https://www\.instagram\.com/[^"]+/)embed/"', section)
        self.assertEqual(len(embeds), len(expected))
        self.assertEqual(set(embeds), expected)
        yaska = embeds.index("https://www.instagram.com/p/DelxpWDRSV_/")
        self.assertEqual(embeds[yaska+1], "https://www.instagram.com/p/DegB_AoTS3C/")
        self.assertTrue(embeds[-1].endswith("/DFMG1TaTMp4/"))
        self.assertNotIn("ほかの活動", section)
        for url in expected:
            self.assertIn(f'href="{url}"', section)

    def test_yaska_and_watermelon_instagram_attribution(self):
        cards = {
            "watermelon": ("DbmvAnhxvcW", "WATERMELON"),
            "yaska": ("DelxpWDRSV_", "YASKA 天岩戸開き"),
        }
        home = (SAW / "index.html").read_text()
        activities = (SAW / "activities/index.html").read_text()
        for activity, (post, title) in cards.items():
            for page, anchor in ((home, f"instagram-p-{post}"), (activities, activity)):
                card = page.split(f'<article id="{anchor}"', 1)[1].split("</article>", 1)[0]
                self.assertIn(f'https://www.instagram.com/p/{post}/embed/', card)
                self.assertIn(f'<h3>{title}</h3>', card)

    def test_scent_guide_and_contact_routes(self):
        home = (SAW / "index.html").read_text()
        for key in PRICES:
            panel = home.split(f'id="scent-{key}"', 1)[1].split("</article>", 1)[0]
            self.assertIn('<div class="scent-art"><img ', panel)
            self.assertIn(f'href="/saw/products/{key.replace("-", "/")}/"', panel)
        self.assertIn('href="/saw/contact/#inquiry"', home)
        contact = (SAW / "contact/index.html").read_text()
        self.assertIn('id="inquiry"', contact)
        email = build_saw.S["contact"]["email"]
        self.assertIn(f'href="mailto:{email}"', contact)
        self.assertIn(email, (SAW / "assets/catalog.js").read_text())

    def test_official_line_contact(self):
        line_url = build_saw.S["contact"]["lineUrl"]
        button = f'<a class="btn" href="{line_url}" rel="noopener">LINEで問い合わせる</a>'
        for path in (SAW / "index.html", SAW / "contact/index.html"):
            self.assertIn(button, path.read_text())
        product = (SAW / "products/yadom/13/index.html").read_text()
        self.assertIn(f'<a href="{line_url}" rel="noopener">LINEで問い合わせる</a>', product)
        self.assertIn('data-contact', (SAW / "contact/index.html").read_text())

    def test_production_gate_runs_before_generation(self):
        with patch.object(build_saw, "STAGING", False), patch.object(build_saw, "SALES_ENABLED", True), patch.object(build_saw, "clean") as clean:
            with patch.dict(build_saw.S["sales"], taxIncluded=None):
                with self.assertRaisesRegex(SystemExit, "税区分と送料"):
                    build_saw.main()
            perfume = next(p for p in build_saw.PRODUCTS if p["category"] == "perfume")
            with patch.dict(build_saw.S["sales"], taxIncluded=True, shippingVerified=True, checkoutEndpoint=None):
                with patch.dict(perfume["verified"], volume=False):
                    with self.assertRaisesRegex(SystemExit, "香水の容量"):
                        build_saw.main()
                with self.assertRaisesRegex(SystemExit, "HTTPS URL"):
                    build_saw.main()
            clean.assert_not_called()

    def test_yadom_usage_period_without_volume(self):
        catalog = (SAW / "products/index.html").read_text()
        yadom_table = catalog.split('<caption class="vh">yadom の比較</caption>',1)[1].split("</table>",1)[0]
        self.assertIn("使用目安", yadom_table)
        self.assertNotIn("容量", yadom_table)
        for sku in range(13, 19):
            page = (SAW / f"products/yadom/{sku}/index.html").read_text()
            self.assertIn("<dt>使用目安</dt><dd>約半年〜1年</dd>", page)
            self.assertNotIn("<dt>容量</dt>", page)


if __name__ == "__main__":
    unittest.main()
