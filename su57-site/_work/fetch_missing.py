"""Fetch selected Commons files that failed in the first pass, via weserv proxy."""
import json, subprocess, urllib.parse, time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageDraw
BASE=Path("D:/xj/codeup/showcase/su57-site"); OUT=BASE/"images"/"_candidates"; WORK=BASE/"_work"
API="https://commons.wikimedia.org/w/api.php"; UA="WorkBuddyShowcase/1.0 (static site research)"; W=1280
TITLES=[
 "VictoryDayParade2018-04.jpg",
 "Su-57D and Su-57.jpg",
 "Su57 take off.jpg",
 "MAKS-2017 - Russian airshow 01.jpg",
 "MAKS-2017 - Russian airshow 04.jpg",
 "MAKS-2017 - Russian airshow 06.jpg",
 "Sukhoi PAK FA on MAKS 2011 1.jpg",
 "Sukhoi PAK FA on MAKS 2011 3.jpg",
 "Su-57 052 and Su-57 051 in MAKS 2019.jpg",
 "Sukhoi Su-35S, Su-34 and T-50 flying together.jpg",
 "Sukhoi Design Bureau, 054, Sukhoi Su-57 (49580577193).jpg",
 "Sukhoi T-50 (21257141488).jpg",
 "Sukhoi T-50.jpg",
 "Sukhoi T-50, Russia - Air Force AN2308066.jpg",
 "Aviadarts2018-01.jpg",
 "Sukhoi T-50 Medvedev-1.jpg",
 "Lifting. T-50 (7786010576).jpg",
 "T-50 (51) (6051061885).jpg",
]
q={"action":"query","prop":"imageinfo","iiprop":"url|size","iiurlwidth":str(W),"titles":"|".join("File:"+t for t in TITLES),"format":"json"}
url=API+"?"+urllib.parse.urlencode(q)
d=json.loads(subprocess.run(["curl","-sS","-L","--max-time","40","-A",UA,url],capture_output=True,text=True).stdout)
meta=[]
for p in d.get("query",{}).get("pages",{}).values():
    ii=p.get("imageinfo",[{}])[0]
    if "thumburl" in ii:
        meta.append({"title":p["title"],"url":ii["thumburl"],"page":ii.get("descriptionurl",""),"cat":"supplement"})
meta.sort(key=lambda r:r["title"])
old=json.loads((WORK/"candidates.json").read_text(encoding="utf-8"))
for i,r in enumerate(meta,900):
    r["id"]=f"c{i:03d}"
print("meta",len(meta),flush=True)

def fetch(r):
    dst=OUT/(r["id"]+".jpg"); tmp=WORK/("praw_"+r["id"])
    proxy="https://images.weserv.nl/?url="+urllib.parse.quote(r["url"].replace("https://",""),safe="")+f"&w={W}"
    for u in (r["url"],proxy,proxy):
        try:
            code=subprocess.check_output(["curl","-sS","-L","--max-time","40","-A","Mozilla/5.0",u,"-o",str(tmp),"-w","%{http_code}"],stderr=subprocess.STDOUT).decode().strip().splitlines()[-1]
            if code=="200":
                im=Image.open(tmp).convert("RGB")
                if im.width<600: raise ValueError("small")
                im.save(dst,"JPEG",quality=88)
                print(r["id"],"OK",im.size,r["title"][:60],flush=True)
                return r
        except Exception as e: print(r["id"],"fail",str(e)[:45],flush=True)
        time.sleep(1)
    return None
ok=[]
with ThreadPoolExecutor(max_workers=5) as pool:
    for f in as_completed([pool.submit(fetch,r) for r in meta]):
        x=f.result()
        if x: ok.append(x)
new=old+ok
(WORK/"candidates.json").write_text(json.dumps(new,ensure_ascii=False,indent=2),encoding="utf-8")
print("total",len(new),"added",len(ok),flush=True)
# contact sheet for supplement
cols,cw,ch,per=5,320,230,25
for page in range((len(ok)+per-1)//per):
    chunk=ok[page*per:(page+1)*per]
    sheet=Image.new("RGB",(cols*cw,5*ch),(245,245,245)); d=ImageDraw.Draw(sheet)
    for idx,r in enumerate(chunk):
        im=Image.open(OUT/(r["id"]+".jpg")); im.thumbnail((cw-10,ch-38),Image.LANCZOS)
        x=(idx%cols)*cw+(cw-im.width)//2; y=(idx//cols)*ch+3
        sheet.paste(im,(x,y)); d.text(((idx%cols)*cw+6,(idx//cols)*ch+ch-28),f'{r["id"]}  {r["title"][5:40]}',fill=(20,20,20))
    out=WORK/f"contact_sup.jpg"; sheet.save(out,"JPEG",quality=90); print(out,flush=True)
