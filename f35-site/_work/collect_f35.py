"""Collect real F-35 Lightning II photos from Wikimedia Commons into _candidates/.

Uses the MD5-derived /thumb/ URLs (1280px) that Wikimedia recommends instead of
original-file URLs, which are rate-limited (429) on shared IPs.
"""
import hashlib
import json
import os
import subprocess
import time
import urllib.parse

from PIL import Image, ImageDraw

BASE = "D:/xj/codeup/showcase/f35-site"
OUT = os.path.join(BASE, "_work", "_candidates")
WORK = os.path.join(BASE, "_work")
os.makedirs(OUT, exist_ok=True)
os.makedirs(WORK, exist_ok=True)

# Exact Commons file titles, taken from the category pages:
#   Category:Lockheed Martin F-35 Lightning II
#   Category:F-35 Lightning II in flight
#   Category:Lockheed Martin F-35 Lightning II using afterburning
TITLES = [
    # --- main category ---
    "F35 Lockheed Martin.jpg",
    "Lockheed Martin F-35.jpg",
    "F-35 Lighting II Nose.jpg",
    "F-35 White House 2019.jpg",
    "F-35 aircraft over the White House in June 2019.jpg",
    "F-35 Lightning II Prepares to take off in support of Operation Epic Fury (9593659).jpg",
    "F-35 Lightning II takes off during Epic Fury (9593675).jpg",
    "F-35 Lightning II aircraft fly nighttime mission over CENTCOM AOR (9407109).jpg",
    "F-35 Lightning II aircraft fly nighttime mission over CENTCOM AOR (9407111).jpg",
    "F-35 Lightning II aircraft fly nighttime mission over CENTCOM AOR (9407113).jpg",
    "F-35 Lightning II aircraft fly nighttime mission over CENTCOM AOR (9407116).jpg",
    "Arctic Thunder Open House at Joint Base Elmendorf-Richardson (JBER), Alaska, July 19, 2024 - 37.jpg",
    "Dny NATO 2025 20250920 132501.jpg",
    "RAAF F-35A Lightning II at Avalon airshow 2025.jpg",
    "Pilot in F-35 cockpit.jpg",
    "F-35 pilot helmet.jpg",
    "Lightning over UK, USAF F-35 makes historic overseas flight 160322-F-GX122-020.jpg",
    "Lightning over UK, USAF F-35 makes historic overseas flight 160322-F-GX122-036.jpg",
    "Kraków 2026 Lockheed Martin F-35 Lightning II (1).jpg",
    "Kraków 2026 Lockheed Martin F-35 Lightning II (3).jpg",
    "Spectators gather at the 2025 Joint Base Andrews Air Show (9312706).jpg",
    "Four U.S. F-35 flew over the LA Coliseum (4th of July 2026).jpg",
    "USS Carl Vinson (CVN 70) Conducts Routine Flight Operations in the Philippine Sea (8790573).jpg",
    "Netherlands Air Force Commander Visits F-35 Program Office 01.jpg",
    "F-35A load crew competes in quarterly competition 160401-F-MT297-103.jpg",
    "Stealthfighter.jpg",
    "Talons Out!.jpg",
    "F-35 arrival ceremony 130319-F-NE761-069.jpg",
    "220423-F-PF238-0673 (52029683393).jpg",
    "220424-F-PF238-0414 (52032409104).jpg",
    # --- in flight ---
    "201121-F-TY205-9251C.jpg",
    "220420-F-OH119-005 (52023428377).jpg",
    "220424-F-FD742-1346 (52028388945).jpg",
    "230322-F-UT528-1038 - Red Flag-Nellis 23-2, 22-24 Mar, 2023.jpg",
    "230323-F-UT528-1004 - Red Flag-Nellis 23-2, 22-23 Mar, 2023.jpg",
    "A35-001 in flight.jpg",
    "An F-35 Flies Over the White House (48052590006).jpg",
    "An F-35 Flies Over the White House (48052635183).jpg",
    "An F-35 Lightning II from the Defense Contract Maintenance Agency conducts its first flight and first tanking with a KC-135R Stratotanker from the 465th Air Refueling Squadron, Tinker Air Force Base, Okla., Feb. 24, 2021.jpg",
    "Danger Zone - Flickr - United States Marine Corps Official Page.jpg",
    "F-35 arrives at Hill AFB, Utah 130913-F-WT312-032.jpg",
    "F-35 Fly (9145334).jpg",
    "F-35 takeoff.jpg",
    "F-35I-Adir-0296.jpg",
    "F35A - RIAT 2016 (28511875871).jpg",
    "F35s stay vigilant in CENTCOM AOR (9965878).jpg",
    "F35s stay vigilant in CENTCOM AOR (9965881).jpg",
    "Formation of F-35 Aircraft MOD 45157750.jpg",
    "IAF-F-35I-and-F-16I.jpg",
    "KC-130s, F-35s hook up for refueling operations 130530-M-AF823-821.jpg",
    "KC-135 refuels F-35s in CENTCOM (9756252).jpg",
    "KC-135 Stratotanker supports F-35 Lightning II operations (9703567).jpg",
    "Lightning in the Sky (9357443).jpg",
    "Lightning Streaks Across USCENTCOM (9358087).jpg",
    "New F35B Lightning II in 1st Aerial Photoshoot MOD 45162800.jpg",
    "RAF and USMC F35 MOD 45166053.jpg",
    "RAF and USMC F35 MOD 45166074.jpg",
    "U S Air Force F-35s and F-16s take fuel over the USCENTCOM AOR (10114553).jpg",
    "USAF F-35 takes off from the Romanian Air Force 86th Air Base.jpg",
    # --- afterburning / variants ---
    "F-35 Afterburner (48561796127).jpg",
    "F-35 Ascending.jpg",
    "F-35A Joint Strike Fighter.jpg",
    "F-35A Lightning II - RIAT 2016 (28501723380).jpg",
    "F-35B Lightning II MOD 45157747.jpg",
    "F-35C Lighting of VFA-101 taking off from Eglin AFB 2013.JPG",
    "F-35C Lightning II of VX-23 in flight in November 2014.JPG",
    "F35 with afterburner (51550536109).jpg",
    "Flickr - Official U.S. Navy Imagery - An F-35C JSF conducts a night flight..jpg",
    "Japan air self defense force Lockheed Martin F-35A using afterburner RJSM.jpg",
    "RAAF (A35-009) Lockheed Martin F-35A Lightning II display at the 2019 Australian International Airshow (IMG 3022).jpg",
    "U S Air Force Fighter Jets Support Operation Epic Fury (9550638).jpg",
    "U.S. Air Force, 14-5072, Lockheed Martin F-35 Lightning II (35509469512).jpg",
    "Up, up and away (14411970824).jpg",
]

