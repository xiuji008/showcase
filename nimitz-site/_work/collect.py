"""Download the selected Commons 1280px thumbnails and build contact sheets.

Input : _work/candidates.json (from enumerate.py, each record has `thumb`)
Output: images/_candidates/<id>.jpg, _work/downloaded.json, _work/contact*.jpg
NOTE: never unlink temp files inside the download loop (environment safe-delete).
"""
import json, subprocess, time, os
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/nimitz-site")
OUT = BASE / "images" / "_candidates"
WORK = BASE / "_work"
OUT.mkdir(parents=True, exist_ok=True)
records = json.loads((WORK / "candidates.json").read_text(encoding="utf-8"))


def fetch(r):
    dst = OUT / (r["id"] + ".jpg")
    if dst.exists() and dst.stat().st_size > 20000:
        return r["id"], True
    url = r["thumb"]
    for attempt in range(2):
        cmd = ["curl", "-sS", "-L", "--max-time", "45", "-A", "Mozilla/5.0",
               url, "-o", str(dst), "-w", "%{http_code}"]
        try:
            code = subprocess.check_output(cmd, stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
        except Exception:
            code = "000"
        if code == "200":
            try:
                im = Image.open(dst).convert("RGB")
                if im.width < 600:
                    raise ValueError("too small")
                im.save(dst, "JPEG", quality=88)
                print(r["id"], "OK", im.size, r["title"][:60], flush=True)
                return r["id"], True
            except Exception as e:
                print(r["id"], "BAD", str(e)[:50], flush=True)
        time.sleep(1.5 + attempt * 3)
    return r["id"], False


with ThreadPoolExecutor(max_workers=4) as pool:
    futs = [pool.submit(fetch, r) for r in records]
    res = [f.result() for f in as_completed(futs)]
ok = {cid for cid, good in res if good}
print("downloaded", len(ok), "/", len(records), flush=True)

good = [r for r in records if r["id"] in ok]
(WORK / "downloaded.json").write_text(json.dumps(good, ensure_ascii=False, indent=1), encoding="utf-8")

cols, cw, ch, per = 5, 320, 230, 25
for page in range((len(good) + per - 1) // per):
    chunk = good[page * per:(page + 1) * per]
    sheet = Image.new("RGB", (cols * cw, 5 * ch), (245, 245, 245))
    d = ImageDraw.Draw(sheet)
    for idx, r in enumerate(chunk):
        im = Image.open(OUT / (r["id"] + ".jpg"))
        im.thumbnail((cw - 10, ch - 38), Image.LANCZOS)
        x = (idx % cols) * cw + (cw - im.width) // 2
        y = (idx // cols) * ch + 3
        sheet.paste(im, (x, y))
        label = f'{r["id"]}  ' + r["title"][5:40].encode("ascii", "replace").decode()
        d.text(((idx % cols) * cw + 6, (idx // cols) * ch + ch - 28), label, fill=(20, 20, 20))
    out = WORK / f"contact{page + 1}.jpg"
    sheet.save(out, "JPEG", quality=90)
    print("contact sheet ->", out, flush=True)
