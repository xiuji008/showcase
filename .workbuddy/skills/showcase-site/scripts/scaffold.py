#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""配置驱动的装备展示台脚手架。

用法：
    python scripts/scaffold.py --config path/to/equipment.json --out path/to/site-dir
    python scripts/scaffold.py --config ... --out ... --force

读取 assets/site-template.html（亮色主题 + 6 大板块骨架），把 {{PLACEHOLDER}}
渲染成一台装备的完整静态站点。产出：
    <out>/index.html            页面（iframe 版，等待 teardown.html）
    <out>/equipment.json        配置副本（改完可重跑）
    <out>/README.md             项目说明
    <out>/images/README.md      图片清单，供素材生成阶段对照
    <out>/images/               图片目录

不负责：图片素材生成、3D 模型构建、单文件融合。这三步见 SKILL.md 的阶段 2/3/5。
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_TEMPLATE = HERE.parent / "assets" / "site-template.html"

PLACEHOLDERS = [
    "TITLE", "HERO_IMAGE", "NAV_MARK", "NAV_LABEL", "HERO_BLOCK",
    "STAGE_DESC", "STAGE_TITLE", "CUT_ITEMS",
    "GALLERY_DESC", "GALLERY_ITEMS",
    "SPEC_DESC", "SPEC_CARDS",
    "VARIANT_DESC", "VARIANT_CARDS",
    "COMBAT_DESC", "COMBAT_MAIN", "COMBAT_ITEMS",
    "TIMELINE_DESC", "TIMELINE_ITEMS",
    "FOOTER_LEFT", "FOOTER_NOTE",
]


def esc(x) -> str:
    """纯文本字段的轻量转义；允许简单 HTML 标签的字段不要用这个。"""
    return str(x).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def render_hero(cfg: dict) -> str:
    h = cfg["hero"]
    out = [
        f'  <div class="tag">{h["tag"]}</div>',
        f'  <h1>{h["name"]}<span class="en">{h["en"]}</span></h1>',
        f'  <p class="sub">{h["sub"]}</p>',
        '  <div class="hero-stats">',
    ]
    for st in h["stats"]:
        out.append(f'    <div class="chip"><b>{st["v"]}</b>{st["k"]}</div>')
    out.append('  </div>')
    return "\n".join(out) + "\n"


def render_cuts(cfg: dict) -> str:
    out = []
    for c in cfg["stage"]["cuts"]:
        out.append(
            f'    <div class="cut-item" data-cap="{esc(c.get("desc", c["cap"]))}">'
            f'<img src="images/{c["file"]}" alt="{esc(c["cap"])}">'
            f'<div class="cut-cap">{c["cap"]}</div></div>'
        )
    return "\n".join(out) + "\n"


def render_gallery(cfg: dict) -> str:
    out = []
    for g in cfg["gallery"]["items"]:
        size = g.get("size", "wide")
        if size not in ("wide", "tall"):
            raise ValueError(f"gallery size 只能是 wide/tall，收到 {size!r}")
        full = g.get("full", f'{g["cap"]} · {g["sub"]}')
        out.append(
            f'    <div class="g-item {size}" data-cap="{esc(full)}">'
            f'<img src="images/{g["file"]}" alt="{esc(g.get("alt", g["cap"]))}">'
            f'<div class="g-cap">{g["cap"]}<small>{g["sub"]}</small></div></div>'
        )
    return "\n".join(out) + "\n"


def render_specs(cfg: dict) -> str:
    out = []
    for card in cfg["specs"]["cards"]:
        out.append('    <div class="spec-card">')
        out.append(f'      <h3>{card["title"]}</h3>')
        for row in card["rows"]:
            out.append(
                f'      <div class="spec-row"><span class="k">{row["k"]}</span>'
                f'<span class="v">{row["v"]}</span></div>'
            )
        out.append('    </div>')
    return "\n".join(out) + "\n"


def render_variants(cfg: dict) -> str:
    out = []
    for v in cfg["variants"]["cards"]:
        tag_cls = "v-tag alt" if v.get("alt") else "v-tag"
        meta = "".join(f'<span>{esc(m)}</span>' for m in v.get("meta", []))
        out.append('    <div class="v-card">')
        out.append(f'      <span class="{tag_cls}">{esc(v["tag"])}</span>')
        out.append(f'      <h4>{v["title"]}</h4>')
        out.append(f'      <p>{v["desc"]}</p>')
        out.append(f'      <div class="v-meta">{meta}</div>')
        out.append('    </div>')
    return "\n".join(out) + "\n"


