"""Read-only supplement to Upload-Post. Public profile embeds show recent posts only."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen


def fetch(path):
    with urlopen("https://www.instagram.com/" + path, timeout=15) as response:
        return response.read().decode()


def recent(html):
    # Ignore individual slides of carousels. Only the parent post has a permalink.
    return re.findall(r'"shortcode_media":\{[^{}]*?"shortcode":"([\w-]+)"',
                      html.replace(r'\"', '"'))


class Caption(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = False

    def handle_starttag(self, tag, attrs):
        if tag in ("style", "script"):
            self.skip = True

    def handle_endtag(self, tag):
        if tag in ("style", "script"):
            self.skip = False

    def handle_data(self, data):
        if not self.skip and data.strip():
            self.parts.append(data.strip())


def main():
    site = json.loads((Path(__file__).resolve().parents[1] / "saw/data/site.json").read_text())
    paths = {e["post"].split("/")[-2]: e["post"].split("/")[-3] for e in site["sawwSchedule"]}
    for code in sys.argv[1:]:
        if not re.fullmatch(r"[A-Za-z0-9_-]{5,20}", code):
            raise ValueError("Expected a post shortcode")
        paths.setdefault(code, "p")
    missing = []
    for account in ("saw___official", "souta_shinozaki"):
        try:
            codes = recent(fetch(account + "/embed/"))
            if not codes:
                missing.append(account)
            for code in codes:
                paths.setdefault(code, "p")
        except (OSError, UnicodeError):
            missing.append(account)
    for code, kind in paths.items():
        url = f"{kind}/{code}/"
        try:
            parser = Caption()
            parser.feed(fetch(url + "embed/captioned/"))
            body = " ".join(parser.parts)
            if "View profile" not in body or "Add a comment" not in body:
                missing.append(code)
            print(json.dumps({"post": url, "text": body}, ensure_ascii=False))
        except (OSError, UnicodeError):
            missing.append(code)
    if missing:
        sys.exit("Incomplete, check manually: " + ", ".join(missing))


if __name__ == "__main__":
    main()
