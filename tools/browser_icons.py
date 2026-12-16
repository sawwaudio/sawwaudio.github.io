"""Browser tab, bookmark and home screen links shared by the static builders."""


def icon_links(directory, manifest="site.webmanifest", sizes=(16, 32, 48)):
    links = [
        f'<link rel="icon" type="image/png" sizes="{size}x{size}" href="{directory}/favicon-{size}.png">'
        for size in sizes
    ]
    links.extend([
        f'<link rel="icon" type="image/svg+xml" sizes="any" href="{directory}/favicon.svg">',
        f'<link rel="apple-touch-icon" sizes="180x180" href="{directory}/apple-touch-icon.png">',
        f'<link rel="manifest" href="{directory}/{manifest}">',
    ])
    return "\n".join(links)
