"""Browser policy for the static sites. GitHub Pages does not support custom headers."""
import base64
import hashlib
import html
import re


PLAYS_URL = "https://saww-sae-plays.ss2d5s-gg.chatgpt.site/v1/plays"


def protect(document, checkout=None):
    # Rebuilding the app navigation must not duplicate or retain stale policy tags.
    document = re.sub(r'<!-- site-policy -->.*?<!-- /site-policy -->\n?', '', document, flags=re.S)
    scripts = ["'self'"]
    for code in re.findall(r'<script>(.*?)</script>', document, flags=re.S):
        if not code.lstrip().startswith(('const target = new URL(', '(function(){var w=document.querySelector("#appbar')):
            raise ValueError("Unexpected inline script")
        digest = hashlib.sha256(code.encode()).digest()
        scripts.append("'sha256-" + base64.b64encode(digest).decode() + "'")
    directives = [
        "default-src 'self'", "base-uri 'none'", "object-src 'none'",
        "script-src " + " ".join(scripts), "script-src-attr 'none'",
        "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https://i.ytimg.com https://sawwaudio.github.io/sound-archeology/",
        "media-src 'self' https://sawwaudio.github.io/sound-archeology/",
        "frame-src https://www.instagram.com https://www.youtube-nocookie.com",
        "connect-src 'self'" + (" " + checkout.rstrip("/") if checkout else "")
        + (" " + PLAYS_URL if '/saw/assets/plays.js?' in document else ""),
        "form-action 'self'", "upgrade-insecure-requests",
    ]
    policy = html.escape("; ".join(directives), quote=False)
    tags = f'''<!-- site-policy -->
<meta http-equiv="Content-Security-Policy" content="{policy}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="tdm-reservation" content="1">
<meta name="tdm-policy" content="https://sawwaudio.github.io/audio-ecosystem/ai-policy.html">
<!-- /site-policy -->
'''
    return re.sub(r'(<meta charset="utf-8">)\n?', lambda m: m[1] + tags, document, count=1, flags=re.I)
