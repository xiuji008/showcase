"""Fetch remaining Commons F-35 photos through the images.weserv.nl resize proxy.

Wikimedia's upload host rate-limits shared IPs (429); the proxy fetches and caches
the same public thumbnails and is much more reliable for bulk collection.
"""
import ast
import hashlib
import json
import subprocess
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/f35-site")
OUT = BASE / "_work" / "_candidates"
WORK = BASE / "_work"
WIDTH = 1280

src = (WORK / "collect_f35.py").read_text(encoding="utf-8")
TITLES = next(ast.literal_eval(n.value) for n in ast.parse(src).body
              if isinstance(n, ast.Assign) and any(getattr(t, "id", None) == "TITLES" for t in n.targets))


def commons_thumb(title):
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{WIDTH}px-{q}"


def proxy_url(title):
    return "https://images.weserv.nl/?url=" + urllib.parse.quote(commons_thumb(title).replace("https://", ""), safe="") + f"&w={WIDTH}"


def fetch(pair):
    i, title = pair
    cid = f"c{i:02d}"
    dst = OUT / (cid + ".jpg")
    if dst.exists() and dst.stat().st_size > 20000:
        return cid, True
    tmp = WORK / ("praw_" + cid)
    url = proxy_url(title)
    for attempt in range(3):
        cmd = ["curl", "-sS", "-L", "--max-time", "25", "-A", "Mozilla/5.0",
               url, "-o", str(tmp), "-w", "%{http_code}"]
        try:
            code = subprocess.check_output(cmd, stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
        except Exception:
            code = "000"
        if code == "200":
            try:
                im = Image.open(tmp).convert("RGB")
                if im.width < 600:
                    raise ValueError("too small")
                im.save(dst, "JPEG", quality=88)
                print(cid, "OK", im.size, title[:58], flush=True)
                return cid, True
            except Exception as e:
                print(cid, "BAD", str(e)[:40], flush=True)
        else:
            print(cid, "HTTP", code, "retry", attempt, flush=True)
        time.sleep(2.0)
    if tmp.exists():
        tmp.unlink()
    return cid, False


results = []
with ThreadPoolExecutor(max_workers=4) as pool:
    futs = [pool.submit(fetch, p) for p in enumerate(TITLES, 1)]
    for f in as_completed(futs):
        results.append(f.result())

records = []
for i, title in enumerate(TITLES, 1):
    cid = f"c{i:02d}"
    p = OUT / (cid + ".jpg")
    if p.exists():
        records.append({"id": cid, "title": title, "url": commons_thumb(title),
                        "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title.replace(" ", "_")),
                        "bytes": p.stat().st_size})
(WORK / "candidates.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")

cols, cw, ch, per = 5, 300, 215, 25
for page in range((len(records) + per - 1) // per):
    chunk = records[page * per:(page + 1) * per]
    sheet = Image.new("RGB", (cols * cw, 5 * ch), (245, 245, 245))
    d = ImageDraw.Draw(sheet)
    for idx, r in enumerate(chunk):
        im = Image.open(OUT / (r["id"] + ".jpg"))
        im.thumbnail((cw - 10, ch - 36), Image.LANCZOS)
        x = (idx % cols) * cw + (cw - im.width) // 2
        y = (idx // cols) * ch + 3
        sheet.paste(im, (x, y))
        d.text(((idx % cols) * cw + 6, (idx // cols) * ch + ch - 28),
               f'{r["id"]}  {r["title"][:34]}', fill=(20, 20, 20))
    out = WORK / f"contact{page + 1}.jpg"
    sheet.save(out, "JPEG", quality=88)
    print("contact sheet ->", out, flush=True)
print("total", len(records), "succeeded", sum(1 for _, ok in results if ok), flush=True)
