"""Download real photos from Wikimedia Commons into <site>/images/real/.

Usage (run from the site directory or pass --site):
    python collect.py --site ./f22-site --titles ./f22-site/_work/titles.txt
    python collect.py --site ./f22-site            # resumes; skips titles already fetched

Titles file: one Commons file title per line (exactly as on commons.wikimedia.com),
`#` lines are ignored. Downloads use the fixed 960px thumbnail width that Commons
serves; file paths follow the md5-of-filename algorithm MediaWiki uses.

Outputs:
    <site>/images/real/<prefix>NN.jpg   photos, re-encoded JPEG q88
    <site>/_work/photos.json            per-photo record: id / title / url / size / bytes
    <site>/_work/contact.jpg            contact sheet for picking gallery photos
"""
import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
COMMONS = "https://commons.wikimedia.org/wiki/File:"


def thumb_url(title: str, width: int = 960) -> str:
    name = title.replace(" ", "_")
    h = hashlib.md5(name.encode("utf-8")).hexdigest()
    enc = urllib.parse.quote(name, safe="-._~")
    return (f"https://upload.wikimedia.org/wikipedia/commons/thumb/"
            f"{h[0]}/{h[:2]}/{enc}/{width}px-{enc}")


def fetch(url: str, dst: Path, timeout: int = 40) -> str:
    """Download with curl when available (uses the OS certificate store, which keeps working
    behind corporate proxies that break Python's ssl verification), else urllib."""
    if shutil.which("curl"):
        r = subprocess.run(["curl", "-sS", "-L", "--max-time", str(timeout), "--connect-timeout", "15",
                            "-A", UA, url, "-o", str(dst), "-w", "%{http_code}"],
                           capture_output=True, text=True, timeout=timeout + 15)
        code = (r.stdout or "").strip().splitlines()[-1] if (r.stdout or "").strip() else "000"
        if r.returncode == 0 and code == "200":
            return "200"
        if code != "000":
            return code
        return "ERR " + (r.stderr or "").strip()[-90:]
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r, open(dst, "wb") as f:
            f.write(r.read())
        return "200"
    except urllib.error.HTTPError as e:
        return str(e.code)
    except Exception as e:  # network / timeout
        return "ERR " + str(e)[-90:]


def contact_sheet(records: list, real: Path, out: Path, cols: int = 5) -> None:
    cw, ch = 300, 230
    rows = (len(records) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cw, max(1, rows) * ch), (238, 240, 243))
    d = ImageDraw.Draw(sheet)
    for idx, r in enumerate(records):
        p = real / f'{r["id"]}.jpg'
        if not p.exists():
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
    sheet.save(out, "JPEG", quality=88)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--site", default=".", help="站点目录（含 images/ 与 _work/），默认当前目录")
    ap.add_argument("--titles", default="", help="Commons 文件名清单；省略时只做续传")
    ap.add_argument("--prefix", default="r", help="照片编号前缀，如 r01.jpg")
    ap.add_argument("--limit", type=int, default=0, help="本次最多下载几张（0 = 全部）")
    a = ap.parse_args()

    site = Path(a.site).resolve()
    real, work = site / "images" / "real", site / "_work"
    real.mkdir(parents=True, exist_ok=True)
    work.mkdir(parents=True, exist_ok=True)
    record_path = work / "photos.json"
    records = json.loads(record_path.read_text(encoding="utf-8")) if record_path.exists() else []
    done = {r["title"] for r in records}

    titles = []
    if a.titles:
        for line in Path(a.titles).read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and line not in done:
                titles.append(line)
    if a.limit:
        titles = titles[: a.limit]

    failed = 0
    for title in titles:
        cid = f"{a.prefix}{len(records) + 1:02d}"
        tmp = work / ("raw_" + cid)
        code, url = "000", ""
        for width in (960, 960, 500, 500):
            url = thumb_url(title, width)
            code = fetch(url, tmp)
            if code == "200":
                break
            print(cid, "retry", width, code, flush=True)
        if code != "200":
            print(cid, "GIVE UP", code, title[:70], flush=True)
            failed += 1
            tmp.unlink(missing_ok=True)
            continue
        try:
            im = Image.open(tmp).convert("RGB")
            w, h = im.size
            dst = real / f"{cid}.jpg"
            im.save(dst, "JPEG", quality=88, optimize=True)
            records.append({"id": cid, "title": title, "url": url,
                            "page": COMMONS + urllib.parse.quote(title.replace(" ", "_")),
                            "size": [w, h], "bytes": dst.stat().st_size})
            print(cid, "OK", w, h, title[:70], flush=True)
        except Exception as e:
            print(cid, "IMAGE FAIL", e, title[:60], flush=True)
            failed += 1
        finally:
            tmp.unlink(missing_ok=True)
        record_path.write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")

    if records:
        contact_sheet(records, real, work / "contact.jpg")
    print(f"total {len(records)} photos in {real}  (failed this run: {failed})")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
