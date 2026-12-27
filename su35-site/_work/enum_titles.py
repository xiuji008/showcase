"""Enumerate Sukhoi Su-35 related Commons categories (BFS, depth 2) and collect file titles."""
import json
import subprocess
import urllib.parse
from collections import deque
from pathlib import Path

WORK = Path("D:/xj/codeup/showcase/su35-site/_work")
API = "https://commons.wikimedia.org/w/api.php"

SEEDS = [
    "Category:Sukhoi Su-35",
    "Category:Sukhoi Su-35 by variant",
    "Category:Sukhoi Su-35 by location",
    "Category:Sukhoi Su-35 (Russian Knights)",
    "Category:Sukhoi Su-35 in flight",
    "Category:Sukhoi Su-35S",
    "Category:Sukhoi Su-35 at MAKS Airshow",
]


def api(params):
    url = API + "?" + urllib.parse.urlencode(params)
    out = subprocess.check_output(
        ["curl", "-sS", "-L", "--max-time", "30",
         "-A", "WorkBuddyShowcase/1.0 (static site research)", url],
        stderr=subprocess.STDOUT).decode("utf-8", "replace")
    return json.loads(out)


def members(cat):
    res, cont = [], None
    while True:
        p = {"action": "query", "list": "categorymembers", "cmtitle": cat,
             "cmlimit": "500", "format": "json"}
        if cont:
            p["cmcontinue"] = cont
        d = api(p)
        res += d.get("query", {}).get("categorymembers", [])
        if "continue" not in d:
            break
        cont = d["continue"]["cmcontinue"]
    return res


q = deque((s, 0) for s in SEEDS)
seen_cat, files = set(), {}
while q:
    cat, depth = q.popleft()
    if cat in seen_cat or depth > 2:
        continue
    seen_cat.add(cat)
    try:
        ms = members(cat)
    except Exception as e:
        print("CAT FAIL", cat, str(e)[:80], flush=True)
        continue
    subcats = []
    for m in ms:
        if m["ns"] == 6:
            files[m["title"]] = cat
        elif m["ns"] == 14 and depth < 2:
            subcats.append(m["title"])
    print(f"{cat}  files={sum(1 for m in ms if m['ns']==6)}  subcats={len(subcats)}", flush=True)
    for s in subcats:
        q.append((s, depth + 1))
    if len(seen_cat) > 120:
        break

# keep real photo formats, drop diagrams / logos / silhouettes / videos
keep = {}
for t, cat in files.items():
    low = t.lower()
    if not low.endswith((".jpg", ".jpeg")):
        continue
    if any(x in low for x in ("logo", "stamp", "drawing", "3-view", "map", "chart", "poster")):
        continue
    keep[t] = cat

titles = sorted(keep)
(WORK / "titles.json").write_text(json.dumps(
    {"categories": sorted(seen_cat), "titles": titles, "category_of": keep},
    ensure_ascii=False, indent=2), encoding="utf-8")
print("categories", len(seen_cat), "raw files", len(files), "photo jpgs", len(titles), flush=True)
