#!/usr/bin/env python3
"""Web copies of the public-domain plans and views held in data/plans, with their captions, for the front page and the register.

    python3 tools/world/build-archive.py      (needs Pillow; run by hand when data/plans changes; the output is committed)

Only items whose manifest records "Public domain", "No restrictions" or "CC0" are used; anything else stays out.
Writes web/home/img/archive/<site>-<n>.webp (long side 1400 px) and web/home/img/archive/index.json.
Captions are taken from each manifest entry (Wikimedia Commons metadata): nothing is retitled or re-dated by hand.
"""
import json, os, re, shutil
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PL, OUT = os.path.join(root, 'data/plans'), os.path.join(root, 'web/home/img/archive')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
OK = {'Public domain', 'No restrictions', 'CC0'}
clean = lambda s: re.sub(r'\s+', ' ', str(s or '')).strip()
index = []
for site in sorted(os.listdir(PL)):
    mf = os.path.join(PL, site, 'manifest.json')
    if not os.path.exists(mf): continue
    n = 0
    for it in json.load(open(mf)).get('items', []):
        lic = it.get('licence') or it.get('license'); src = os.path.join(PL, site, it.get('saved') or '-')
        if lic not in OK or not os.path.isfile(src): continue
        n += 1; f = f'{site}-{n}.webp'
        im = ImageOps.exif_transpose(Image.open(src)).convert('RGB'); im.thumbnail((1400, 1400), Image.LANCZOS); im.save(os.path.join(OUT, f), 'WEBP', quality=72, method=6)
        y = re.search(r'(\d{4})', it.get('date') or '')
        author = clean(str(it.get('author') or '').split('\n')[0]); author = re.sub(r'Unknown authorUnknown author|AnonymousUnknown author', 'Unknown', author); author = re.sub(r'\s*\(1[5-9]\.\..*$', '', author)[:80]
        holder = clean(str(it.get('credit') or '').split('\n')[0]); hm = re.match(r'https?://(?:www\.)?([^/]+)', holder); holder = hm.group(1) if hm else re.sub(r'^This is an image from the ', '', holder)[:110]
        index.append({'site': site, 'f': f, 'w': im.width, 'h': im.height, 'role': it.get('role') or 'plan',
                      'title': clean(re.sub(r'\.[A-Za-z]+$', '', it['file'].replace('File:', '')))[:140], 'author': author, 'year': y.group(1) if y and int(y.group(1)) < 1950 else '',
                      'holder': holder, 'licence': lic, 'page': it.get('page')})
        print(f, im.size, os.path.getsize(os.path.join(OUT, f)) // 1024, 'kB')
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), indent=1, ensure_ascii=False)
print(len(index), 'plates')
