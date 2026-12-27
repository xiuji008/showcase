"""BFS over Commons categories to enumerate real photos of the Ford-class carriers."""
import json, subprocess, urllib.parse, time

API = "https://commons.wikimedia.org/w/api.php"
UA = "WorkBuddyShowcase/1.0 (static site research)"


def api(params):
    p = dict(params, format="json")
    url = API + "?" + urllib.parse.urlencode(p)
    for a in range(3):
        r = subprocess.run(["curl", "-sS", "-L", "--max-time", "30", "-A", UA, url],
                           capture_output=True, text=True)
        try:
            return json.loads(r.stdout)
        except Exception:
            time.sleep(1.5)
    return {}


def members(cat):
    out, cont = [], {}
    while True:
        d = api({"action": "query", "list": "categorymembers", "cmtitle": cat,
                 "cmlimit": "500", **cont})
        out += d.get("query", {}).get("categorymembers", [])
        if "continue" not in d:
            break
        cont = d["continue"]
    return out


ROOTS = ["Category:USS Gerald R. Ford (CVN-78)",
         "Category:Gerald R. Ford class aircraft carriers",
         "Category:USS John F. Kennedy (CVN-79)",
         "Category:Aircraft launches from USS Gerald R. Ford (CVN-78)"]
seen, queue, files = set(), list(ROOTS), {}
depth = {c: 0 for c in ROOTS}
while queue:
    cat = queue.pop(0)
    if cat in seen or depth.get(cat, 99) > 2:
        continue
    seen.add(cat)
    ms = members(cat)
    subs = [m["title"] for m in ms if m["ns"] == 14]
    fs = [m["title"] for m in ms if m["ns"] == 6]
    print(cat, "sub", len(subs), "files", len(fs), flush=True)
    for t in fs:
        files.setdefault(t, cat)
    for s in subs:
        if s not in seen and not any(x in s.lower() for x in ("by year", "by country", "by decade")):
            depth[s] = depth[cat] + 1
            queue.append(s)

print("TOTAL FILES", len(files), "CATEGORIES", len(seen), flush=True)
json.dump({"categories": sorted(seen), "files": files},
          open("D:/xj/codeup/showcase/ford-site/_work/cat_files.json", "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
