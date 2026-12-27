#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""装备展示台验收：静态检查 + 本地 HTTP 服务 + headless Chrome 渲染截图与 JS 错误捕获。

用法：
    python scripts/verify.py --site path/to/site-dir
    python scripts/verify.py --site ... --no-browser          # 只做静态检查
    python scripts/verify.py --site ... --chrome "C:/.../chrome.exe"

产出（默认 <site>/_verify/）：
    first-screen.png      首屏（用于和融合前对比，确认主站样式没被污染）
    stage.png             3D 区（隐藏 Hero 让控制台落在视口顶部）
    fullscreen.png        全屏控制台
    verify.html / verify-full.html   验证页（可删）

验收要点：3D 模型与左右面板可见、主站标题栏/按钮正常、JS 零报错、
首屏截图与融合前字节一致（说明 Shadow DOM 没有污染主站样式）。
"""
from __future__ import annotations

import argparse
import functools
import http.server
import re
import shutil
import subprocess
import sys
import threading
from pathlib import Path

VERIFY_INJECT = """<base href="/">
<style>
html{scroll-behavior:auto!important}
.hero{display:none!important}
section{padding-top:22px!important;padding-bottom:22px!important}
#stage-sec{padding-top:78px!important}
</style>
<script>
window.__errs=[];
function __mark(){document.documentElement.setAttribute('data-err',window.__errs.join(' | ')||'none')}
addEventListener('error',function(e){window.__errs.push('ERR:'+(e.message||'')+'@'+(e.filename||'').split('/').pop()+':'+e.lineno);__mark()});
addEventListener('unhandledrejection',function(e){window.__errs.push('REJ:'+String(e.reason));__mark()});
addEventListener('load',function(){setTimeout(__mark,1500)});
</script>
"""

FULL_INJECT = """<base href="/">
<script>
addEventListener('load',function(){setTimeout(function(){var b=document.getElementById('btn-full');if(b)b.click()},1200)});
</script>
"""

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


def find_chrome(explicit: str | None) -> str | None:
    if explicit:
        return explicit if Path(explicit).is_file() else None
    for p in CHROME_CANDIDATES:
        if Path(p).is_file():
            return p
    for name in ("chrome", "msedge", "chromium", "google-chrome"):
        p = shutil.which(name)
        if p:
            return p
    return None


def static_check(site: Path, html: str) -> tuple[list[str], list[str]]:
    ok, bad = [], []
    ph = re.findall(r"\{\{[A-Z_]+\}\}", html)
    (bad if ph else ok).append(
        "占位符残留: " + (", ".join(sorted(set(ph))) if ph else "无"))
    for label, a, b in [("script", "<script", "</script>"),
                        ("body", "<body>", "</body>"),
                        ("html", "<html", "</html>")]:
        n1, n2 = html.count(a), html.count(b)
        (ok if n1 == n2 else bad).append(f"{label} 标签配对: {n1}/{n2}")
    fused = 'cutaway-tpl' in html and 'attachShadow' in html
    ok.append(f"3D 形态: {'单文件融合版（Shadow DOM）' if fused else 'iframe 版'}")
    secs = re.findall(r'<section id="([^"]+)"', html)
    (ok if len(secs) == 6 else bad).append(f"板块数: {len(secs)} ({', '.join(secs)})")

    imgs = sorted(set(re.findall(r'images/([A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp))', html)))
    missing = [i for i in imgs if not (site / "images" / i).is_file()]
    ok.append(f"图片引用: {len(imgs)} 张，缺失 {len(missing)} 张")
    if missing:
        bad.append("缺失图片: " + ", ".join(missing))
    if 'teardown.html' in html and not (site / "teardown.html").is_file() and not fused:
        bad.append("引用了 teardown.html 但文件不存在")
    return ok, bad


def chrome_run(chrome: str, url: str, out: Path, mode: str = "screenshot", shot: Path | None = None) -> str:
    cmd = [chrome, "--headless=new", "--no-sandbox",
           "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
           "--disable-dev-shm-usage", "--window-size=1600,1000",
           "--virtual-time-budget=12000"]
    if mode == "screenshot":
        cmd += [f"--screenshot={shot}", url]
    else:
        cmd += ["--dump-dom", url]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    return r.stdout or ""


def main() -> int:
    ap = argparse.ArgumentParser(description="装备展示台静态检查与渲染验收")
    ap.add_argument("--site", required=True, help="站点目录")
    ap.add_argument("--out", default="", help="报告输出目录，默认 <site>/_verify")
    ap.add_argument("--chrome", default="", help="Chrome/Edge 可执行文件路径")
    ap.add_argument("--no-browser", action="store_true", help="只做静态检查，不启动浏览器")
    args = ap.parse_args()

    site = Path(args.site).resolve()
    index = site / "index.html"
    if not index.is_file():
        print(f"[ERR] 找不到 {index}", file=sys.stderr)
        return 1
    html = index.read_text(encoding="utf-8")
    out = Path(args.out).resolve() if args.out else site / "_verify"
    out.mkdir(parents=True, exist_ok=True)

    ok, bad = static_check(site, html)
    print("=== 静态检查 ===")
    for line in ok:
        print("  [OK]  " + line)
    for line in bad:
        print("  [!!]  " + line)

    if args.no_browser:
        print("\n（--no-browser：跳过渲染验收）")
        return 1 if bad else 0

    chrome = find_chrome(args.chrome or None)
    if not chrome:
        print("\n[WARN] 未找到 Chrome/Edge，跳过渲染验收（静态检查结果仍有效）")
        return 1 if bad else 0

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, fmt, *a):
            pass

    handler = functools.partial(QuietHandler, directory=str(site))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    base = f"http://127.0.0.1:{port}"

    # 验证页：隐藏 Hero，让 3D 区落在视口顶部（headless 下滚动锚点不可靠）
    (out / "verify.html").write_text(
        html.replace("</head>", VERIFY_INJECT + "</head>", 1), encoding="utf-8")
    (out / "verify-full.html").write_text(
        html.replace("</head>", FULL_INJECT + "</head>", 1), encoding="utf-8")

    print(f"\n=== 渲染验收（{chrome}） ===")
    shots = {}
    try:
        for name, url in [("first-screen.png", f"{base}/index.html"),
                          ("stage.png", f"{base}/_verify/verify.html"),
                          ("fullscreen.png", f"{base}/_verify/verify-full.html")]:
            shot = out / name
            chrome_run(chrome, url, out, "screenshot", shot)
            shots[name] = shot.stat().st_size if shot.is_file() else 0
            print(f"  {name}: {shots[name]:,} B")

        dom = chrome_run(chrome, f"{base}/_verify/verify.html", out, "dump")
        m = re.search(r'data-err="([^"]*)"', dom)
        err = m.group(1) if m else "（未捕获到标记）"
        print(f"  JS 错误: {err}")
        if err not in ("none", ""):
            bad.append("JS 错误: " + err)
    finally:
        httpd.shutdown()

    print(f"\n截图目录: {out}")
    print("用看图工具逐张确认：3D 模型与左右面板可见、主站标题栏/按钮正常、全屏按钮生效。")
    print("提示：融合版的首屏截图应与融合前字节一致，若不一致说明主站样式被污染。")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
