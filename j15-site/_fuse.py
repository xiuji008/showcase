#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把自建 teardown.html（IIFE + 内联 three.js）融合进 iframe 版 index.html。
用 Shadow DOM 隔离样式，避免控制台 :root 变量污染主站亮色主题。
每次重跑 scaffold.py --force 后执行本脚本即可重新融合。
"""
import re, shutil
from pathlib import Path

site = Path(__file__).resolve().parent
index = site / 'index.html'
tpl = site / 'teardown.tpl.html'
three = site / 'three.min.js'

html = index.read_text(encoding='utf-8')
t = tpl.read_text(encoding='utf-8')

# 已是融合版则先还原
if 'cutaway-tpl' in html:
    backup = site / 'index.iframe.backup.html'
    if backup.is_file():
        html = backup.read_text(encoding='utf-8')
    else:
        raise SystemExit('[ERR] index.html 已是融合版且无备份')

# 1) CSS 提取 + 隔离
css = t[t.index('<style>') + 7:t.index('</style>')]
css = re.sub(r':root\s*\{', ':host {', css)
css = css.replace('width:100vw;height:100vh', 'width:100%;height:100%')

# 2) app 内部 HTML
app_open = t.index('<div id="app">') + len('<div id="app">')
app_close = t.index('<script>', app_open)
app_html = t[app_open:app_close].strip()

# 3) 主 IIFE 适配
scripts = re.findall(r'<script>(.*?)</script>', t, re.S)
main = [s for s in scripts if 'const $=' in s][0]
main = main.replace('const $=s=>document.querySelector(s);', 'const $=s=>shadowRoot.querySelector(s);')
main = main.replace("const app=$('#app')", "const app=shadowRoot.getElementById('app')")
main = main.replace('document.querySelectorAll(', 'shadowRoot.querySelectorAll(')
main = main.replace("window.addEventListener('keydown',e=>{",
                    "window.addEventListener('keydown',e=>{if(!(host.classList.contains('full')||host.matches(':hover')||host.contains(document.activeElement)))return;")
main = main.replace("window.addEventListener('resize',resize);resize();",
                    "window.addEventListener('resize',resize);new ResizeObserver(resize).observe(host);resize();")
main = main.replace('app.clientWidth', 'host.clientWidth').replace('app.clientHeight', 'host.clientHeight')

# 4) 主页面 DOM/CSS 改造
html = html.replace('  #stage-frame {', '  #cutaway-host {')
html = re.sub(r'  #stage-frame iframe \{[^\n]*\}\n', '', html)
html = html.replace('  #stage-frame.full {', '  #cutaway-host.full {')
html, n = re.subn(r'  <div id="stage-frame">\s*<iframe[^>]*></iframe>\s*</div>',
                  '  <div id="cutaway-host"></div>', html, flags=re.S)
assert n == 1, f'iframe 容器替换 {n} 次'
html = re.sub(r'getElementById\(["\']stage-frame["\']\)', 'getElementById("cutaway-host")', html)

# 5) 注入 template + 融合脚本
tpl_block = '<template id="cutaway-tpl">\n<style>\n' + css + '\n</style>\n<div id="app">' + app_html + '</div>\n</template>\n'
html = html.replace('</head>', tpl_block + '</head>', 1)
three_js = three.read_text(encoding='utf-8')
init = ('<script>\n(function(){\n'
        'const host=document.getElementById("cutaway-host");\n'
        'const shadowRoot=host.attachShadow({mode:"open"});\n'
        'shadowRoot.innerHTML=document.getElementById("cutaway-tpl").innerHTML;\n'
        + three_js + '\n' + main + '\n})();\n</script>')
html = html.replace('</body>', init + '</body>', 1)

# 6) 备份 + 写入
backup = site / 'index.iframe.backup.html'
if not backup.exists():
    shutil.copyfile(index, backup)
index.write_text(html, encoding='utf-8')
print(f'[OK] 融合完成: {index.stat().st_size:,} B')
print(f'     app查询={"shadowRoot.getElementById" in main}  shadow查询={main.count("shadowRoot.querySelector")}  '
      f'ResizeObserver={"ResizeObserver" in main}  keydown守卫={"host.classList.contains" in main}')
