#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把融合版 index.html 还原为 iframe 版（fuse.py 的逆操作），保留融合之后改过的页面内容。

用法：
    python scripts/unfuse.py --site path/to/site-dir            # 还原到 index.iframe.backup.html
    python scripts/unfuse.py --site ... --out index.iframe.html  # 写到指定文件，不动备份

适用场景：index.html 已融合，之后又改过文案 / 图集，此时旧的 index.iframe.backup.html 已过期，
不能直接拿它重新 fuse。本脚本从当前 index.html 剥离 <template id="cutaway-tpl"> 与模块脚本，
把容器恢复为 iframe（引用 teardown.html），其余内容原样保留。还原后即可重新执行 fuse.py。
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

IFRAME_RULE = "  #stage-frame iframe { width: 100%; height: 100%; border: 0; display: block; }\n"
IFRAME_HTML = '  <div id="stage-frame">\n    <iframe src="teardown.html" title="3D 结构透视台" loading="lazy"></iframe>\n  </div>'


def main() -> int:
    ap = argparse.ArgumentParser(description="融合版 index.html → iframe 版")
    ap.add_argument("--site", required=True, help="站点目录（含融合版 index.html）")
    ap.add_argument("--out", default="", help="输出文件名（相对站点目录），默认覆盖 index.iframe.backup.html")
    args = ap.parse_args()

    site = Path(args.site).resolve()
    index = site / "index.html"
    if not index.is_file():
        print(f"[ERR] 找不到 {index}", file=sys.stderr)
        return 1
    html = index.read_text(encoding="utf-8")
    if "cutaway-tpl" not in html or "cutaway-host" not in html:
        print("[ERR] index.html 不是融合版（找不到 cutaway-tpl / cutaway-host）", file=sys.stderr)
        return 1

    backup = site / "index.iframe.backup.html"
    iframe_rule, iframe_html = IFRAME_RULE, IFRAME_HTML
    if backup.is_file():
        old = backup.read_text(encoding="utf-8")
        m = re.search(r'  #stage-frame iframe \{[^\n]*\}\n', old)
        if m:
            iframe_rule = m.group(0)
        m = re.search(r'  <div id="stage-frame">\s*<iframe[^>]*></iframe>\s*</div>', old, flags=re.S)
        if m:
            iframe_html = m.group(0)

    # 1) 剥离 template 与模块脚本
    html, n1 = re.subn(r'<template id="cutaway-tpl">.*?</template>\n', "", html, flags=re.S)
    html, n2 = re.subn(r'<script type="module">\s*const __host = document\.getElementById\("cutaway-host"\);.*?</script>\n',
                       "", html, flags=re.S)
    if n1 != 1 or n2 != 1:
        print(f"[ERR] 剥离融合块失败（template {n1} 处，module {n2} 处）", file=sys.stderr)
        return 1

    # 2) CSS：容器改名，补回 iframe 规则与 iframe 版背景色
    html = html.replace("  #cutaway-host {", "  #stage-frame {", 1)
    html = html.replace("  #cutaway-host.full {", "  #stage-frame.full {", 1)
    html = re.sub(r'(  #stage-frame \{[^}]*\}\n)', lambda m: m.group(1) + iframe_rule, html, count=1)
    html = html.replace("border: 1px solid var(--line); background: #e7ebef; overflow: hidden;",
                        "border: 1px solid var(--line); background: #f3f2ee; overflow: hidden;", 1)

    # 3) HTML 与普通脚本：shadow host → iframe 容器
    html, n3 = re.subn(r'  <div id="cutaway-host"></div>', lambda m: iframe_html, html, count=1)
    if n3 != 1:
        print("[ERR] 找不到 <div id=\"cutaway-host\"></div>", file=sys.stderr)
        return 1
    html = re.sub(r'getElementById\(["\']cutaway-host["\']\)', 'getElementById("stage-frame")', html)

    out = site / (args.out or "index.iframe.backup.html")
    out.write_text(html, encoding="utf-8")
    print(f"[OK] 已还原 iframe 版: {out}  {out.stat().st_size:,} B")
    print("下一步: python scripts/fuse.py --site <站点目录> --model <新模型> --force 重新融合")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
