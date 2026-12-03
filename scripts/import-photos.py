"""Import generated source images into public/assets/img as optimised webp.

Usage: python3 scripts/import-photos.py <source_dir>
Source files are matched by prefix (e.g. avatar_girl_*.jpg). Existing outputs are
never overwritten unless --force is passed.
"""
import glob
import os
import sys

from PIL import Image

SRC = sys.argv[1]
FORCE = "--force" in sys.argv
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "img")

# prefix -> (output path, max long edge, optional crop box as fractions l,t,r,b)
JOBS = {
    "avatar_girl": ("profile/avatar.webp", 640, None),
    "hero_visual": ("hero/hero-bedroom.webp", 1400, None),
    "photo_desk": ("photos/desk.webp", 1200, None),
    "photo_cake": ("photos/cake.webp", 1000, None),
    "photo_kitten": ("photos/kitten.webp", 1000, None),
    "photo_phone": ("photos/phone.webp", 1000, None),
    "photo_ferris": ("photos/ferris.webp", 1200, None),
    "photo_sakura": ("photos/sakura.webp", 1000, None),
    "photo_plush": ("photos/plush.webp", 1000, None),
    "photo_vanity": ("photos/vanity.webp", 1200, None),
    # the CD case render has a black margin – crop to the printed sleeve
    "album_starlight": ("covers/starlight.webp", 600, (0.135, 0.095, 0.915, 0.915)),
    "album_butterfly": ("covers/butterfly.webp", 600, None),
    "album_cherry": ("covers/cherry.webp", 600, (0.04, 0.04, 0.96, 0.96)),
}

for prefix, (rel, edge, crop) in JOBS.items():
    matches = sorted(glob.glob(os.path.join(SRC, prefix + "_*.*")))
    if not matches:
        print("missing", prefix)
        continue
    dst = os.path.join(OUT, rel)
    if os.path.exists(dst) and not FORCE:
        print("skip (exists)", rel)
        continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(matches[-1]).convert("RGB")
    if crop:
        w, h = im.size
        im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    im.thumbnail((edge, edge), Image.LANCZOS)
    im.save(dst, "WEBP", quality=84, method=6)
    # small thumbnail for lists / lazy previews
    th = im.copy()
    th.thumbnail((360, 360), Image.LANCZOS)
    th.save(dst.replace(".webp", ".thumb.webp"), "WEBP", quality=78, method=6)
    print("ok", rel, im.size)
