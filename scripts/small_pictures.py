"""Makes the small copies of the lesson pictures, photos and blog covers, so a small place on the page loads a small file.
    py -3.13 scripts/small_pictures.py
picture.webp -> s/picture-160.webp, -480.webp, -720.webp (and for the .jpg covers also -1200.webp). src/lib/img.js picks one.
Only makes what is missing or older than its picture; run it after adding or changing a picture."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

PUBLIC = Path(__file__).resolve().parent.parent / 'public'
WIDTHS = {'academy': (160, 480, 720), 'academy/photos': (160, 480, 720), 'blog-covers': (480, 720, 1200)}


def make(job):
    src, out, width = job
    with Image.open(src) as im:
        im = im.convert('RGBA' if im.has_transparency_data else 'RGB')
        w = min(width, im.width)
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS, reducing_gap=3).save(out, 'WEBP', quality=80, method=4)  # method 6 takes a minute for one see-through picture and saves little
    return out.stat().st_size


jobs = []
for folder, widths in WIDTHS.items():
    (PUBLIC / folder / 's').mkdir(exist_ok=True)
    for src in sorted((PUBLIC / folder).glob('*.*')):
        if src.suffix not in ('.webp', '.jpg'):
            continue
        for w in widths:
            out = src.parent / 's' / f'{src.stem}-{w}.webp'
            if not out.exists() or out.stat().st_mtime < src.stat().st_mtime:
                jobs.append((src, out, w))
with ThreadPoolExecutor(4) as pool:
    sizes = list(pool.map(make, jobs))
print(len(sizes), 'files,', sum(sizes) // 1024, 'KB')
