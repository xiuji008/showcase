# -*- coding: utf-8 -*-
"""Download Su-30 real-photo candidates from Wikimedia Commons."""
import os, ssl, sys, time, hashlib, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "candidates")
os.makedirs(OUT, exist_ok=True)

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
opener = urllib.request.build_opener(urllib.request.HTTPSHandler(context=ctx))
opener.addheaders = [("User-Agent", "Mozilla/5.0 (compatible; ShowcaseBuilder/1.0)")]

NAMES = [
    # Russian / baseline Su-30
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
    "Born digital image Su-30.jpg",
    "Sukhoi Su-30 (14467138253).jpg",
    # China PLAAF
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
    "Indian Air Force Sukhoi Su-30MKI Lofting-4.jpg",
    "Indian Air Force Sukhoi Su-30MKI Lofting-2.jpg",
    "Su-30 MKI of Indian Air Force during Konkan Shakti 2021 at Arabian Sea.jpg",
    "Su 30 MKI opens it's Parachute and Air Brakes while Landing at Yelahanka Air Force Base Bangaluru, Aero India 2011 (8th edition of Aero India).jpg",
    "Su-30MKI tail.jpeg",
    "Su-30MKI nosewheel.jpeg",
    "Su-30 MKI aircraft in flight armed with an air launched BrahMos supersonic air to surface cruise missile.jpg",
    "Su-30MKI SB-042 Indian Air Force (2993377996).jpg",
    "Su-30MKI SB 065.jpg",
    "230120 Su-30MKI seen from below.jpg",
    "IAF Su-30MKI taking off at Aero India 2011.jpg",
    "Sukhoi Su-30MKI (52710138583).jpg",
    "SU-30MKI India.jpg",
    "Three Su-30MKI fighter aircraft perform a flypast over Rajpath during the 72nd Republic Day parade in New Delhi, 26 January 2021.jpg",
    "Su-30 MKI Trishul formation.jpg",
    "Exercise Garuda IAF Su-30 MKI, French Rafale, IAF Tejas fly in formation.jpg",
    # Malaysia MKM
    "SU-30 MKM - Royal Malaysian Air Force (RMAF) (26330617918).jpg",
    "RMAF Su 30 MKM in display MAF 2025 anniversary.jpg",
    "SU-30 MKM - Royal Malaysian Air Force (RMAF) (40169984032).jpg",
    # Indonesia
    "Indonesian Air Force Sukhoi SU-30 MK2 at Sultan Hasanuddin International Airport.jpg",
    "Sukhoi SU-30 Indonesian Air Force.jpg",
    "Sukhoi Su-30 TNI Angkatan Udara. Skadron Udara 11.jpg",
    # formations / mixed
    "230120 SU-30 & F-2 pt2.jpg",
    "UPDF Su-30 fighter jets in formation during Uganda Independence Day flypast at Kololo.jpg",
    "Indian Air Force SU-30.JPG",
    "Su-30 MKI's.jpg",
    "Su 30 pic by Vikramjit Kakati.jpg",
    "Su-30 (02) (5765278481).jpg",
]

def url_for(name):
    f = name.replace(" ", "_")
    h = hashlib.md5(f.encode("utf-8")).hexdigest()
    return "https://upload.wikimedia.org/wikipedia/commons/%s/%s/%s" % (
        h[0], h[:2], urllib.parse.quote(f, safe="()_-,.'&"))

def fetch(i, name):
    safe = ("%02d" % i) + "_" + "".join(c if c.isalnum() or c in "-_" else "_" for c in name)
    safe = safe[:110]
    path = os.path.join(OUT, safe)
    if os.path.exists(path) and os.path.getsize(path) > 8000:
        return i, name, "cached", os.path.getsize(path)
    url = url_for(name)
    for attempt in range(3):
        try:
            with opener.open(url, timeout=70) as r:
                data = r.read()
            if len(data) < 8000:
                raise ValueError("too small %d" % len(data))
            with open(path, "wb") as fh:
                fh.write(data)
            return i, name, "ok", len(data)
        except Exception as e:
            if attempt == 2:
                return i, name, "FAIL " + str(e)[:70], 0
            time.sleep(2 + attempt * 3)
    return i, name, "FAIL", 0

if __name__ == "__main__":
    names = list(dict.fromkeys(NAMES))
    print("candidates:", len(names), flush=True)
    results = []
    with ThreadPoolExecutor(max_workers=3) as ex:
        futs = {ex.submit(fetch, i, n): i for i, n in enumerate(names)}
        for f in as_completed(futs):
            r = f.result()
            results.append(r)
            print("%02d %s %s %s" % (r[0], r[2], r[3], r[1][:70]), flush=True)
    ok = [r for r in results if r[2] in ("ok", "cached")]
    print("DONE ok=%d fail=%d" % (len(ok), len(results) - len(ok)), flush=True)
    with open(os.path.join(BASE, "candidates.tsv"), "w", encoding="utf-8") as fh:
        for i, name, status, size in sorted(results):
            fh.write("%02d\t%s\t%s\t%s\n" % (i, status, size, name))
