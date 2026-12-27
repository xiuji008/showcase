"""Publish selected real Su-30 photos into images/ under semantic names, and rebuild the image inventory."""
import json
import shutil
from pathlib import Path

BASE = Path("D:/xj/codeup/showcase/su30-site")
IMG = BASE / "images"
CAND = IMG / "_candidates"          # Wikimedia Commons candidates: cNN.jpg
SINA = BASE / "_work" / "web_candidates"  # Sina gallery candidates: sNN.jpg
WORK = BASE / "_work"

# semantic name -> candidate id (chosen after visual inspection of contact sheets)
MAP = {
    "01-banking.jpg": "c01",
    "02-formation.jpg": "s32",
    "03-underside.jpg": "s58",
    "04-climb.jpg": "c06",
    "05-topview.jpg": "c07",
    "06-two-ship.jpg": "s28",
    "07-afterburner.jpg": "s36",
    "08-hangar.jpg": "s53",
    "09-taxi.jpg": "s55",
    "10-static.jpg": "c02",
    "11-sunset.jpg": "s43",
    "12-four-ship.jpg": "s73",
    "13-maintenance.jpg": "s17",
    "14-cockpit.jpg": "s20",
    "15-front.jpg": "c04",
    "16-payload.jpg": "c05",
    "17-belly-flight.jpg": "s69",
    "18-airshow.jpg": "c10",
    "19-front-gear.jpg": "c03",
    "20-lineup.jpg": "s51",
}
FEATURE = "s30"

commons = {r["id"]: r for r in json.loads((WORK / "candidates.json").read_text(encoding="utf-8"))}
sina = {r["id"]: r for r in json.loads((WORK / "sina_records.json").read_text(encoding="utf-8"))}


def source(cid):
    if cid.startswith("c"):
        r = commons[cid]
        return r["title"], r["page"]
    r = sina[cid]
    return ("新浪军事公开图集 · " + r["url"].split("/")[-1],
            "https://slide.mil.news.sina.com.cn/slide_8_193_11904.html")


def path_of(cid):
    return (CAND if cid.startswith("c") else SINA) / (cid + ".jpg")


def main():
    used = []
    for name, cid in MAP.items():
        src = path_of(cid)
        assert src.exists(), f"missing candidate {cid} for {name}"
        shutil.copyfile(src, IMG / name)
        used.append((name, cid))
    if FEATURE:
        shutil.copyfile(path_of(FEATURE), IMG / "feature.jpg")

    lines = [
        "# 苏-30 侧卫 · 展示台 · 图片素材清单",
        "",
        "本站点**全部图片均为真实实拍照片**，无 AI 生成图、无 3D 渲染图。",
        "Commons 部分来自 Wikimedia Commons 收录的各国军方 / 航空摄影师公开发布影像，",
        "按各自 CC BY-SA / 公有领域授权使用；其余来自新浪军事公开图集（解放军苏-30MKK 训练、整备与飞行影像）。",
        "版权归原作者与原发布机构所有，仅供爱好者交流参考。",
        "",
        "| 站点文件名 | 说明 | 原始来源 | 来源页 |",
        "|---|---|---|---|",
    ]
    cfg = json.loads((BASE / "equipment.json").read_text(encoding="utf-8"))
    caps = {g["file"]: g["cap"] for g in cfg["gallery"]["items"]}
    caps["feature.jpg"] = "首屏 / 实拍精选台主图"
    for name, cid in used:
        title, page = source(cid)
        lines.append(f'| `{name}` | {caps.get(name, "-")} | {title} | [来源页]({page}) |')
    if FEATURE:
        title, page = source(FEATURE)
        lines.append(f'| `feature.jpg` | 首屏 / 实拍精选台主图 | {title} | [来源页]({page}) |')
    lines += [
        "",
        "## 说明",
        "",
        "- 01 区「实拍精选台」主图 + 5 张精选缩略预览，均复用上表文件（无额外图片）。",
        "- 02 区「多角度图集」共 20 张，点击任意图片可灯箱放大；01 区主图支持全屏查看（ESC 退出）。",
        "- 原始候选与拼图见 `_work/`（`images/_candidates/`、`web_candidates/`、`*_contact*.jpg`），可据此替换选图。",
        "- 复现：`python _work/collect_su30.py` / `python _work/fetch_sina.py` → 选定后运行 `python _work/publish_images.py`。",
        "",
        "## 免责声明",
        "",
        "照片版权归原作者与原发布机构所有；本页面仅作军事科普与爱好者交流使用，不代表任何官方立场。",
    ]
    (IMG / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    import re
    html = (BASE / "index.html").read_text(encoding="utf-8")
    refs = sorted(set(re.findall(r"images/([A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp))", html)))
    missing = [r for r in refs if not (IMG / r).is_file()]
    print("published", len(used), "+ feature" if FEATURE else "", "| refs", len(refs), "| missing", missing)
    assert not missing


if __name__ == "__main__":
    main()
