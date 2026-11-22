#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成歼-15展示台的图片占位示意图（SVG，零依赖）。
每张图为 16:9 矢量示意图，含歼-15 三翼面剪影 + 视角标签 + 说明文字。
用户可用真实照片按同名 .png 替换（需同步改 index.html 引用扩展名）。
"""
import io, os, math

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "images")
os.makedirs(OUT, exist_ok=True)

PALETTE = {
    "sky1": "#dbe6f0", "sky2": "#f4f7fa", "sea": "#8fa9bf",
    "body": "#7c8a99", "bodyL": "#aebac6", "dark": "#40505f",
    "red": "#c8102e", "gold": "#9a7722", "ink": "#1b2531", "muted": "#5f7186",
}

# 歼-15 简化俯视剪影路径（机头朝右），单位相对 1000x560 画布
PLAN = """M 120,280 L 300,272 L 360,238 L 470,232 L 560,196 L 640,196
         L 616,232 L 720,240 L 812,264 L 872,262 L 872,270 L 812,276
         L 720,282 L 616,300 L 640,336 L 560,336 L 470,300 L 360,300
         L 300,288 Z"""
TAIL = """M 700,250 L 742,214 L 760,214 L 742,252 Z M 700,310 L 742,346 L 760,346 L 742,308 Z"""

def jet_silhouette(cx, cy, scale=1.0, rot=0, opacity=1.0, color=None):
    col = color or PALETTE["body"]
    return f'''<g transform="translate({cx},{cy}) rotate({rot}) scale({scale})" opacity="{opacity}">
      <g transform="translate(-500,-280)">
        <path d="{PLAN}" fill="{col}" stroke="{PALETTE['dark']}" stroke-width="3"/>
        <path d="{TAIL}" fill="{PALETTE['bodyL']}" stroke="{PALETTE['dark']}" stroke-width="2"/>
        <path d="M 700,254 L 712,254 M 700,306 L 712,306" stroke="{PALETTE['red']}" stroke-width="6"/>
        <ellipse cx="330" cy="280" rx="34" ry="14" fill="{PALETTE['dark']}" opacity="0.7"/>
      </g>
    </g>'''

def grid_pattern():
    return '<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1"/></pattern>'

def make_svg(file, cap, sub, mode="photo"):
    W, H = 1200, 675
    if mode == "struct":
        bg = f'<rect width="{W}" height="{H}" fill="{PALETTE["sky2"]}"/>'
        bg += f'<rect width="{W}" height="{H}" fill="url(#grid)"/>'
        jet = jet_silhouette(W//2, H//2 - 10, scale=0.86, rot=-12, color=PALETTE["bodyL"])
        # 标注引线
        jet += f'''<g stroke="{PALETTE['red']}" stroke-width="1.5" fill="none">
          <path d="M 760,300 L 900,250"/><path d="M 420,360 L 300,430"/></g>
          <circle cx="760" cy="300" r="5" fill="{PALETTE['red']}"/>
          <circle cx="420" cy="360" r="5" fill="{PALETTE['red']}"/>'''
    else:
        bg = f'''<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="{PALETTE['sky1']}"/><stop offset="1" stop-color="{PALETTE['sky2']}"/>
          </linearGradient></defs>
          <rect width="{W}" height="{H}" fill="url(#sky)"/>'''
        # 海面/地平线
        bg += f'<rect y="430" width="{W}" height="{H-430}" fill="{PALETTE["sea"]}" opacity="0.55"/>'
        bg += f'<path d="M0 430 H{W}" stroke="{PALETTE["muted"]}" stroke-width="1.5" opacity="0.5"/>'
        jet = jet_silhouette(W//2 + 40, H//2 - 40, scale=0.95, rot=-8, color=PALETTE["body"])
    # 角标
    corner = f'''<g font-family="Microsoft YaHei,PingFang SC,sans-serif">
      <rect x="24" y="24" width="152" height="30" fill="{PALETTE['red']}"/>
      <text x="36" y="45" font-size="16" fill="#fff" letter-spacing="2">歼-15 · 飞鲨</text>
      <text x="{W-24}" y="48" font-size="15" fill="{PALETTE['muted']}" text-anchor="end" letter-spacing="3">{sub}</text>
      <text x="30" y="{H-30}" font-size="20" fill="{PALETTE['ink']}" font-weight="bold" letter-spacing="2">{cap}</text>
      <text x="{W-24}" y="{H-30}" font-size="12" fill="{PALETTE['muted']}" text-anchor="end">AI 生成示意图 · 仅供爱好者交流</text>
    </g>'''
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
      <defs>{grid_pattern()}</defs>{bg}{jet}{corner}</svg>'''
    with io.open(os.path.join(OUT, file), "w", encoding="utf-8") as f:
        f.write(svg)
    return file

# 图库 18 张 + Hero（formation 复用）
ITEMS = [
    ("formation.png", "双机编队", "FORMATION · 舰载飞鲨编队", "photo"),
    ("side.png", "侧面轮廓", "SIDE PROFILE · 停机坪", "photo"),
    ("front.png", "正面视角", "FRONT VIEW · 双发进气道", "photo"),
    ("top.png", "顶部俯视", "TOP VIEW · 三翼面布局", "photo"),
    ("flight.png", "高空巡航", "IN FLIGHT · 金色时刻", "photo"),
    ("ski-jump.png", "滑跃起飞", "SKI-JUMP · 辽宁舰甲板", "photo"),
    ("arrest.png", "拦阻着舰", "ARRESTED LANDING · 尾钩", "photo"),
    ("fold-wing.png", "机翼折叠", "FOLDED WING · 舰上停放", "photo"),
    ("cockpit.png", "座舱细节", "COCKPIT · 航电座舱", "photo"),
    ("weapons.png", "武器挂载", "STORE POINTS · 12 个外挂点", "photo"),
    ("buddy-refuel.png", "伙伴加油", "BUDDY REFUELING · 加油吊舱", "photo"),
    ("deck.png", "甲板调度", "FLIGHT DECK · 甲板作业", "photo"),
    ("tailhook.png", "着舰装置", "TAILHOOK · 尾钩特写", "photo"),
    ("airshow.png", "航展通场", "AIRSHOW · 珠海航展", "photo"),
    ("j15t.png", "歼-15T", "CATAPULT VARIANT · 弹射型", "photo"),
    ("j15d.png", "歼-15D", "ELECTRONIC WARFARE · 电子战型", "photo"),
    ("night.png", "夜航作业", "NIGHT OPS · 远海训练", "photo"),
    ("engine.png", "动力尾喷", "ENGINE · 大推力尾喷", "photo"),
    # 结构示意 5 张
    ("teardown-preview.png", "整机示意", "OVERVIEW · 结构透视总览", "struct"),
    ("struct-closed.png", "闭合构型", "CLOSED · 飞行状态", "struct"),
    ("struct-bay.png", "武器挂载", "WEAPONS · 多外挂点", "struct"),
    ("struct-section.png", "动力透视", "ENGINE · 双发尾喷", "struct"),
    ("struct-orbit.png", "环绕检视", "ORBIT · 舰载构型", "struct"),
]

for item in ITEMS:
    make_svg(*item)

print(f"[OK] 生成 {len(ITEMS)} 张 SVG 示意图到 {OUT}")
