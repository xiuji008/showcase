"""Rebuild candidates.json and contact sheets from downloaded files + logs."""
import hashlib
import json
import re
import urllib.parse
from pathlib import Path

from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/su35-site")
OUT = BASE / "images" / "_candidates"
WORK = BASE / "_work"
WIDTH = 1280

td = json.loads((WORK / "titles.json").read_text(encoding="utf-8"))
titles_all = [t[5:] for t in td["titles"]]


def score(t):
    s = t.lower(); v = 0
    for k in ("su-35", "su35", "suchoi 35", "sukhoi su-35", "su-35s", "su-35bm"):
        if k in s: v += 10
    for k in ("901", "knights", "falcons", "flanker", "maks", "aviamix"):
        if k in s: v += 3
    for k in ("mig-", "mikoyan", "mi-12", "su-27", "su-30", "su-34", "ssj-", "tupolev", "il-", "yak-", "stamp"):
        if k in s and "su-35" not in s.replace(" ", "-") and "su35" not in s: v -= 12
    return v


ranked = sorted(titles_all, key=lambda t: (-score(t), t))[:160]
cid2title = {f"c{i:03d}": t for i, t in enumerate(ranked, 1)}

log = (WORK / "fillapi.log").read_text(encoding="utf-8", errors="replace")
for m in re.finditer(r"^(c\d{3}) OK \(\d+, \d+\) (.+)$", log, re.M):
    cid, frag = m.group(1), m.group(2).strip()
    if cid in cid2title:
        continue
    exact = [t for t in titles_all if t.startswith(frag)]
    if not exact:
        exact = [t for t in titles_all if frag[:30] in t]
    if exact:
        cid2title[cid] = min(exact, key=len)

records = []
for p in sorted(OUT.glob("c*.jpg")):
    cid = p.stem
    if cid not in cid2title:
        print("no title for", cid, flush=True)
        continue
    t = cid2title[cid]
    name = t.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    records.append({
        "id": cid, "title": t,
        "url": f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{WIDTH}px-{q}",
        "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(name),
        "bytes": p.stat().st_size, "score": score(t),
    })
(WORK / "candidates.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
print("candidates", len(records), flush=True)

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
    print("contact", out, flush=True)
