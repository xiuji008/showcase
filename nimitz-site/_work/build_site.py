"""Build nimitz.json, publish selected real photos, and write the image inventory.

SHOTS (in shots.py): (semantic filename, caption, sub, alt, size, candidate id)
FEATURE / STAGE: candidate ids for hero background and 01-section main photo.
"""
import json, re, shutil
from pathlib import Path

from content import CFG
from shots import SHOTS, FEATURE, STAGE, CUTS, STAGE_DESC, GALLERY_DESC

BASE = Path("D:/xj/codeup/showcase/nimitz-site")
IMG = BASE / "images"
CAND = IMG / "_candidates"
WORK = BASE / "_work"

records = {r["id"]: r for r in json.loads((WORK / "downloaded.json").read_text(encoding="utf-8"))}


def main():
    assert len(SHOTS) % 5 == 0, "gallery must be groups of 5 (2 wide + 3 tall)"
    for i in range(0, len(SHOTS), 5):
        sizes = [s[4] for s in SHOTS[i:i + 5]]
        assert sizes == ["wide", "wide", "tall", "tall", "tall"], f"group {i//5} sizes {sizes}"

    items = []
    for name, cap, sub, alt, size, cid in SHOTS:
        assert cid in records, f"candidate {cid} not downloaded"
        if CAND.exists():
            assert (CAND / (cid + ".jpg")).exists(), f"missing file {cid}"
        r = records[cid]
        items.append({
            "file": name, "cap": cap, "sub": sub, "alt": alt, "size": size,
            "full": f"{cap} · {sub}。Wikimedia Commons：{r['title'][5:]}（美国海军官方影像 / 公开实拍），点击可查看大图。"
        })
    CFG["gallery"]["items"] = items
    CFG["gallery"]["desc"] = GALLERY_DESC
    CFG["stage"]["desc"] = STAGE_DESC
    CFG["stage"]["cuts"] = [
        {"file": name, "cap": cap, "desc": alt}
        for name, cap, sub, alt, size, cid in SHOTS if name in CUTS
    ][:5]
    assert len(CFG["stage"]["cuts"]) == 5

    (BASE / "nimitz.json").write_text(json.dumps(CFG, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote nimitz.json with", len(items), "gallery photos")

    if CAND.exists():
        for name, cap, sub, alt, size, cid in SHOTS:
            shutil.copyfile(CAND / (cid + ".jpg"), IMG / name)
        shutil.copyfile(CAND / (FEATURE + ".jpg"), IMG / "feature.jpg")
        shutil.copyfile(CAND / (STAGE + ".jpg"), IMG / "stage.jpg")
        print("published", len(SHOTS), "gallery + feature + stage")
    else:
        print("candidate dir cleaned; skipped publishing (docs refresh only)")

    lines = [
        "# 尼米兹级 · 展示台 · 图片素材清单",
        "",
        "本站点**全部图片均为真实实拍照片**，无 AI 生成图、无 3D 渲染图。",
        f"02 区「多角度图集」共 {len(SHOTS)} 张，另含 1 张首屏 Hero 背景（`feature.jpg`）与 1 张 01 区实拍精选台主图（`stage.jpg`）。",
        "01 区下方 5 张精选缩略预览复用图集文件。",
        "",
        "素材来自 Wikimedia Commons 收录的公开影像，绝大多数为**美国海军官方照片（U.S. Navy photo，公有领域）**，",
        "另有少量航展 / 港口公开摄影作品；具体作者与许可以各文件页为准，版权归原作者与原发布机构所有，仅供爱好者交流参考。",
        "",
        "| 站点文件名 | 说明 | Commons 原始文件名 | 来源文件页 |",
        "|---|---|---|---|",
    ]
    for name, cap, sub, alt, size, cid in SHOTS:
        r = records[cid]
        lines.append(f'| `{name}` | {cap} | {r["title"][5:]} | [文件页]({r["page"]}) |')
    r = records[FEATURE]
    lines.append(f'| `feature.jpg` | 首屏 Hero 背景 | {r["title"][5:]} | [文件页]({r["page"]}) |')
    r = records[STAGE]
    lines.append(f'| `stage.jpg` | 01 区实拍精选台主图 | {r["title"][5:]} | [文件页]({r["page"]}) |')
    lines += [
        "",
        "## 说明",
        "",
        f"- 02 区「多角度图集」共 {len(SHOTS)} 张，按 `[wide, wide, tall, tall, tall] × {len(SHOTS)//5}` 排布，无空位；点击任意图片可灯箱放大。",
        "- 01 区主图支持全屏查看（ESC 退出），5 张精选缩略图可点击放大。",
        "- 图片统一取 Wikimedia Commons 的 1280px 缩略图，仅做 JPEG 重编码，未修改画面内容。",
        "- 原始拼图与候选清单见 `_work/`（`contact*.jpg`、`confirm*.jpg`、`candidates.json`、`downloaded.json`），可据此重下或替换选图。",
        "- 复现：`python -u _work/enumerate.py` → `python -u _work/collect.py` → 选定后写 `_work/shots.py` → `python _work/build_site.py`。",
        "",
        "## 免责声明",
        "",
        "照片版权归原作者与原发布机构所有；本页面仅作军事科普与爱好者交流使用，不代表任何官方立场。",
    ]
    (IMG / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    index = BASE / "index.html"
    if index.exists():
        html = index.read_text(encoding="utf-8")
        refs = sorted(set(re.findall(r"images/([A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp))", html)))
        missing = [r for r in refs if not (IMG / r).is_file()]
        print("html refs", len(refs), "| missing", missing)
        assert not missing
    readme = WORK / "README.site.md"
    if readme.exists():
        shutil.copyfile(readme, BASE / "README.md")
        print("restored README.md")


if __name__ == "__main__":
    main()
