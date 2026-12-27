"""Build contact sheets from whatever candidates are downloaded so far."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/ford-site")
CAND = BASE / "images" / "_candidates"
WORK = BASE / "_work"
recs = [r for r in json.loads((WORK / "candidates.json").read_text(encoding="utf-8"))
        if (CAND / (r["id"] + ".jpg")).exists()]
recs.sort(key=lambda r: r["id"])
cols, cw, ch, per = 5, 300, 215, 25
for page in range((len(recs) + per - 1) // per):
    chunk = recs[page * per:(page + 1) * per]
    sheet = Image.new("RGB", (cols * cw, 5 * ch), (245, 245, 245))
    d = ImageDraw.Draw(sheet)
    for idx, r in enumerate(chunk):
        im = Image.open(CAND / (r["id"] + ".jpg"))
        im.thumbnail((cw - 10, ch - 36), Image.LANCZOS)
        x = (idx % cols) * cw + (cw - im.width) // 2
        y = (idx // cols) * ch + 3
        sheet.paste(im, (x, y))
        d.text(((idx % cols) * cw + 6, (idx // cols) * ch + ch - 28),
               f'{r["id"]}  {r["title"][5:39]}', fill=(20, 20, 20))
    out = WORK / f"now{page + 1:02d}.jpg"
    sheet.save(out, "JPEG", quality=88)
    print(out)
print("total", len(recs))
