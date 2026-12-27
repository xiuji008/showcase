"""Enumerate Wikimedia Commons photos of Nimitz-class aircraft carriers.

Each ship's main category holds thousands of US Navy photos. We only need a
manageable candidate pool of whole-ship / deck-level real photographs:
  - enumerate direct files of the 11 seed categories (no deep BFS)
  - score filenames, keep a per-ship quota (balanced across all 10 ships)
  - batch imageinfo for just those titles to get 1280px thumb URLs
Writes _work/titles.json and _work/candidates.json. Run: python -u enumerate.py
"""
import json, urllib.parse, urllib.request, time, os, ssl, collections, re, subprocess

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "Mozilla/5.0"}
CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE
HERE = os.path.dirname(os.path.abspath(__file__))

SEEDS = [
    "Category:Nimitz class aircraft carriers",
    "Category:USS Nimitz (CVN-68)",
    "Category:USS Dwight D. Eisenhower (CVN-69)",
    "Category:USS Carl Vinson (CVN-70)",
    "Category:USS Theodore Roosevelt (CVN-71)",
    "Category:USS Abraham Lincoln (CVN 72) (ship, 1989)",
    "Category:USS George Washington (CVN-73)",
    "Category:USS John C. Stennis (CVN-74)",
    "Category:USS Harry S. Truman (CVN-75)",
    "Category:USS Ronald Reagan (CVN-76)",
    "Category:USS George H. W. Bush (CVN-77)",
]
SKIP = ("svg", "comparison", "infographic", "map", "logo", "crest", "badge",
        "chart", "diagram", "poster", "drawing", "cutaway", "scheme",
        "stamp", "seal", "flag of", "insignia")

GOOD = [("underway", 12), ("transit", 11), ("sails", 10), ("steams", 10),
        ("aerial", 14), ("overhead", 12), ("formation", 11), ("strike group", 10),
        ("at sea", 9), ("arrives", 8), ("departs", 8), ("returns", 7),
        ("sea trials", 9), ("sunset", 8), ("pacific", 4), ("atlantic", 4),
        ("arabian", 4), ("mediterranean", 4), ("red sea", 5), ("persian gulf", 4),
        ("parade", 9), ("review", 7), ("flight deck", 5), ("alongside", 7),
        ("replenishment", 7), ("anchor", 6), ("pier", 5), ("harbor", 5),
        ("port", 4), ("bow", 4), ("stern", 4), ("island", 3), ("aircraft carrier", 4),
        ("cvn 68", 3), ("cvn-68", 3), ("cvn 69", 3), ("cvn-69", 3),
        ("cvn 70", 3), ("cvn-70", 3), ("cvn 71", 3), ("cvn-71", 3),
        ("cvn 72", 3), ("cvn-72", 3), ("cvn 73", 3), ("cvn-73", 3),
        ("cvn 74", 3), ("cvn-74", 3), ("cvn 75", 3), ("cvn-75", 3),
        ("cvn 76", 3), ("cvn-76", 3), ("cvn 77", 3), ("cvn-77", 3)]
BAD = [("sailor", -10), ("sailors", -10), ("crew", -7), ("personnel", -9),
       ("maintenance", -9), ("inspect", -8), ("salute", -8), ("watches", -9),
       ("speaks", -9), ("reads", -9), ("prays", -9), ("haircut", -12),
       ("chaplain", -10), ("poses", -10), ("portrait", -10), ("close-up", -9),
       ("fabricat", -10), ("cleans", -10), ("paints", -10), ("cooks", -10),
       ("dental", -12), ("medical", -10), ("mail", -8), ("trash", -10),
       ("a u.s. navy", -5), ("an f/a-18", -6), ("an fa-18", -6),
       ("a sailor", -12), ("u.s. sailors", -12), ("marines", -6),
       ("signals", -7), ("directs", -8), ("carries", -8), ("walks", -8),
       ("stands", -8), ("assigned to", -6), ("aboard", -3)]


