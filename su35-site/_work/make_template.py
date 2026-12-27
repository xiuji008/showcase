"""Derive the Su-35 real-photo showcase template from the F-35 photo template."""
from pathlib import Path

SRC = Path("D:/xj/codeup/showcase/f35-site/_work/site-template.html")
OUT = Path("D:/xj/codeup/showcase/su35-site/_work/site-template.html")

html = SRC.read_text(encoding="utf-8")

repl = [
    ('↗ 查看全部 20 张', '↗ 查看全部 30 张'),
    ('alt="F-35 闪电 II 实拍精选主图"', 'alt="苏-35S 侧卫-E 实拍精选主图"'),
    ('data-cap="F-35 闪电 II · 实拍精选"', 'data-cap="苏-35S 侧卫-E · 实拍精选"'),
    ('完整 20 张真实照片', '完整 30 张真实照片'),
    ('均为各国军方与公开图库发布的实拍照片', '均为公开图库收录的各国军方 / 航展摄影实拍照片'),
    ('05 / COMBAT RECORD</span><h2>实战与任务表现',
     '05 / SERVICE &amp; EXPORT</span><h2>公开服役与外销记录'),
    ('<a href="#combat-sec">实战表现</a>', '<a href="#combat-sec">服役与外销</a>'),
    # hero readability over a bright cloud background: darken the left text area
    ('background: linear-gradient(180deg, rgba(20,28,38,.30) 0%, rgba(20,28,38,.10) 42%, rgba(244,246,249,1) 100%);',
     'background: linear-gradient(90deg, rgba(12,20,30,.46) 0%, rgba(12,20,30,.18) 46%, rgba(12,20,30,0) 78%),\n'
     '                  linear-gradient(180deg, rgba(20,28,38,.30) 0%, rgba(20,28,38,.10) 42%, rgba(244,246,249,1) 100%);'),
    ('color: #ffffff; text-shadow: 0 2px 18px rgba(10,20,30,.55);',
     'color: #ffffff; text-shadow: 0 2px 22px rgba(10,20,30,.9), 0 0 50px rgba(10,20,30,.55);'),
    ('color: #e3ebf3; letter-spacing: 8px; margin-top: 14px;',
     'color: #eef4fa; letter-spacing: 8px; margin-top: 14px; text-shadow: 0 2px 10px rgba(10,20,30,.85);'),
    ('font-size: 15px; color: #33404f; }',
     'font-size: 15px; color: #e9f0f7; text-shadow: 0 1px 8px rgba(10,20,30,.85); }'),
]
for a, b in repl:
    assert a in html, a
    html = html.replace(a, b, 1)

OUT.write_text(html, encoding="utf-8")
print("wrote", OUT, len(html), "chars")
