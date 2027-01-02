"""Build independent catalog mirrors in the Pages artifact, never in Git."""
import json
from pathlib import Path
import struct
import subprocess
import zlib

SITE = Path("_site")
HOME = "https://manatan-community.github.io/extensions/"
DISCORD = "https://discord.gg/Aabn2HadF3"
CATALOGS = {
    "mihon": ("keiyoushi/extensions", "9add655a78e96c4ec7a53ef89dccb557cb5d767489fac5e785d671a5a75d4da2"),
    "aniyomi": ("yuzono/anime-repo", "cbec121aa82ebb02aaa73806992e0368a97d47b5451ed6524816d03084c45905"),
}
ICONS = {
    "manatan": "https://manatan.com/assets/apple-touch-icon.png",
    "mihon": "https://raw.githubusercontent.com/mihonapp/mihon/main/.github/assets/logo.png",
    "aniyomi": "https://raw.githubusercontent.com/aniyomiorg/aniyomi/main/.github/assets/logo.png",
}


def fetch(url, limit):
    return subprocess.check_output([
        "curl", "-qfsS", "--proto", "=https", "--retry", "3",
        "--max-time", "40", "--max-filesize", str(limit), url,
    ])


def clean_png(data):
    # Keep only image chunks, never EXIF, text or editor metadata.
    result = bytearray(b"\x89PNG\r\n\x1a\n")
    if not data.startswith(result):
        raise ValueError("Expected PNG")
    pos = 8
    while pos < len(data):
        size, kind = struct.unpack_from(">I4s", data, pos)
        end = pos + size + 12
        if end > len(data) or zlib.crc32(data[pos+4:end-4]) != int.from_bytes(data[end-4:end], "big"):
            raise ValueError("Invalid PNG chunk")
        if pos == 8:
            width, height = struct.unpack_from(">II", data, pos + 8)
            if kind != b"IHDR" or not 1 <= width == height <= 2048:
                raise ValueError("Invalid icon size")
        if kind in (b"IHDR", b"PLTE", b"tRNS", b"sRGB", b"gAMA", b"IDAT", b"IEND"):
            result.extend(data[pos:end])
        if kind == b"IEND":
            return result
        pos = end
    raise ValueError("Incomplete PNG")


def mirror(data, key):
    catalog = json.loads(data)
    entries = catalog["extensionList"]["extensions"]
    if catalog["signingKey"] != key or not entries or not catalog["name"]:
        raise ValueError("Unexpected publisher or empty catalog")
    for entry in entries:
        resources = entry["resources"]
        if not entry["packageName"] or not resources["apkUrl"].startswith("https://"):
            raise ValueError("Missing package or absolute download URL")
        for field in ("iconUrl", "jarUrl"):
            if resources.get(field) and not resources[field].startswith("https://"):
                raise ValueError("Unresolved resource")
    catalog["contact"].update(website=HOME, discord=DISCORD)
    return catalog


def main():
    for name, url in ICONS.items():
        icon = SITE / f"store-{name}.png"
        try:
            icon.write_bytes(clean_png(fetch(url, 2097152)))
        except (ValueError, struct.error, subprocess.CalledProcessError):
            if not icon.is_file():
                raise
            print(f"Using bundled {name} icon")
    for name, (source, key) in CATALOGS.items():
        raw = fetch(f"https://raw.githubusercontent.com/{source}/repo/index.json", 16777216)
        index = mirror(raw, key)
        directory = SITE / name
        directory.mkdir(exist_ok=True)
        about = {k: index[k] for k in ("name", "contact")}
        for file, value in (("index.json", index), ("about.json", about)):
            (directory / file).write_text(json.dumps(value, separators=(",", ":")), encoding="utf-8")
        (directory / "icon.png").write_bytes((SITE / f"store-{name}.png").read_bytes())
        (directory / "index.html").write_text('<!doctype html><meta http-equiv="refresh" content="0;url=../"><a href="../">Store</a>')
        print(name, len(index["extensionList"]["extensions"]))


if __name__ == "__main__":
    main()