def score(t):
    s = t.lower()
    v = 0
    for k, w in GOOD:
        if k in s:
            v += w
    for k, w in BAD:
        if k in s:
            v += w
    if re.search(r"\b\d{6}-n-", s) or "us navy" in s:
        v += 3
    if s.endswith(".jpeg"):
        v -= 1
    return v


def api(params, timeout=25, tries=3):
    params = dict(params); params["format"] = "json"
    url = API + "?" + urllib.parse.urlencode(params)
    for a in range(tries):
        try:
            r = subprocess.run(["curl", "-sS", "-L", "--max-time", str(timeout),
                                "-A", UA["User-Agent"], url],
                               capture_output=True, text=True)
            if r.stdout.strip():
                return json.loads(r.stdout)
            print("   empty", a, r.stderr[:80], flush=True)
        except Exception as e:
            print("   retry", a, str(e)[:80], flush=True)
        time.sleep(1 + a * 2)
    return {}


def catmembers(cat):
    out, cont = [], {}
    while True:
        p = {"action": "query", "list": "categorymembers", "cmtitle": cat,
             "cmlimit": "500", "cmtype": "file"}
        p.update(cont)
        d = api(p)
        out += d.get("query", {}).get("categorymembers", [])
        if "continue" not in d:
            break
        cont = d["continue"]
    return out


def main():
    bycat = collections.OrderedDict()
    for cat in SEEDS:
        ms = catmembers(cat)
        imgs = [m["title"] for m in ms if m["ns"] == 6
                and m["title"].lower().endswith((".jpg", ".jpeg"))
                and not any(k in m["title"].lower() for k in SKIP)]
        bycat[cat] = imgs
        print(cat[:62], "files", len(imgs), flush=True)
    alltitles = sorted(set(t for v in bycat.values() for t in v))
    print("TOTAL unique jpg:", len(alltitles), flush=True)
    with open(os.path.join(HERE, "titles.json"), "w", encoding="utf-8") as f:
        json.dump({"titles": alltitles, "bycat": bycat}, f, ensure_ascii=False, indent=1)

    # balanced quota: top 16 per ship category + 12 from the class category
    picked = []
    for cat, imgs in bycat.items():
        n = 12 if "Nimitz class aircraft" in cat else 16
        ranked = sorted(imgs, key=lambda t: (-score(t), t))[:n]
        picked += ranked
        print("  picked", cat[:50], len(ranked), "top score", score(ranked[0]) if ranked else 0, flush=True)
    picked = sorted(set(picked), key=lambda t: (-score(t), t))
    print("PICKED:", len(picked), flush=True)

    info = {}
    batches = [picked[i:i + 40] for i in range(0, len(picked), 40)]
    for bi, b in enumerate(batches):
        d = api({"action": "query", "titles": "|".join(b), "prop": "imageinfo",
                 "iiprop": "url|size|extmetadata", "iiurlwidth": "1280"}, timeout=40)
        for p in d.get("query", {}).get("pages", {}).values():
            ii = p.get("imageinfo", [{}])[0]
            if ii.get("thumburl"):
                md = ii.get("extmetadata", {})
                info[p["title"]] = {
                    "thumb": ii["thumburl"].split("?")[0],
                    "orig": ii["url"].split("?")[0],
                    "w": ii.get("width"), "h": ii.get("height"),
                    "artist": md.get("Artist", {}).get("value", "")[:220],
                    "license": md.get("LicenseShortName", {}).get("value", ""),
                }
        print("  batch", bi + 1, "/", len(batches), "info", len(info), flush=True)
    out = []
    for i, t in enumerate(picked):
        if t in info:
            r = {"id": "c%03d" % (i + 1), "title": t,
                 "cat": next((c for c, v in bycat.items() if t in v), ""),
                 "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(t.replace(" ", "_")),
                 "score": score(t)}
            r.update(info[t])
            out.append(r)
    with open(os.path.join(HERE, "candidates.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("candidates with thumb:", len(out), flush=True)


if __name__ == "__main__":
    main()
