"""Make the aggregator card thumbnail for one showcase site.

Usage:
    python thumb.py --site ./f22-site                      # auto-detect hero image from index.html
    python thumb.py --site ./f22-site --image images/hero.jpg
    python thumb.py --site ./f22-site --repo ../..         # repo root holding assets/thumbs/

Output: <repo>/assets/thumbs/<id>.webp  (720x450, center-cropped to 16:10)

<id> is the site directory name without the "-site" suffix. The output path must
match the `SITES` entry added to <repo>/index.html (see references/aggregator.md).
"""
import argparse
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps


def detect_hero(index: Path) -> str:
    html = index.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r'url\(\s*"?([^"\s)]+)', html)
    if not m or not m.group(1).startswith("images/"):
        raise SystemExit(f"[ERR] 无法从 {index} 自动识别 Hero 图，请用 --image 指定")
    return m.group(1)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--site", required=True, help="站点目录，如 ./f22-site")
    ap.add_argument("--image", default="", help="站点内相对路径，如 images/hero.jpg")
    ap.add_argument("--repo", default="", help="仓库根目录（含 assets/thumbs/），默认取站点目录的上级")
    ap.add_argument("--focus", default="0.5,0.45", help="裁切重心 x,y（0-1），默认 0.5,0.45")
    a = ap.parse_args()

    site = Path(a.site).resolve()
    site_id = site.name[:-5] if site.name.endswith("-site") else site.name
    rel = a.image or detect_hero(site / "index.html")
    src = site / rel
    if not src.exists():
        raise SystemExit(f"[ERR] 找不到图片 {src}")

    repo = Path(a.repo).resolve() if a.repo else site.parent
    out_dir = repo / "assets" / "thumbs"
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"{site_id}.webp"

    fx, fy = (float(v) for v in a.focus.split(","))
    im = ImageOps.fit(Image.open(src).convert("RGB"), (720, 450), Image.LANCZOS, centering=(fx, fy))
    im.save(out, "WEBP", quality=76, method=6)

    index = repo / "index.html"
    if not index.exists() or f'id: "{site_id}"' not in index.read_text(encoding="utf-8", errors="ignore"):
        print(f'[WARN] index.html 的 SITES 数组里还没有 id: "{site_id}"，请按 references/aggregator.md 登记')
    print(f"[OK] {out}  {out.stat().st_size // 1024} KB  (from {rel})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
