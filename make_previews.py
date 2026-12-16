"""Optional, incremental WebP export. Run before update_albums.py."""
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
from update_albums import ROOT, scan_albums
from urllib.parse import unquote


def export(src):
    source = ROOT / unquote(src)
    target = ROOT / 'previews' / (unquote(src) + '.webp')
    if target.exists() and target.stat().st_mtime >= source.stat().st_mtime:
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        if image.width <= 720 or getattr(image, 'is_animated', False):
            return
        photo = ImageOps.exif_transpose(image)
        photo.thumbnail((720, 1440))
        photo.save(target, quality=82, method=3, icc_profile=image.info.get('icc_profile'))


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(export, (p['src'] for a in scan_albums() for p in a['photos'])))
