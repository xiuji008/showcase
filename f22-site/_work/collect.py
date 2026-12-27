"""Download real F-22 Raptor photos from Wikimedia Commons into images/real/.

Wikimedia only serves a fixed set of thumbnail widths (20/40/60/120/250/330/
500/960/1280/1920/3840), so 960px thumbnails are used. File paths are derived
from the md5 of the Commons file name (same algorithm MediaWiki uses).
"""
import hashlib
import json
import os
import subprocess
import sys
import urllib.parse
from PIL import Image, ImageDraw

BASE = "D:/xj/codeup/showcase/f22-site"
OUT = os.path.join(BASE, "images", "real")
WORK = os.path.join(BASE, "_work")
os.makedirs(OUT, exist_ok=True)
os.makedirs(WORK, exist_ok=True)

TITLES = [
    "F-22 Raptor edit1.jpg",
    "F-22 Raptor flying at twilight 190728-F-VA182-1014.jpg",
    "F-22 Raptor RIAT 1174.jpg",
    "An F-22 Raptor from the F-22 Raptor Demonstration Team performs during the 2023 Dyess Big Country Air Fest at Dyess Air Force Base, Texas, April 22, 2023.jpg",
    "F-22 Raptor (3870340225).jpg",
    "F-22 Raptor (rear view) performs an aerial maneuver (26618040432).jpg",
    "F-22 on the tarmac.jpg",
    "F-22 Raptor.jpg",
    "F-22 Raptor - 070401-F-6701P-046.jpg",
    "Lockheed Martin F-22 Raptor (19888825060).jpg",
    "F-22 Raptor (5143893967).jpg",
    "F-22 Raptor (5143750563).jpg",
    "USAF General Kevin Schneider pilots F-22 Raptor off the coast of Oahu, Hawaii, April 2025.jpg",
    "F-22 Raptor Arrival 160922-F-LI975-072.jpg",
    "F-22 Raptor Arrival 160922-F-LI975-105.jpg",
    "F-22 Arrival 160922-F-LI975-086.jpg",
    "F-22 Raptor Arrival 160922-F-LI975-058.jpg",
    "F-22 Raptor (5135056491).jpg",
    "F-22 Raptor launching AIM-9 Sidewinder - 021105-O-9999G-072.jpg",
    "F-22 Raptor 422d Test and Evaluation Squadron (16109985899).jpg",
    "A F-22 Raptor performs a vertical take off (33048702564).jpg",
    "477th Fighter Group - F-22 Raptor.jpg",
    "F-22 Raptor - 100526-F-2185F-524.JPG",
    "Blue Angels and F-22 Demo Team arrive at 177th FW 150831-Z-IM486-158.jpg",
    "Holloman AFB F-22.jpg",
    "F-22 Raptor afterburner.jpg",
    "F-22 in Alaska.jpg",
    "F-22 Raptor (5143807281).jpg",
    "Lockheed Martin F-22 Raptor Elmendorf.JPG",
    "F-22 Raptor (5143807829).jpg",
    "F-22 Raptor - 100526-F-2185F-582.JPG",
    "F-22 Raptor Wet-runway testing - 031009-F-5555B-003.jpg",
    "F-22 Raptor over Compass Ross - 031009-F-5555B-001.jpg",
    "F-22 Raptor - 100201-F-7443P-570.jpg",
    "F-22 demo (14743395442).jpg",
    "F-22 Final Approach 7.jpg",
    "Lockheed Martin F-22A Raptor JSOH.jpg",
    "F-22a-03-042-27fs-1staircraft.jpg",
    "F-22 Raptor Arrival 160922-F-LI975-089.jpg",
    "F-22 Raptor Arrival 160922-F-LI975-053.jpg",
]

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")


def thumb_url(title, width=960):
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    enc = urllib.parse.quote(name, safe="-._~")
    return (f"https://upload.wikimedia.org/wikipedia/commons/thumb/"
            f"{h[0]}/{h[:2]}/{enc}/{width}px-{enc}")


def fetch(url, tmp, timeout=40):
    cmd = ["curl", "-sS", "-L", "--max-time", str(timeout), "--connect-timeout", "15",
           "-A", UA, url, "-o", tmp, "-w", "%{http_code}"]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout + 12)
        out = (r.stdout or "").strip().splitlines()
        code = out[-1] if out else "000"
        if r.returncode != 0:
            return "ERR", (r.stderr or "").strip()[-90:]
        return code, ""
    except Exception as e:
        return "ERR", str(e)[-90:]


def main():
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else len(TITLES)
    records = []
    path = os.path.join(WORK, "photos.json")
    if os.path.exists(path):
        records = json.load(open(path, encoding="utf-8"))
    done = {r["title"] for r in records}
    for title in TITLES[:limit]:
        if title in done:
            continue
        cid = "f%02d" % (len(records) + 1)
        tmp = os.path.join(WORK, "raw_" + cid)
        code = "000"
        url = ""
        for width in (960, 960, 500, 500):
            url = thumb_url(title, width)
            code, detail = fetch(url, tmp)
            if code == "200":
                break
            print(cid, "retry", width, code, detail[:80], flush=True)
        if code != "200":
            print(cid, "GIVE UP", title[:70], flush=True)
            if os.path.exists(tmp):
                os.remove(tmp)
            continue
        try:
            im = Image.open(tmp).convert("RGB")
            w, h = im.size
            dst = os.path.join(OUT, cid + ".jpg")
            im.save(dst, "JPEG", quality=88, optimize=True)
            rec = {"id": cid, "title": title, "url": url,
                   "size": [w, h], "bytes": os.path.getsize(dst)}
            records.append(rec)
            print(cid, "OK", w, h, title[:70], flush=True)
        except Exception as e:
            print(cid, "IMAGE FAIL", e, title[:60], flush=True)
        finally:
            if os.path.exists(tmp):
                os.remove(tmp)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(records, f, ensure_ascii=False, indent=2)

    # contact sheet
    if records:
        cols, cw, ch = 5, 300, 230
        rows = (len(records) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * cw, rows * ch), (238, 240, 243))
        d = ImageDraw.Draw(sheet)
        for idx, r in enumerate(records):
            p = os.path.join(OUT, r["id"] + ".jpg")
            if not os.path.exists(p):
                continue
            im = Image.open(p)
            im.thumbnail((cw - 10, ch - 40), Image.LANCZOS)
            x = (idx % cols) * cw + (cw - im.width) // 2
            y = (idx // cols) * ch + 4
            sheet.paste(im, (x, y))
            d.text(((idx % cols) * cw + 6, (idx // cols) * ch + ch - 30),
                   f'{r["id"]} {r["size"][0]}x{r["size"][1]}', fill=(20, 20, 20))
            d.text(((idx % cols) * cw + 6, (idx // cols) * ch + ch - 16),
                   r["title"][:44], fill=(70, 70, 70))
        sheet.save(os.path.join(WORK, "contact.jpg"), "JPEG", quality=88)
    print("total", len(records), flush=True)


if __name__ == "__main__":
    main()
