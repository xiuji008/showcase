"""Fill missing imageinfo records (small batches, patient retries) and renumber ids."""
import json, urllib.parse
from pathlib import Path
from enumerate import api, score, SEEDS

WORK = Path("D:/xj/codeup/showcase/nimitz-site/_work")
td = json.loads((WORK / "titles.json").read_text(encoding="utf-8"))
bycat = td["bycat"]
cur = json.loads((WORK / "candidates.json").read_text(encoding="utf-8"))
have = {r["title"]: r for r in cur}

picked = []
for cat, imgs in bycat.items():
    n = 12 if "Nimitz class aircraft" in cat else 16
    picked += sorted(imgs, key=lambda t: (-score(t), t))[:n]
picked = sorted(set(picked), key=lambda t: (-score(t), t))
print("picked", len(picked), "have", len(have), "missing", len([t for t in picked if t not in have]), flush=True)

for i in range(0, len(picked), 20):
    batch = [t for t in picked[i:i + 20] if t not in have]
    if not batch:
        continue
    d = api({"action": "query", "titles": "|".join(batch), "prop": "imageinfo",
             "iiprop": "url|size|extmetadata", "iiurlwidth": "1280"}, timeout=40, tries=5)
    got = 0
    for p in d.get("query", {}).get("pages", {}).values():
        ii = p.get("imageinfo", [{}])[0]
        if ii.get("thumburl"):
            md = ii.get("extmetadata", {})
            have[p["title"]] = {
                "title": p["title"],
                "cat": next((c for c, v in bycat.items() if p["title"] in v), ""),
                "page": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(p["title"].replace(" ", "_")),
                "score": score(p["title"]),
                "thumb": ii["thumburl"].split("?")[0],
                "orig": ii["url"].split("?")[0],
                "w": ii.get("width"), "h": ii.get("height"),
                "artist": md.get("Artist", {}).get("value", "")[:220],
                "license": md.get("LicenseShortName", {}).get("value", ""),
            }
            got += 1
    print("  batch", i // 20 + 1, "got", got, "total", len(have), flush=True)

out = []
for i, t in enumerate(picked):
    if t in have:
        r = dict(have[t]); r["id"] = "c%03d" % (i + 1)
        out.append(r)
(WORK / "candidates.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print("final candidates", len(out), flush=True)