WIDTH = 1280


def thumb_url(title):
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(name, safe="(),-.'!_")
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{WIDTH}px-{q}"


from concurrent.futures import ThreadPoolExecutor, as_completed


def fetch(pair):
    i, title = pair
    cid = f"c{i:02d}"
    dst = os.path.join(OUT, cid + ".jpg")
    page = "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title.replace(" ", "_"))
    if os.path.exists(dst) and os.path.getsize(dst) > 20000:
        return {"id": cid, "title": title, "url": thumb_url(title),
                "page": page, "bytes": os.path.getsize(dst)}
    url = thumb_url(title)
    tmp = os.path.join(WORK, "raw_" + cid)
    code = "000"
    for attempt in range(2):
        cmd = ["curl", "-sS", "-L", "--max-time", "25",
               "-A", "WorkBuddyShowcase/1.0 (static site research)",
               url, "-o", tmp, "-w", "%{http_code}"]
        try:
            code = subprocess.check_output(cmd, stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
        except Exception as e:
            print(cid, "CURL FAIL", str(e)[:60], flush=True)
            continue
        if code == "200":
            break
        time.sleep(0.6)
    if code != "200":
        print(cid, "HTTP", code, title[:60], flush=True)
        if os.path.exists(tmp):
            os.remove(tmp)
        return None
    try:
        im = Image.open(tmp).convert("RGB")
        w, h = im.size
        im.save(dst, "JPEG", quality=88)
        print(cid, "OK", w, h, title[:60], flush=True)
        return {"id": cid, "title": title, "url": url, "page": page,
                "bytes": os.path.getsize(dst), "size": [w, h]}
    except Exception as e:
        print(cid, "IMAGE FAIL", str(e)[:60], title[:60], flush=True)
        return None
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


records = []
with ThreadPoolExecutor(max_workers=4) as pool:
    futures = [pool.submit(fetch, p) for p in enumerate(TITLES, 1)]
    for fut in as_completed(futures):
        r = fut.result()
        if r:
            records.append(r)
records.sort(key=lambda r: r["id"])

with open(os.path.join(WORK, "candidates.json"), "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

# contact sheets, 25 per page (5x5)
cols, cw, ch, per = 5, 300, 215, 25
for page in range((len(records) + per - 1) // per):
    chunk = records[page * per:(page + 1) * per]
    sheet = Image.new("RGB", (cols * cw, 5 * ch), (245, 245, 245))
    d = ImageDraw.Draw(sheet)
    for idx, r in enumerate(chunk):
        im = Image.open(os.path.join(OUT, r["id"] + ".jpg"))
        im.thumbnail((cw - 10, ch - 36), Image.LANCZOS)
        x = (idx % cols) * cw + (cw - im.width) // 2
        y = (idx // cols) * ch + 3
        sheet.paste(im, (x, y))
        d.text(((idx % cols) * cw + 6, (idx // cols) * ch + ch - 28),
               f'{r["id"]}  {r["title"][:34]}', fill=(20, 20, 20))
    out = os.path.join(WORK, f"contact{page + 1}.jpg")
    sheet.save(out, "JPEG", quality=88)
    print("contact sheet ->", out, flush=True)
print("downloaded", len(records), flush=True)
