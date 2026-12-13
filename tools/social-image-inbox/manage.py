"""Issue or close one short-lived Instagram image upload link."""
import argparse
import hashlib
import json
import re
import secrets
import subprocess
import time
from urllib.parse import urlsplit


def execute(config, sql):
    subprocess.run(
        ["npx", "wrangler", "d1", "execute", "MEDIA", "--remote",
         "--config", config, "--command", sql, "--json"],
        stdout=subprocess.DEVNULL,
        check=True,
    )


def token_hash(token):
    return hashlib.sha256(token.encode("ascii")).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", default="wrangler.json")
    commands = parser.add_subparsers(dest="command", required=True)
    issue = commands.add_parser("issue")
    issue.add_argument("origin", help="HTTPS origin of the upload Worker")
    issue.add_argument("count", type=int, choices=range(1, 11))
    close = commands.add_parser("close")
    close.add_argument("batch_id")
    args = parser.parse_args()

    if args.command == "close":
        if not re.fullmatch(r"[a-f0-9]{32}", args.batch_id):
            parser.error("Invalid batch ID")
        execute(args.config, f"DELETE FROM batches WHERE id='{args.batch_id}'")
        return

    origin = urlsplit(args.origin)
    if (origin.scheme != "https" or not origin.hostname or origin.username or origin.password
            or origin.path not in ("", "/") or origin.query or origin.fragment):
        parser.error("Enter the HTTPS origin with no path")

    batch = secrets.token_hex(16)
    upload = secrets.token_hex(24)
    media = secrets.token_hex(24)
    expires = int(time.time()) + 24 * 3600
    execute(args.config, f"""
        INSERT INTO batches (id,upload_key,media_key,image_count,expires_at)
        VALUES ('{batch}','{token_hash(upload)}','{token_hash(media)}',{args.count},{expires})
    """)
    root = args.origin.rstrip("/")
    print(json.dumps({
        "batch_id": batch,
        "upload_url": f"{root}/upload/{upload}/",
        "media_urls": [f"{root}/media/{media}/{slot}" for slot in range(1, args.count + 1)],
        "expires_at": expires,
    }, indent=2))


if __name__ == "__main__":
    main()
