import json
from pathlib import Path
from PIL import Image, ImageDraw
BASE=Path("D:/xj/codeup/showcase/su57-site")
OUT=BASE/"images"/"_candidates"; WORK=BASE/"_work"
records=json.loads((WORK/"candidates.json").read_text(encoding="utf-8"))
records=[r for r in records if (OUT/(r["id"]+".jpg")).exists()]
(WORK/"candidates.json").write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding="utf-8")
cols,cw,ch,per=5,320,230,25
for page in range((len(records)+per-1)//per):
    chunk=records[page*per:(page+1)*per]
    sheet=Image.new("RGB",(cols*cw,5*ch),(245,245,245)); d=ImageDraw.Draw(sheet)
    for idx,r in enumerate(chunk):
        im=Image.open(OUT/(r["id"]+".jpg"))
        im.thumbnail((cw-10,ch-38),Image.LANCZOS)
        x=(idx%cols)*cw+(cw-im.width)//2; y=(idx//cols)*ch+3
        sheet.paste(im,(x,y))
        d.text(((idx%cols)*cw+6,(idx//cols)*ch+ch-28),f'{r["id"]}  {r["title"][5:40]}',fill=(20,20,20))
    out=WORK/f"contact{page+1}.jpg"; sheet.save(out,"JPEG",quality=90)
    print(out)
print("records",len(records))
