"""Download Su-30 real photos from Sina military photo galleries (public media)."""
import os
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/su30-site/_work")
OUT = BASE / "web_candidates"
OUT.mkdir(exist_ok=True)
urls = [u.strip() for u in (BASE / "sina_urls.txt").read_text(encoding="utf-8").splitlines() if u.strip()]
urls = [u.replace("http://", "https://") for u in urls]


def fetch(pair):
    i, u = pair
    cid = f"s{i:02d}"
    dst = OUT / (cid + ".jpg")
    if dst.exists() and dst.stat().st_size > 15000:
        return cid, True
    tmp = BASE / ("sinaraw_" + cid)
    for attempt in range(3):
        cmd = ["curl", "-k", "-sS", "-L", "--max-time", "25", "-A", "Mozilla/5.0",
               u, "-o", str(tmp), "-w", "%{http_code}"]
        try:
            code = subprocess.check_output(cmd, stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
        except Exception:
            code = "000"
        if code == "200":
            try:
                im = Image.open(tmp).convert("RGB")
                if im.width < 500:
                    raise ValueError("too small")
                if max(im.size) > 1600:
                    im.thumbnail((1600, 1600), Image.LANCZOS)
                im.save(dst, "JPEG", quality=88)
                return cid, True
            except Exception:
                pass
        time.sleep(1.0)
    if tmp.exists():
        tmp.unlink()
    return cid, False


results = []
with ThreadPoolExecutor(max_workers=6) as pool:
    futs = [pool.submit(fetch, p) for p in enumerate(urls, 1)]
    for f in as_completed(futs):
        results.append(f.result())
ok = [cid for cid, good in results if good]
print("downloaded", len(ok), "of", len(urls), flush=True)

records = [(cid, urls[int(cid[1:]) - 1]) for cid in sorted(ok)]
(BASE / "sina_records.json").write_text(
    __import__("json").dumps([{"id": c, "url": u} for c, u in records], ensure_ascii=False, indent=2), encoding="utf-8")

cols, cw, ch, per = 5, 300, 215, 25
for page in range((len(records) + per - 1) // per):
    chunk = records[page * per:(page + 1) * per]
    sheet = Image.new("RGB", (cols * cw, 5 * ch), (245, 245, 245))
    d = ImageDraw.Draw(sheet)
    for idx, (cid, u) in enumerate(chunk):
        im = Image.open(OUT / (cid + ".jpg"))
        im.thumbnail((cw - 10, ch - 36), Image.LANCZOS)
        x = (idx % cols) * cw + (cw - im.width) // 2
        y = (idx // cols) * ch + 3
        sheet.paste(im, (x, y))
        d.text(((idx % cols) * cw + 6, (idx // cols) * ch + ch - 28),
               f'{cid}  {u.split("/")[-1][:26]}', fill=(20, 20, 20))
    out = BASE / f"sina_contact{page + 1}.jpg"
    sheet.save(out, "JPEG", quality=88)
    print("contact ->", out, flush=True)
