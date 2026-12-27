"""Collect real Sukhoi Su-35 photos from Wikimedia Commons into images/_candidates.

Uses MD5-derived /thumb/ URLs (1280px) via the images.weserv.nl resize proxy,
with a direct upload.wikimedia.org fallback. Also writes contact sheets for
visual selection.
"""
import hashlib
import json
import subprocess
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/su35-site")
OUT = BASE / "images" / "_candidates"
WORK = BASE / "_work"
OUT.mkdir(parents=True, exist_ok=True)
WIDTH = 1280

data = json.loads((WORK / "titles.json").read_text(encoding="utf-8"))
titles_all = [t[len("File:"):] for t in data["titles"]]


def score(t):
    s = t.lower()
    v = 0
    for k in ("su-35", "su35", "suchoi 35", "sukhoi su-35", "su-35s", "su-35bm"):
        if k in s:
            v += 10
    for k in ("901", "knights", "falcons", "flanker", "maks", "aviamix"):
        if k in s:
            v += 3
    for k in ("mig-", "mikoyan", "mi-12", "su-27", "su-30", "su-34", "ssj-", "tupolev", "il-", "yak-", "stamp"):
        if k in s and "su-35" not in s.replace(" ", "-") and "su35" not in s:
            v -= 12
    return v


ranked = sorted(titles_all, key=lambda t: (-score(t), t))
TITLES = ranked[:160]


def commons_thumb(title):
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{WIDTH}px-{q}"


def proxy_url(title):
    return ("https://images.weserv.nl/?url="
            + urllib.parse.quote(commons_thumb(title).replace("https://", ""), safe="")
            + f"&w={WIDTH}")


def fetch(pair):
    i, title = pair
    cid = f"c{i:03d}"
    dst = OUT / (cid + ".jpg")
    if dst.exists() and dst.stat().st_size > 20000:
        return cid, True
    tmp = WORK / ("raw_" + cid)
    urls = [proxy_url(title), commons_thumb(title)]
    for url in urls:
        for attempt in range(2):
            try:
                code = subprocess.check_output(
                    ["curl", "-sS", "-L", "--max-time", "25", "-A", "Mozilla/5.0",
                     url, "-o", str(tmp), "-w", "%{http_code}"],
                    stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
            except Exception:
                code = "000"
            if code == "200":
                try:
                    im = Image.open(tmp).convert("RGB")
                    if im.width < 600:
                        raise ValueError("too small")
                    im.save(dst, "JPEG", quality=88)
                    print(cid, "OK", im.size, title[:64], flush=True)
                    return cid, True
                except Exception as e:
                    print(cid, "BAD", str(e)[:40], flush=True)
            time.sleep(0.5)
    print(cid, "FAIL", title[:64], flush=True)
    return cid, False


with ThreadPoolExecutor(max_workers=6) as pool:
    futs = [pool.submit(fetch, p) for p in enumerate(TITLES, 1)]
    for f in as_completed(futs):
        f.result()

records = []
for i, title in enumerate(TITLES, 1):
    cid = f"c{i:03d}"
    p = OUT / (cid + ".jpg")
    if p.exists():
        records.append({
            "id": cid, "title": title, "url": commons_thumb(title),
            "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title.replace(" ", "_")),
            "bytes": p.stat().st_size, "score": score(title),
        })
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
               f'{r["id"]}  {r["title"].encode("ascii", "replace").decode()[:34]}', fill=(20, 20, 20))
    out = WORK / f"contact{page + 1}.jpg"
    sheet.save(out, "JPEG", quality=90)
    print("contact sheet ->", out, flush=True)
print("candidates", len(TITLES), "downloaded", len(records), flush=True)
