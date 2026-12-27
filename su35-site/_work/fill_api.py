"""Fill missing candidate photos using Commons API imageinfo thumburl (batch, 50 titles)."""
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
WIDTH = 1280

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


def commons_thumb(title):
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{WIDTH}px-{q}"


data = json.loads((WORK / "titles.json").read_text(encoding="utf-8"))
titles_all = [t[len("File:"):] for t in data["titles"]]
ranked = sorted(titles_all, key=lambda t: (-score(t), t))
TITLES = ranked[:160]

cand_json = WORK / "candidates.json"
if cand_json.exists():
    existing = json.loads(cand_json.read_text(encoding="utf-8"))
else:
    existing = []
    for i, t in enumerate(TITLES, 1):
        p = OUT / f"c{i:03d}.jpg"
        if p.exists() and p.stat().st_size > 20000:
            existing.append({
                "id": f"c{i:03d}", "title": t, "url": commons_thumb(t),
                "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(t.replace(" ", "_")),
                "bytes": p.stat().st_size, "score": score(t),
            })
    existing.sort(key=lambda r: r["id"])
have = {r["title"] for r in existing}
missing = [t for t in TITLES if t not in have]
print("missing", len(missing), flush=True)


def api(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    for _ in range(3):
        try:
            out = subprocess.check_output(
                ["curl", "-sS", "-L", "--max-time", "30", "-A", "Mozilla/5.0", url],
                stderr=subprocess.STDOUT).decode("utf-8", "replace")
            return json.loads(out)
        except Exception as e:
            print("API retry", str(e)[:60], flush=True)
            time.sleep(2)
    return {}


urls = {}
for i in range(0, len(missing), 40):
    chunk = missing[i:i + 40]
    d = api({"action": "query", "titles": "|".join("File:" + t for t in chunk),
             "prop": "imageinfo", "iiprop": "url", "iiurlwidth": str(WIDTH),
             "format": "json"})
    for p in d.get("query", {}).get("pages", {}).values():
        if "imageinfo" in p:
            title = p["title"][len("File:"):]
            u = p["imageinfo"][0].get("thumburl") or p["imageinfo"][0].get("url")
            if u:
                urls[title] = u
    print("api batch", i, "urls", len(urls), flush=True)
    time.sleep(0.6)

next_id = max([int(r["id"][1:]) for r in existing] + [160]) + 1


def fetch(pair):
    cid, title, url = pair
    dst = OUT / (cid + ".jpg")
    tmp = WORK / ("api_" + cid)
    for u in (url, "https://images.weserv.nl/?url=" + urllib.parse.quote(url.replace("https://", ""), safe="") + f"&w={WIDTH}"):
        try:
            code = subprocess.check_output(
                ["curl", "-sS", "-L", "--max-time", "30", "-A", "Mozilla/5.0",
                 u, "-o", str(tmp), "-w", "%{http_code}"],
                stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
        except Exception:
            code = "000"
        if code == "200":
            try:
                im = Image.open(tmp).convert("RGB")
                if im.width < 600:
                    raise ValueError("too small")
                im.save(dst, "JPEG", quality=88)
                print(cid, "OK", im.size, title[:60], flush=True)
                return {"id": cid, "title": title, "url": commons_thumb(title),
                        "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title.replace(" ", "_")),
                        "bytes": dst.stat().st_size, "score": score(title)}
            except Exception as e:
                print(cid, "BAD", str(e)[:40], flush=True)
    print(cid, "FAIL", title[:60], flush=True)
    return None


jobs = [(f"c{next_id + k:03d}", t, urls[t]) for k, t in enumerate(missing) if t in urls]
with ThreadPoolExecutor(max_workers=6) as pool:
    futs = [pool.submit(fetch, j) for j in jobs]
    for f in as_completed(futs):
        r = f.result()
        if r:
            existing.append(r)
existing.sort(key=lambda r: r["id"])
(WORK / "candidates.json").write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")

cols, cw, ch, per = 5, 300, 215, 25
for page in range((len(existing) + per - 1) // per):
    chunk = existing[page * per:(page + 1) * per]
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
print("total candidates", len(existing), flush=True)
