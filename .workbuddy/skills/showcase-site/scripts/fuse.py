#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 teardown skill 产出的自包含 3D 控制台融合进展示台 index.html（无 iframe 单文件版）。

用法：
    python scripts/fuse.py --site path/to/site-dir --model path/to/dist/j35.html
    python scripts/fuse.py --site ... --model ... --title "歼-35 3D 结构透视台"

前提：`--site/index.html` 必须是 scaffold.py 产出的 **iframe 版**（含 #stage-frame 与
`<iframe src="teardown.html">`）。融合前的 iframe 版会备份为 index.iframe.backup.html。

为什么不直接粘贴控制台代码：
  - 控制台 CSS 的 :root 变量会覆盖主站亮色变量
  - html,body{overflow:hidden} 会让主站滚不动
  - 运行时注入的 <style> 含 .chip 等全局类，会撞上 Hero 数据条
  - 全屏缩放基准用 innerWidth/innerHeight，假设独占视口
  - 全局 keydown 监听会抢走主站空格/方向键
因此用 <template> + Shadow DOM 隔离，并对 module script 做 6 处适配。

打包产物被压缩过（变量名每次构建都可能不同），所以适配一律用正则匹配模式，
不硬编码变量名；每项替换次数会打印出来，关键项为 0 时直接报错。
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

HOST = "__host"
SHADOW = "__shadow"

RETURN_BUTTON = """<script>
if (window.self !== window.top) {
  addEventListener('DOMContentLoaded', function () {
    var a = document.createElement('a');
    a.href = 'index.html';
    a.textContent = '← 返回展示台';
    a.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9999;' +
      'padding:9px 16px;background:rgba(255,255,255,.95);color:#1b2531;' +
      'border:1px solid #d5dde6;font:13px/1.4 sans-serif;text-decoration:none;' +
      'box-shadow:0 3px 14px rgba(27,37,49,.18)';
    document.body.appendChild(a);
  });
}
</script>
"""


def adapt_css(css: str) -> tuple[str, int]:
    n = 0
    css, k = re.subn(
        r':root\[data-theme=[\'"]light[\'"]\]\s+(\.cap::before)',
        r':host([data-theme="light"]) \1', css)
    n += k
    css, k = re.subn(r':root\[data-theme=[\'"]light[\'"]\]', ':host([data-theme="light"])', css)
    n += k
    css, k = re.subn(r':root\s*\{', ':host {', css)
    n += k
    return css, n


