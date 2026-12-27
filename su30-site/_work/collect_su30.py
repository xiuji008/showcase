"""Collect real Su-30 photos from Wikimedia Commons through the weserv resize proxy.

Wikimedia's upload host rate-limits shared IPs (HTTP 429); the proxy fetches and
caches the same public thumbnails and is much more reliable for bulk collection.
"""
import hashlib
import json
import subprocess
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageDraw

BASE = Path("D:/xj/codeup/showcase/su30-site")
OUT = BASE / "images" / "_candidates"
WORK = BASE / "_work"
WIDTH = 1280
OUT.mkdir(parents=True, exist_ok=True)

TITLES = [
    # Russian / baseline
    "Sukhoi Su-30 inflight.jpg",
    "Sukhoi Su-30 at MAKS 2007.jpg",
    "Sukhoi Su-30 at MAKS 2007 2.jpg",
    "Sukhoi Su-30 at MAKS 2007 3.jpg",
    "Russian Air Force Su-30.jpg",
    "Sukhoi Su 30.jpg",
    "SU-30 (3826383261).jpg",
    "FAIRFORD 20 JULY 1997 RUSSIAN AIR FORCE SUKHOI SU-30 FLANKER 54 BLUE (23971217679).jpg",
    "SU-30.jpg",
    "Gromov Flight Research Institute, 597, Su-30 (21256892220).jpg",
    "Su-30 (597) (6049460927).jpg",
    "Sukhoi Su-30 (14467138253).jpg",
    "Su-30 en ravitaillement Algérie.jpg",
    "Su-30-Armenian Air Force (cropped).jpg",
    "Sukhoi Su-27PU - Su-30 (c-n 36911037820, 598) 1994-05-31 Andre Gerwing Collection ID 030808.jpg",
    "Su-30 (02) (5765278481).jpg",
    "Indian Air Force SU-30.JPG",
    # China
    "PLAAF Sukhoi Su-30 at Lipetsk-2 (modified).jpg",
    # India MKI
    "Su-30 MKI firing Brahmos-ER.jpg",
    "Su-30 MKI at Aero India 2025.jpg",
    "IAF Su-30 MKI's Aero India 2025.jpg",
    "Su-30 MKI Inverted.jpg",
    "Su-30 MKI during Aero India 2009.JPG",
    "SU-30 MKI formation Idaho.jpg",
    "IAF Su-30MKI refuelling from a French C-135F.jpg",
    "Sukhoi Su-30MKI 'SB 065' (20307480210).jpg",
    "Typhoon and Su-30MKI-3 formation.jpg",
    "Indian Air Force Sukhoi Su-30MKI Lofting-1.jpg",
    "Indian Air Force Sukhoi Su-30MKI Lofting-2.jpg",
    "Indian Air Force Sukhoi Su-30MKI Lofting-4.jpg",
    "Indian Air Force Sukhoi Su-30MKI Lofting-5.jpg",
    "Su-30 MKI of Indian Air Force during Konkan Shakti 2021 at Arabian Sea.jpg",
    "Su 30 MKI opens it's Parachute and Air Brakes while Landing at Yelahanka Air Force Base Bangaluru, Aero India 2011 (8th edition of Aero India).jpg",
    "Su-30MKI tail.jpeg",
    "Su-30MKI nosewheel.jpeg",
    "Su-30 MKI aircraft in flight armed with an air launched BrahMos supersonic air to surface cruise missile.jpg",
    "Su-30MKI SB-042 Indian Air Force (2993377996).jpg",
    "230120 Su-30MKI seen from below.jpg",
    "IAF Su-30MKI taking off at Aero India 2011.jpg",
    "Sukhoi Su-30MKI (52710138583).jpg",
    "SU-30MKI India.jpg",
    "Three Su-30MKI fighter aircraft perform a flypast over Rajpath during the 72nd Republic Day parade in New Delhi, 26 January 2021.jpg",
    "Su-30 MKI Trishul formation.jpg",
    "Exercise Garuda IAF Su-30 MKI, French Rafale, IAF Tejas fly in formation.jpg",
    "Su-30MKI SB 065.jpg",
    "Sukhoi Su-30MKI-3 Flanker Indian Air Force RAF Waddington 27.6.07 (52098321383).jpg",
    "Su-30MKI (6).jpg",
    "IAF Su-30MKI and Il-78 during Indo-French Garuda exercise.jpg",
    "230120 Indian Air Force SU-30 landing at Hyakuri Air Base.jpg",
    # Malaysia
    "SU-30 MKM - Royal Malaysian Air Force (RMAF) (26330617918).jpg",
    "RMAF Su 30 MKM in display MAF 2025 anniversary.jpg",
    "SU-30 MKM - Royal Malaysian Air Force (RMAF) (40169984032).jpg",
    "SU-30 MKM - Royal Malaysian Air Force (RMAF) (25331484967).jpg",
    # Indonesia
    "Indonesian Air Force Sukhoi SU-30 MK2 at Sultan Hasanuddin International Airport.jpg",
    "Sukhoi SU-30 Indonesian Air Force.jpg",
    "Sukhoi Su-30 TNI Angkatan Udara. Skadron Udara 11.jpg",
    "Tni-au su-30 1 (crop).jpg",
    # formations / mixed
    "230120 SU-30 & F-2 pt2.jpg",
    "UPDF Su-30 fighter jets in formation during Uganda Independence Day flypast at Kololo.jpg",
    "Su-30 MKI's.jpg",
    "Su 30 pic by Vikramjit Kakati.jpg",
    "C- 17 & Su- 30 during Air Force Day Parade 2010.jpg",
    "Three SU-30 MKI fighter planes fly over Rajpath, at the 70th Republic Day Celebrations, in New Delhi on January 26, 2019.jpg",
]


def commons_thumb(title):
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{WIDTH}px-{q}"


def fetch_url(title):
    # Static originals hit Wikimedia's cache better than dynamically generated thumbs.
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    return f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}"


def fetch(pair):
    i, title = pair
    cid = f"c{i:02d}"
    dst = OUT / (cid + ".jpg")
    if dst.exists() and dst.stat().st_size > 20000:
        return cid, True
    tmp = WORK / ("praw_" + cid)
    url = fetch_url(title)
    for attempt in range(6):
        cmd = ["curl", "-k", "-sS", "-L", "--max-time", "45", "-A", "Mozilla/5.0",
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
                if max(im.size) > 1600:
                    im.thumbnail((1600, 1600), Image.LANCZOS)
                im.save(dst, "JPEG", quality=88)
                print(cid, "OK", im.size, title[:58], flush=True)
                return cid, True
            except Exception as e:
                print(cid, "BAD", str(e)[:40], flush=True)
        else:
            print(cid, "HTTP", code, "retry", attempt, title[:46], flush=True)
        time.sleep(20 if code == "429" else 2.5)
    if tmp.exists():
        tmp.unlink()
    return cid, False


results = []
with ThreadPoolExecutor(max_workers=2) as pool:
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
    out = WORK / f"su30_contact{page + 1}.jpg"
    sheet.save(out, "JPEG", quality=88)
    print("contact sheet ->", out, flush=True)
print("total", len(records), "succeeded", sum(1 for _, ok in results if ok), flush=True)
