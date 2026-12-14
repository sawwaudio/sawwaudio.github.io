"""Shared navigation for the five sensory sites."""
from html import escape
import json
from pathlib import Path

SITE = json.loads((Path(__file__).resolve().parents[1] / "saw/data/site.json").read_text())
CATEGORIES = {
    "saw": [("/saw/products/yadom/", "ヤードム"), ("/saw/products/perfume/", "香水"),
            ("/saw/space/", "空間演出"), ("/saw/research/", "植物研究")],
    "taste": [("#farm", "伊豆の畑"), ("#box", "野菜BOX"), ("#curry", "カレー"), ("#team", "研究メンバー")],
    "sawww": [("#art", "絵画・ドローイング"), ("#saw-film", "映像"), ("/axiom-vision/", "AXIOM VISION")],
    "sou": [("#main", "颯について"), ("/saw/research/body/", "身体感覚の研究")],
}


def strip_nav(active, bottom=False, lang="ja"):
    labels = {"saw": "Scent", "saww": "Sound", "sawww": "Sight", "taste": "Taste", "sou": "Touch"}
    links = []
    for item in SITE["brandSites"]:
        key = item["id"]
        current = ' aria-current="true"' if key == active else ""
        focus = item["focus"] if lang == "ja" else labels[key]
        links.append(f'<a href="{escape(item["path"])}"{current}><b>{escape(item["name"])}</b><span>{focus}</span></a>')
    anchor = ' id="senses"' if not bottom else ""
    label = "五感" if lang == "ja" else "Five senses"
    return f'<nav class="senses"{anchor} aria-label="{label}"><div>{"".join(links)}</div></nav>'


def categories(active, path=""):
    links = []
    for href, label in CATEGORIES[active]:
        current = ' aria-current="page"' if href == path else ""
        links.append(f'<a href="{href}"{current}>{label}</a>')
    return '<nav class="sense-categories" aria-label="カテゴリ"><div>' + "".join(links) + '</div></nav>'