def adapt_module(mod: str) -> tuple[str, dict]:
    report: dict[str, int] = {}

    # 1) DOM 查询指向 shadow root
    mod, n = re.subn(r'document\.getElementById\(\s*["\']app["\']\s*\)',
                     f'{SHADOW}.getElementById("app")', mod)
    report["app 查询 → shadow"] = n

    # 2) 动态注入的 <style> 与提示元素改插 shadow root
    mod, n = re.subn(r'document\.head\.appendChild\(([^)]+)\)',
                     lambda m: f'{SHADOW}.appendChild({m.group(1)})', mod)
    report["head.appendChild → shadow"] = n
    mod, n = re.subn(r'document\.body\.appendChild\(([^)]+)\)',
                     lambda m: f'{SHADOW}.appendChild({m.group(1)})', mod)
    report["body.appendChild → shadow"] = n

    # 3) 缩放基准改为容器尺寸（负向断言避免误伤 window.innerWidth）
    mod, n = re.subn(r'(?<![\w$.])innerWidth\b', f'{HOST}.clientWidth', mod)
    report["innerWidth → 容器宽"] = n
    mod, n = re.subn(r'(?<![\w$.])innerHeight\b', f'{HOST}.clientHeight', mod)
    report["innerHeight → 容器高"] = n

    # 4) resize 之外补 ResizeObserver（容器尺寸 / 全屏切换时重算）
    pat = r'addEventListener\(\s*["\']resize["\']\s*,\s*([\w$]+)\s*\)\s*;\s*\1\s*\(\s*\)\s*;'
    mod, n = re.subn(pat,
                     lambda m: f'addEventListener("resize",{m.group(1)});'
                               f'new ResizeObserver({m.group(1)}).observe({HOST});{m.group(1)}();',
                     mod)
    # 4b) esbuild 会把 addEventListener/调用折叠进后续 if 条件的逗号表达式：
    #     if(addEventListener("resize",M),M(),...) → 拆开并在 if( 前注入 ResizeObserver
    pat_if = (r'if\(\s*addEventListener\(\s*["\']resize["\']\s*,\s*([\w$]+)\s*\)'
              r'\s*,\s*\1\s*\(\s*\)\s*,')
    mod, k = re.subn(pat_if,
                     lambda m: f'addEventListener("resize",{m.group(1)});'
                               f'new ResizeObserver({m.group(1)}).observe({HOST});{m.group(1)}();if(',
                     mod)
    n += k
    if n == 0:
        mod, n = re.subn(r'addEventListener\(\s*["\']resize["\']\s*,\s*([\w$]+)\s*\)',
                         lambda m: f'addEventListener("resize",{m.group(1)});'
                                   f'new ResizeObserver({m.group(1)}).observe({HOST});',
                         mod)
    report["resize → 加 ResizeObserver"] = n

    # 5) 全局 keydown 加守卫：仅悬停 / 全屏 / 焦点在控制台内时响应
    guard = (f'if(!({HOST}.classList.contains("full")||{HOST}.matches(":hover")||'
             f'{HOST}.contains(document.activeElement)))return;')
    mod, n = re.subn(r'addEventListener\(\s*["\']keydown["\']\s*,\s*([\w$]+)\s*=>\s*\{',
                     lambda m: f'addEventListener("keydown",{m.group(1)}=>{{{guard}', mod)
    report["keydown → 加作用域守卫"] = n

    return mod, report


def extract_model(html: str) -> tuple[str, str]:
    if "<style>" not in html or "</style>" not in html:
        raise ValueError("模型 HTML 里找不到 <style> 块")
    css = html[html.index("<style>") + 7: html.index("</style>")]
    m = re.search(r'<script\s+type=["\']module["\']\s*>(.*?)</script>', html, flags=re.S)
    if not m:
        raise ValueError("模型 HTML 里找不到 <script type=\"module\"> 块")
    return css, m.group(1)


def adapt_standalone(model_html: str, title: str) -> str:
    s = model_html
    s, n = re.subn(r'<html\s+lang=["\'][^"\']*["\']', '<html lang="zh-CN"', s, count=1)
    if n == 0:
        s = s.replace("<html>", '<html lang="zh-CN">', 1)
    s = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', s, count=1, flags=re.S)
    if RETURN_BUTTON.strip() not in s:
        s = s.replace("</body>", RETURN_BUTTON + "</body>", 1)
    return s


