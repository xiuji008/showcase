"""Publish selected real photos into images/ under semantic names, and rebuild the image inventory."""
import json
import shutil
from pathlib import Path

BASE = Path("D:/xj/codeup/showcase/f35-site")
IMG = BASE / "images"
CAND = WORK / "_candidates"
WORK = BASE / "_work"

# semantic name -> candidate id (filled after visual selection from contact sheets)
MAP = {
    "f35a-top.jpg": "c39",
    "f35a-side.jpg": "c45",
    "f35c-carrier.jpg": "c23",
    "f35c-flight.jpg": "c66",
    "shockwave.jpg": "c31",
    "formation.jpg": "c22",
    "f35i-formation.jpg": "c49",
    "afterburner.jpg": "c61",
    "f35i-afterburn.jpg": "c44",
    "night-mission.jpg": "c09",
    "refuel.jpg": "c50",
    "red-flag.jpg": "c34",
    "airshow.jpg": "c14",
    "static.jpg": "c26",
    "nose.jpg": "c03",
    "cockpit.jpg": "c15",
    "bay.jpg": "c06",
    "head-on.jpg": "c40",
    "lowpass.jpg": "c43",
    "ground-crew.jpg": "c25",
}
FEATURE = "c01"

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

    lines = [
        "# F-35 闪电 II · 展示台 · 图片素材清单",
        "",
        "本站点**全部图片均为真实实拍照片**，无 AI 生成图、无 3D 渲染图。",
        "素材来自 Wikimedia Commons 收录的各国军方 / 官方摄影师公开发布影像",
        "（美国空军、美国海军、美国海军陆战队、英国皇家空军/皇家海军、以色列空军、澳大利亚皇家空军等），",
        "多数为美国政府作品（公有领域）或 CC BY 授权，具体作者与许可以各文件页为准；",
        "版权归原作者与原发布机构所有，仅供爱好者交流参考。",
        "",
        "| 站点文件名 | 说明 | Commons 原始文件名 | 来源文件页 |",
        "|---|---|---|---|",
    ]
    cfg = json.loads((BASE / "equipment.json").read_text(encoding="utf-8"))
    caps = {g["file"]: g["cap"] for g in cfg["gallery"]["items"]}
    caps["feature.jpg"] = "首屏 / 实拍精选台主图"
    for name, cid in used:
        r = records[cid]
        lines.append(f'| `{name}` | {caps.get(name, "-")} | {r["title"]} | [文件页]({r["page"]}) |')
    if FEATURE:
        r = records[FEATURE]
        lines.append(f'| `feature.jpg` | 首屏 / 实拍精选台主图 | {r["title"]} | [文件页]({r["page"]}) |')
    lines += [
        "",
        "## 说明",
        "",
        "- 01 区「实拍精选台」主图 + 5 张精选缩略预览，均复用上表文件（无额外图片）。",
        "- 02 区「多角度图集」共 20 张，点击任意图片可灯箱放大；01 区主图支持全屏查看（ESC 退出）。",
        "- 原始候选与拼图见 `_work/`（`_candidates/`、`contact*.jpg`、`candidates.json`），可据此替换选图。",
        "- 复现：`python _work/collect_f35.py` → `python _work/fill_gaps.py` → 选定后运行 `python _work/publish_images.py`。",
        "",
        "## 免责声明",
        "",
        "照片版权归原作者与原发布机构所有；本页面仅作军事科普与爱好者交流使用，不代表任何官方立场。",
    ]
    (IMG / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    # verify no missing references
    import re
    html = (BASE / "index.html").read_text(encoding="utf-8")
    refs = sorted(set(re.findall(r"images/([A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp))", html)))
    missing = [r for r in refs if not (IMG / r).is_file()]
    print("published", len(used), "+ feature" if FEATURE else "", "| refs", len(refs), "| missing", missing)
    assert not missing


if __name__ == "__main__":
    main()
