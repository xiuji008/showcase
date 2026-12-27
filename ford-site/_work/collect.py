"""Collect real Ford-class photos from Wikimedia Commons.

1) read cat_files.json (BFS result from enumerate.py)
2) query Commons API in batches for imageinfo (1280px thumb URL, size, mime)
3) download thumbnails concurrently into images/_candidates/
4) build candidates.json + contact sheets for visual selection
"""
import json
import subprocess
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/ford-site")
OUT = BASE / "images" / "_candidates"
WORK = BASE / "_work"
API = "https://commons.wikimedia.org/w/api.php"
UA = "WorkBuddyShowcase/1.0 (static site research)"
WIDTH = 1280
MAX_FILES = 460

SKIP_WORDS = ("stamp", "envelope", "cover", "logo", "patch", "emble",
              "diagram", "drawing", "scheme", "chart", "map", "poster", "sign",
              "badge", "flag", "coat of arms", "model", "toy", "3d ", "render",
              "silhouette", "icon", "cutaway", "blueprint", "plaque", "coin",
              "poster", "insignia", "seal of", "crest")

cat = json.loads((WORK / "cat_files.json").read_text(encoding="utf-8"))
titles = list(cat["files"].keys())


def keep(t):
    low = t.lower()
    if not low.startswith("file:"):
        return False
    if not low.endswith((".jpg", ".jpeg", ".png")):
        return False
    return not any(w in low for w in SKIP_WORDS)


titles = [t for t in titles if keep(t)]
# category priority: general views / flight deck / operations first (best real photos)
PRIORITY = ["Category:General views of USS Gerald R. Ford (CVN-78)",
            "Category:USS Gerald R. Ford (CVN-78) flight deck",
            "Category:USS Gerald R. Ford (CVN-78)",
            "Category:USS Gerald R. Ford (CVN-78) during Operation Epic Fury",
            "Category:Aircraft launches from USS Gerald R. Ford (CVN-78)",
            "Category:USS Gerald R. Ford (CVN-78) hangar deck",
            "Category:Commissioning of USS Gerald R. Ford (CVN-78)",
            "Category:Aboard USS Gerald R. Ford (CVN-78)"]
rank = {c: i for i, c in enumerate(PRIORITY)}
titles.sort(key=lambda t: (rank.get(cat["files"][t], 99), t.lower()))
titles = titles[:MAX_FILES]
print("titles after filter", len(titles), flush=True)


def api_batch(batch):
    q = {"action": "query", "prop": "imageinfo", "iiprop": "url|size|mime",
         "iiurlwidth": str(WIDTH), "titles": "|".join(batch), "format": "json"}
    url = API + "?" + urllib.parse.urlencode(q)
    for a in range(3):
        r = subprocess.run(["curl", "-sS", "-L", "--max-time", "40", "-A", UA, url],
                           capture_output=True, text=True)
        try:
            return json.loads(r.stdout)
        except Exception:
            time.sleep(1.5)
    return {}


meta = []
batches = [titles[i:i + 30] for i in range(0, len(titles), 30)]
with ThreadPoolExecutor(max_workers=5) as pool:
    futs = {pool.submit(api_batch, b): b for b in batches}
    for f in as_completed(futs):
        d = f.result()
        for p in d.get("query", {}).get("pages", {}).values():
            ii = p.get("imageinfo", [{}])[0]
            if "thumburl" not in ii:
                continue
            meta.append({"title": p["title"], "url": ii["thumburl"],
                        "page": ii.get("descriptionurl", ""),
                        "w": ii.get("width", 0), "h": ii.get("height", 0),
                        "cat": cat["files"].get(p["title"], "")})
        print("meta batch done", len(meta), flush=True)

meta.sort(key=lambda r: r["title"].lower())
records = []
for i, r in enumerate(meta, 1):
    r["id"] = f"c{i:03d}"
    records.append(r)
(WORK / "candidates.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
print("meta records", len(records), flush=True)


def fetch(r):
    dst = OUT / (r["id"] + ".jpg")
    if dst.exists() and dst.stat().st_size > 20000:
        return r["id"], True
    tmp = WORK / ("raw_" + r["id"])
    urls = [r["url"],
            "https://images.weserv.nl/?url=" + urllib.parse.quote(r["url"].replace("https://", ""), safe="") + f"&w={WIDTH}"]
    for url in urls:
        for attempt in range(2):
            cmd = ["curl", "-sS", "-L", "--max-time", "35", "-A", "Mozilla/5.0",
                   url, "-o", str(tmp), "-w", "%{http_code}"]
            try:
                code = subprocess.check_output(cmd, stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
            except Exception:
                code = "000"
            if code == "200":
                try:
                    im = Image.open(tmp).convert("RGB")
                    if im.width < 500:
                        raise ValueError("too small")
                    im.save(dst, "JPEG", quality=88)
                    print(r["id"], "OK", im.size, r["title"][:56], flush=True)
                    tmp.unlink(missing_ok=True)
                    return r["id"], True
                except Exception as e:
                    print(r["id"], "BAD", str(e)[:40], flush=True)
            time.sleep(1.0)
    tmp.unlink(missing_ok=True)
    return r["id"], False


with ThreadPoolExecutor(max_workers=6) as pool:
    futs = [pool.submit(fetch, r) for r in records]
    ok = [f.result()[1] for f in as_completed(futs)]
print("downloaded", sum(ok), "/", len(records), flush=True)

records = [r for r in records if (OUT / (r["id"] + ".jpg")).exists()]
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
               f'{r["id"]}  {r["title"][5:39]}', fill=(20, 20, 20))
    out = WORK / f"contact{page + 1}.jpg"
    sheet.save(out, "JPEG", quality=88)
    print("contact sheet ->", out, flush=True)