def main() -> int:
    ap = argparse.ArgumentParser(description="teardown 3D 控制台 → 展示台单文件融合")
    ap.add_argument("--site", required=True, help="站点目录（含 iframe 版 index.html）")
    ap.add_argument("--model", required=True, help="teardown 构建产物 HTML 路径")
    ap.add_argument("--title", default="", help="独立入口 teardown.html 的标题")
    ap.add_argument("--no-standalone", action="store_true", help="不生成独立入口 teardown.html")
    ap.add_argument("--force", action="store_true", help="覆盖已有的 teardown.html / 备份文件")
    args = ap.parse_args()

    site = Path(args.site).resolve()
    model_path = Path(args.model).resolve()
    index = site / "index.html"

    if not index.is_file():
        print(f"[ERR] 找不到 {index}", file=sys.stderr)
        return 1
    if not model_path.is_file():
        print(f"[ERR] 找不到模型文件 {model_path}", file=sys.stderr)
        return 1

    html = index.read_text(encoding="utf-8")
    if "cutaway-host" in html or "cutaway-tpl" in html:
        print("[ERR] index.html 已是融合版；请先还原 index.iframe.backup.html", file=sys.stderr)
        return 1
    if 'src="teardown.html"' not in html:
        print("[ERR] index.html 里找不到 <iframe src=\"teardown.html\">，无法定位融合位置", file=sys.stderr)
        return 1

    model_html = model_path.read_text(encoding="utf-8")
    try:
        css, mod = extract_model(model_html)
    except ValueError as e:
        print(f"[ERR] {e}", file=sys.stderr)
        return 1

    css, css_n = adapt_css(css)
    mod, report = adapt_module(mod)

    critical = ["app 查询 → shadow", "innerWidth → 容器宽", "innerHeight → 容器高",
                "resize → 加 ResizeObserver", "keydown → 加作用域守卫"]
    zero = [k for k in critical if report[k] == 0]
    if zero:
        print("[ERR] 以下关键适配项一次都没匹配上（模型版本可能变了，需人工检查）:", file=sys.stderr)
        for k in zero:
            print(f"       - {k}", file=sys.stderr)
        print("       适配明细:", report, file=sys.stderr)
        return 1

    init = (f'const {HOST} = document.getElementById("cutaway-host");\n'
            f'const {SHADOW} = {HOST}.attachShadow({{mode:"open"}});\n'
            f'{SHADOW}.innerHTML = document.getElementById("cutaway-tpl").innerHTML;\n')

    # ---- 主页面 CSS：容器改名，移除 iframe 规则 ----
    html = html.replace("  #stage-frame {", "  #cutaway-host {")
    html = re.sub(r'  #stage-frame iframe \{[^\n]*\}\n', "", html)
    html = html.replace("  #stage-frame.full {", "  #cutaway-host.full {")
    html = html.replace(
        "border: 1px solid var(--line); background: #f3f2ee; overflow: hidden;",
        "border: 1px solid var(--line); background: #e7ebef; overflow: hidden;", 1)

    # ---- 主页面 HTML：iframe → shadow host ----
    html, n = re.subn(r'  <div id="stage-frame">\s*<iframe[^>]*></iframe>\s*</div>',
                      '  <div id="cutaway-host"></div>', html, flags=re.S)
    if n != 1:
        print(f"[ERR] iframe 容器替换失败（匹配 {n} 次）", file=sys.stderr)
        return 1

    # ---- 主页面普通脚本：容器 id ----
    html = re.sub(r'getElementById\(["\']stage-frame["\']\)',
                  'getElementById("cutaway-host")', html)

    # ---- 注入 template 与 module script ----
    tpl = ('<template id="cutaway-tpl">\n<style>\n' + css +
           '\n</style>\n<div id="app"></div>\n</template>\n')
    html = html.replace("</head>", tpl + "</head>", 1)
    html = html.replace("</body>",
                        '<script type="module">\n' + init + mod + '\n</script>\n</body>', 1)

    # ---- 备份 + 写入 ----
    backup = site / "index.iframe.backup.html"
    if not backup.exists() or args.force:
        shutil.copyfile(index, backup)
    index.write_text(html, encoding="utf-8")

    # ---- 独立入口 ----
    if not args.no_standalone:
        standalone = site / "teardown.html"
        if not standalone.exists() or args.force:
            cfg_file = site / "equipment.json"
            title = args.title
            if not title and cfg_file.is_file():
                title = json.loads(cfg_file.read_text(encoding="utf-8")).get("stage", {}).get("title", "")
            standalone.write_text(
                adapt_standalone(model_html, title or "3D 结构透视台"), encoding="utf-8")

    print(f"[OK] 融合完成: {index}  {index.stat().st_size:,} B")
    print(f"     备份: {backup.name}  | 独立入口: {'跳过' if args.no_standalone else 'teardown.html'}")
    print(f"     CSS :root→:host: {css_n} 处")
    for k, v in report.items():
        print(f"     {k}: {v} 处")
    print("\n下一步: python scripts/verify.py --site <站点目录> 做渲染验收")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
