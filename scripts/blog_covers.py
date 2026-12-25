"""Makes the wide blog pictures (1200 x 675 JPEG) in public/blog-covers, used on the cards, at the top of a post and when a post is shared.

Run after adding a post or changing its cover:  python scripts/blog_covers.py [slug ...]
Needs Python with Pillow, and Node. Photos are cropped to fill; our 3D pictures stand on the sky colour of the site.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "blog-covers"
SIZE = (1200, 675)
SKY = (227, 236, 246)
MARGIN = 0.9  # how much of the height or width a 3D picture may fill

DUMP = "import { POSTS, picture } from './src/data/posts.js'; console.log(JSON.stringify(POSTS.map((p) => ({ slug: p.slug, at: p.cover.at ?? 0.5, ...picture(p.cover.id) }))))"


def cut_off(image):
    """True when something in a 3D picture runs out of the frame, so it must also run out of the cover."""
    alpha = image.getchannel("A")
    w, h = image.size
    sides = [alpha.crop(box) for box in ((0, 0, 1, h), (w - 1, 0, w, h), (0, 0, w, 1), (0, h - 1, w, h))]
    return any(sum(a > 60 for a in side.getdata()) > 0.03 * max(side.size) for side in sides)


def cover(post):
    image = Image.open(ROOT / "public" / post["src"].lstrip("/")).convert("RGBA")
    if post.get("model") and cut_off(image):
        page = Image.new("RGBA", image.size, SKY + (255,))
        page.alpha_composite(image)
        image = page
    elif post.get("model"):
        image = image.crop(image.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox())
        scale = min(SIZE[0] * MARGIN / image.width, SIZE[1] * MARGIN / image.height)
        image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
        page = Image.new("RGB", SIZE, SKY)
        page.paste(image, ((SIZE[0] - image.width) // 2, (SIZE[1] - image.height) // 2), image)
        return page
    scale = max(SIZE[0] / image.width, SIZE[1] / image.height)
    image = image.convert("RGB").resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    left, top = (image.width - SIZE[0]) // 2, round((image.height - SIZE[1]) * post["at"])
    return image.crop((left, top, left + SIZE[0], top + SIZE[1]))


posts = json.loads(subprocess.run(["node", "--input-type=module", "-e", DUMP], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True).stdout)
OUT.mkdir(exist_ok=True)
for post in posts:
    if len(sys.argv) == 1 or post["slug"] in sys.argv[1:]:
        file = OUT / f"{post['slug']}.jpg"
        cover(post).save(file, quality=84, optimize=True, progressive=True)
        print(file.name, file.stat().st_size // 1024, "KB")
