"""Build a large-label contact sheet for the final selection."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

BASE = Path("D:/xj/codeup/showcase/nimitz-site")
WORK = BASE / "_work"
CAND = BASE / "images" / "_candidates"
records = {r["id"]: r for r in json.loads((WORK / "downloaded.json").read_text(encoding="utf-8"))}

IDS = "c027 c006 c025 c088 c091 c115 c149 c110 c143 c160 c074 c001 c129 c154 c158 c083 c020 c021 c026 c157 c038 c002 c069 c070 c073 c113 c035 c114 c019 c032 c108 c134".split()
font = None
for p in ("C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/msyhbd.ttc"):
    if Path(p).exists():
        font = ImageFont.truetype(p, 20)
        break
if font is None:
    font = ImageFont.load_default()

cols, cw, ch, per = 4, 420, 300, 16
for page in range((len(IDS) + per - 1) // per):
    chunk = IDS[page * per:(page + 1) * per]
    sheet = Image.new("RGB", (cols * cw, 4 * ch), (240, 242, 245))
    d = ImageDraw.Draw(sheet)
    for idx, cid in enumerate(chunk):
        im = Image.open(CAND / (cid + ".jpg"))
        im.thumbnail((cw - 12, ch - 46), Image.LANCZOS)
        x = (idx % cols) * cw + (cw - im.width) // 2
        y = (idx // cols) * ch + 4
        sheet.paste(im, (x, y))
        d.text(((idx % cols) * cw + 10, (idx // cols) * ch + ch - 36), cid, fill=(180, 20, 20), font=font)
    out = WORK / f"confirm{page + 1}.jpg"
    sheet.save(out, "JPEG", quality=92)
    print(out)
