"""Serially fill missing candidate photos with polite 429 backoff, then rebuild contact sheets."""
import ast
import hashlib
import json
import os
import subprocess
import time
import urllib.parse
from pathlib import Path

from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/f35-site")
OUT = BASE / "_work" / "_candidates"
WORK = BASE / "_work"

src = (WORK / "collect_f35.py").read_text(encoding="utf-8")
tree = ast.parse(src)
TITLES = next(ast.literal_eval(n.value) for n in tree.body
              if isinstance(n, ast.Assign) and any(getattr(t, "id", None) == "TITLES" for t in n.targets))
WIDTH = 1280


def thumb_url(title):
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{WIDTH}px-{q}"


def fetch(i, title, tries=4):
    cid = f"c{i:02d}"
    dst = OUT / (cid + ".jpg")
    if dst.exists() and dst.stat().st_size > 20000:
        return True
    url = thumb_url(title)
    tmp = WORK / ("raw_" + cid)
    for attempt in range(tries):
        cmd = ["curl", "-sS", "-L", "--max-time", "20",
               "-A", "WorkBuddyShowcase/1.0 (static site research)",
               url, "-o", str(tmp), "-w", "%{http_code}"]
        try:
            code = subprocess.check_output(cmd, stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
        except Exception:
            code = "000"
        if code == "200":
            try:
                im = Image.open(tmp).convert("RGB")
                im.save(dst, "JPEG", quality=88)
                print(cid, "OK", im.size, title[:60], flush=True)
                return True
            except Exception as e:
                print(cid, "BAD IMAGE", str(e)[:50], flush=True)
                return False
            finally:
                if tmp.exists():
                    tmp.unlink()
        wait = 7 if code == "429" else 1.5
        print(cid, "HTTP", code, "wait", wait, flush=True)
        time.sleep(wait)
    if tmp.exists():
        tmp.unlink()
    return False


target = int(os.environ.get("TARGET", "0"))  # stop once this many candidates exist
for i, title in enumerate(TITLES, 1):
    if target and len(list(OUT.glob("c*.jpg"))) >= target:
        break
    fetch(i, title)
    time.sleep(0.9)

# rebuild records from what actually landed
records = []
for i, title in enumerate(TITLES, 1):
    cid = f"c{i:02d}"
    p = OUT / (cid + ".jpg")
    if p.exists():
        records.append({"id": cid, "title": title, "url": thumb_url(title),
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
print("total", len(records), flush=True)