def render_combat_main(cfg: dict) -> str:
    c = cfg["combat"]
    out = ['      <h3>官方公开的任务表现</h3>']
    for p in c.get("main", []):
        out.append(f'      <p>{p}</p>')
    out.append(f'      <div class="alert">{c.get("alert", "")}</div>')
    return "\n".join(out) + "\n"


def render_combat_items(cfg: dict) -> str:
    out = []
    for it in cfg["combat"]["items"]:
        out.append(
            f'      <div class="c-item"><span class="year">{esc(it["year"])}</span>'
            f'<div><h4>{it["title"]}</h4><p>{it["desc"]}</p></div></div>'
        )
    return "\n".join(out) + "\n"


def render_timeline(cfg: dict) -> str:
    out = []
    for it in cfg["timeline"]["items"]:
        out.append(
            f'    <div class="t-item"><div class="year">{esc(it["year"])}</div>'
            f'<h4>{it["title"]}</h4><p>{it["desc"]}</p></div>'
        )
    return "\n".join(out) + "\n"


def build_values(cfg: dict) -> dict:
    return {
        "TITLE": cfg["title"],
        "HERO_IMAGE": cfg["heroImage"],
        "NAV_MARK": cfg["navMark"],
        "NAV_LABEL": cfg["navLabel"],
        "HERO_BLOCK": render_hero(cfg),
        "STAGE_DESC": cfg["stage"]["desc"],
        "STAGE_TITLE": cfg["stage"]["title"],
        "CUT_ITEMS": render_cuts(cfg),
        "GALLERY_DESC": cfg["gallery"]["desc"],
        "GALLERY_ITEMS": render_gallery(cfg),
        "SPEC_DESC": cfg["specs"]["desc"],
        "SPEC_CARDS": render_specs(cfg),
        "VARIANT_DESC": cfg["variants"]["desc"],
        "VARIANT_CARDS": render_variants(cfg),
        "COMBAT_DESC": cfg["combat"]["desc"],
        "COMBAT_MAIN": render_combat_main(cfg),
        "COMBAT_ITEMS": render_combat_items(cfg),
        "TIMELINE_DESC": cfg["timeline"]["desc"],
        "TIMELINE_ITEMS": render_timeline(cfg),
        "FOOTER_LEFT": cfg["footerLeft"],
        "FOOTER_NOTE": cfg["footerNote"],
    }


def image_manifest(cfg: dict) -> str:
    lines = [
        f'# {cfg["title"]} · 图片素材清单',
        "",
        "所有图片放在本目录（`images/`），文件名必须与下表一致。",
        "摄影类图片为真实实拍照片（Wikimedia Commons 等公开渠道，逐张登记来源）；结构类图片由 teardown 控制台的审片静帧复制而来。",
        "",
        "## Hero 大图",
        "",
        f'- `{cfg["heroImage"]}` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）',
        "",
        "## 图库（02 区）",
        "",
    ]
    for g in cfg["gallery"]["items"]:
        lines.append(f'- `{g["file"]}` — {g["cap"]}（{g["sub"]}），布局 `{g.get("size", "wide")}`')
    lines += ["", "## 结构透视台预览（01 区）", ""]
    for c in cfg["stage"]["cuts"]:
        lines.append(f'- `{c["file"]}` — {c["cap"]}（{c.get("desc", "")}）')
    lines += [
        "",
        "## 核对",
        "",
        "生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。",
        "页面图片为公开实拍照片，版权归原摄影者与原发布机构所有；README 与页脚必须保留免责声明。",
        "",
    ]
    return "\n".join(lines)


