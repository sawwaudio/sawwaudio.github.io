"""Shared navigation for the five sensory sites."""
from html import escape
import json
from pathlib import Path

SITE = json.loads((Path(__file__).resolve().parents[1] / "saw/data/site.json").read_text())
CATEGORIES = {
    "saw": [("/saw/products/yadom/", "ヤードム"), ("/saw/products/perfume/", "香水"),
            ("/saw/space/", "空間演出"), ("/saw/research/", "研究")],
    "saww": [("#saww-audio-ecosystem", "SAE"), ("#sound-archeology", "SSA"), ("#doww", "DOWW"), ("#daww", "DAWW"), ("#album", "Album"), ("#mixes", "DJ")],
    "taste": [("#farm", "伊豆の畑"), ("#curry", "カレー")],
    "sawww": [("#axiom", "AXIOM VISION"), ("#press", "異常記録舎"), ("#design", "デザイン"), ("#art", "絵")],
    "yu": [("#serena", "Serena"), ("#tour", "観光")],
    "sou": [("#massage", "マッサージ"), ("#yoga", "Yoga")],
}


def strip_nav(active, bottom=False, lang="ja"):
    labels = {"saw": "Scent", "saww": "Sound", "sawww": "Sight", "taste": "Taste", "sou": "Touch", "yu": "Sixth sense"}
    links = []
    for item in SITE["brandSites"]:
        key = item["id"]
        current = ' aria-current="true"' if key == active else ""
        focus = item["focus"] if lang == "ja" else labels[key]
        links.append(f'<a href="{escape(item["path"])}"{current}><b>{escape(item["name"])}</b><span>{focus}</span></a>')
    anchor = ' id="senses"' if not bottom else ""
    label = "感覚から選ぶ" if lang == "ja" else "Explore by sense"
    return f'<nav class="senses"{anchor} aria-label="{label}"><div>{"".join(links)}</div></nav>'


def categories(active, path=""):
    links = []
    for href, label in CATEGORIES[active]:
        current = ' aria-current="page"' if href == path else ""
        links.append(f'<a href="{href}"{current}>{label}</a>')
    return '<nav class="sense-categories" aria-label="カテゴリ"><div>' + "".join(links) + '</div></nav>'
