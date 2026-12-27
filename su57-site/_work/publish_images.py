"""Publish selected real photos into images/ under semantic names, and build the image inventory."""
import json
import re
import shutil
from pathlib import Path

BASE = Path("D:/xj/codeup/showcase/su57-site")
IMG = BASE / "images"
CAND = IMG / "_candidates"
WORK = BASE / "_work"

# semantic name -> candidate id (visually selected from contact1..5 / contact_sup)
MAP = {
    "front-quarter.jpg": "c009",
    "side-profile.jpg": "c014",
    "t50-prototype.jpg": "c105",
    "t50-first-flight.jpg": "c144",
    "t50-maks2011.jpg": "c910",
    "t50-ramenskoye.jpg": "c011",
    "flight-cruise.jpg": "c039",
    "bank-turn.jpg": "c037",
    "top-view.jpg": "c106",
    "climb.jpg": "c141",
    "takeoff.jpg": "c019",
    "afterburner.jpg": "c051",
    "formation.jpg": "c007",
    "escort.jpg": "c058",
    "airshow-flight.jpg": "c050",
    "airshow-static.jpg": "c127",
    "maks-2017.jpg": "c028",
    "maks-2019.jpg": "c022",
    "maks-2021.jpg": "c158",
    "dubai-2025.jpg": "c073",
    "su57e-nose.jpg": "c074",
    "su57e-tail.jpg": "c075",
    "vector-nozzle.jpg": "c013",
    "weapon-bay.jpg": "c159",
    "cockpit.jpg": "c156",
    "kubinka.jpg": "c084",
    "zhuhai-2024.jpg": "c061",
    "pixel-camo.jpg": "c038",
    "wing-detail.jpg": "c071",
    "ground-crew.jpg": "c003",
    "zhuhai-afterburner.jpg": "c062",
    "prototype-formation.jpg": "c914",
    "su57-pair.jpg": "c926",
    "mixed-formation.jpg": "c927",
}
FEATURE = "c157"
STAGE = "c050"

records = {r["id"]: r for r in json.loads((WORK / "candidates.json").read_text(encoding="utf-8"))}


def main():
    used = []
    for name, cid in MAP.items():
        src = CAND / (cid + ".jpg")
        assert src.exists(), f"missing candidate {cid} for {name}"
        shutil.copyfile(src, IMG / name)
        used.append((name, cid))
    if FEATURE:
        shutil.copyfile(CAND / (FEATURE + ".jpg"), IMG / "feature.jpg")
    if STAGE:
        shutil.copyfile(CAND / (STAGE + ".jpg"), IMG / "stage.jpg")

    lines = [
        "# 苏-57 · 展示台 · 图片素材清单",
        "",
        "本站点**全部图片均为真实实拍照片**，无 AI 生成图、无 3D 渲染图。",
        "素材来自 Wikimedia Commons 收录的公开影像：俄国防部与联合航空制造集团（UAC）发布照片、",
        "莫斯科 / 迪拜等航展现场摄影、茹科夫斯基与库宾卡等试飞场 / 基地公开拍摄，",
        "多为 CC BY-SA / CC BY 授权或公有领域，具体作者与许可以各文件页为准；",
        "版权归原作者与原发布机构所有，仅供爱好者交流参考。",
        "",
        "| 站点文件名 | 说明 | Commons 原始文件名 | 来源文件页 |",
        "|---|---|---|---|",
    ]
    cfg = json.loads((BASE / "equipment.json").read_text(encoding="utf-8"))
    caps = {g["file"]: g["cap"] for g in cfg["gallery"]["items"]}
    caps["feature.jpg"] = "首屏 Hero 大图"
    caps["stage.jpg"] = "01 区实拍精选台主图"
    for name, cid in used:
        r = records[cid]
        lines.append(f'| `{name}` | {caps.get(name, "-")} | {r["title"][5:]} | [文件页]({r["page"]}) |')
    if FEATURE:
        r = records[FEATURE]
        lines.append(f'| `feature.jpg` | 首屏 Hero 大图 | {r["title"][5:]} | [文件页]({r["page"]}) |')
    if STAGE:
        r = records[STAGE]
        lines.append(f'| `stage.jpg` | 01 区实拍精选台主图 | {r["title"][5:]} | [文件页]({r["page"]}) |')
    lines += [
        "",
        "## 说明",
        "",
        "- 首屏 Hero 大图与 01 区「实拍精选台」主图为两张不同的实拍照片；01 区下方 5 张精选缩略预览复用图集文件。",
        f"- 02 区「多角度图集」共 {len(used)} 张，点击任意图片可灯箱放大；01 区主图支持全屏查看（ESC 退出）。",
        "- 原始候选与拼图见 `_work/`（`_candidates/`、`contact*.jpg`、`candidates.json`），可据此替换选图。",
        "- 复现：`python _work/enumerate.py` → `python _work/collect.py` → 选定后运行 `python _work/publish_images.py`。",
        "",
        "## 免责声明",
        "",
        "照片版权归原作者与原发布机构所有；本页面仅作军事科普与爱好者交流使用，不代表任何官方立场。",
    ]
    (IMG / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    html = (BASE / "index.html").read_text(encoding="utf-8")
    refs = sorted(set(re.findall(r"images/([A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp))", html)))
    missing = [r for r in refs if not (IMG / r).is_file()]
    print("published", len(used), "+ feature" if FEATURE else "", "+ stage" if STAGE else "", "| refs", len(refs), "| missing", missing)
    assert not missing


if __name__ == "__main__":
    main()
