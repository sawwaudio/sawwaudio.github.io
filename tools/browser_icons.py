"""Browser tab, bookmark and home screen links shared by the static builders."""


def icon_links(directory, manifest="site.webmanifest", sizes=(16, 32, 48), *, touch="apple-touch-icon.png"):
    links = [
        f'<link rel="icon" type="image/png" sizes="{size}x{size}" href="{directory}/favicon-{size}.png">'
        for size in sizes
    ]
    links.extend([
        f'<link rel="icon" type="image/svg+xml" sizes="any" href="{directory}/favicon.svg">',
        f'<link rel="apple-touch-icon" sizes="180x180" href="{directory}/{touch}">',
        f'<link rel="manifest" href="{directory}/{manifest}">',
    ])
    return "\n".join(links)


def refresh_bookmarks():
    """Refresh only the bookmark metadata, preserving hand-maintained site sections."""
    from pathlib import Path
    import re
    root = Path(__file__).resolve().parents[1]
    for slug in ("", "download/", "download/mac/", "download/windows/", "daww/", "doww/", "axiom-vision/"):
        name = {"daww/": "DAWW", "doww/": "DOWW", "axiom-vision/": "SAV"}.get(slug, "SAE")
        directory = {"SAV": "axiom"}.get(name, name.lower())
        base = "/assets/apps/" + directory
        if name in ("DAWW", "SAV"):
            links = icon_links(base).replace("\n", "")
        else:
            touch = "/doww/app/icon-180.png" if name == "DOWW" else base + "/apple-touch-icon.png"
            links = (f'<link rel="icon" type="image/svg+xml" href="{base}/favicon.svg">'
                     f'<link rel="apple-touch-icon" sizes="180x180" href="{touch}">')
        for lang in ("", "en/"):
            page = root / lang / slug / "index.html"
            if not page.exists():
                continue
            head, body = page.read_text().split("</head>", 1)
            head = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>|<meta name="(?:apple-mobile-web-app-title|application-name)"[^>]*>', '', head)
            tags = (f'<title>{name}</title><meta name="apple-mobile-web-app-title" content="{name}">'
                    f'<meta name="application-name" content="{name}">' + links)
            head = re.sub(r'<title>.*?</title>', tags, head, count=1)
            page.write_text(head + "</head>" + body)


if __name__ == "__main__":
    refresh_bookmarks()