def project_readme(cfg: dict) -> str:
    return "\n".join([
        f'# {cfg["title"]}',
        "",
        "军事爱好者系列展示台之一，纯静态单页站点。",
        "",
        "## 目录",
        "",
        "```",
        "├── index.html          站点页面（亮色主题，6 大板块）",
        "├── equipment.json      内容配置，改完重跑 scaffold.py 即可刷新页面",
        "├── teardown.html       3D 结构透视控制台（由 teardown skill 产出，待生成）",
        "├── TEARDOWN.md         3D 模型来源与复现说明（待生成）",
        "└── images/             图片素材，清单见 images/README.md",
        "```",
        "",
        "## 运行",
        "",
        "```bash",
        "python -m http.server 8080",
        "# 访问 http://localhost:8080",
        "```",
        "",
        "页面 01 区以 iframe 引用 `teardown.html`；该文件由 teardown skill 构建后放入本目录。",
        "若改为无 iframe 的单文件版，用 `scripts/fuse.py` 融合。",
        "",
        "## 免责声明",
        "",
        cfg["footerNote"].lstrip("* "),
        "",
    ])


def main() -> int:
    ap = argparse.ArgumentParser(description="配置驱动的军事装备展示台脚手架")
    ap.add_argument("--config", required=True, help="装备配置 JSON 路径")
    ap.add_argument("--out", required=True, help="输出站点目录")
    ap.add_argument("--template", default=str(DEFAULT_TEMPLATE), help="站点模板 HTML")
    ap.add_argument("--force", action="store_true", help="允许覆盖已存在的 index.html")
    args = ap.parse_args()

    cfg_path = Path(args.config).resolve()
    out = Path(args.out).resolve()
    tpl_path = Path(args.template).resolve()

    if not cfg_path.is_file():
        print(f"[ERR] 配置文件不存在: {cfg_path}", file=sys.stderr)
        return 1
    if not tpl_path.is_file():
        print(f"[ERR] 模板不存在: {tpl_path}", file=sys.stderr)
        return 1

    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    missing = [k for k in ("id", "title", "navMark", "navLabel", "heroImage", "hero",
                           "stage", "gallery", "specs", "variants", "combat",
                           "timeline", "footerLeft", "footerNote") if k not in cfg]
    if missing:
        print(f"[ERR] 配置缺少必填字段: {missing}", file=sys.stderr)
        return 1

    tpl = tpl_path.read_text(encoding="utf-8")
    tpl_ph = set(re.findall(r"\{\{([A-Z_]+)\}\}", tpl))
    if tpl_ph != set(PLACEHOLDERS):
        print(f"[WARN] 模板占位符与脚本预期不一致: 多 {tpl_ph - set(PLACEHOLDERS)}, 少 {set(PLACEHOLDERS) - tpl_ph}")

    values = build_values(cfg)
    html = tpl
    for key, val in values.items():
        html = html.replace("{{" + key + "}}", val)
    leftover = re.findall(r"\{\{[A-Z_]+\}\}", html)
    if leftover:
        print(f"[ERR] 仍有未替换占位符: {sorted(set(leftover))}", file=sys.stderr)
        return 1

    index = out / "index.html"
    if index.exists() and not args.force:
        print(f"[ERR] {index} 已存在；要覆盖请加 --force", file=sys.stderr)
        return 1

    (out / "images").mkdir(parents=True, exist_ok=True)
    index.write_text(html, encoding="utf-8")
    shutil.copyfile(cfg_path, out / "equipment.json")
    (out / "README.md").write_text(project_readme(cfg), encoding="utf-8")
    (out / "images" / "README.md").write_text(image_manifest(cfg), encoding="utf-8")

    # 资源引用核对
    refs = sorted(set(re.findall(r'images/([A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp))', html)))
    missing_imgs = [r for r in refs if not (out / "images" / r).is_file()]

    print(f"[OK] 站点已生成: {out}")
    print(f"     index.html  {index.stat().st_size:,} B  | 占位符全部替换: {len(PLACEHOLDERS)}")
    print(f"     配置引用图片 {len(refs)} 张，当前缺失 {len(missing_imgs)} 张（阶段 2 需生成）")
    if missing_imgs:
        print("     待补: " + ", ".join(missing_imgs))
    print("\n下一步:")
    print("  1. 按 images/README.md 生成图片素材")
    print("  2. 用 teardown skill 构建 3D 控制台 → teardown.html + 5 张结构截图")
    print("  3. （可选）python scripts/fuse.py 把 3D 控制台融合成单文件")
    print("  4. python scripts/verify.py --site <目录> 做渲染验收")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
