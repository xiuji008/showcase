"""Derive the Su-57 photo-feature template from the showcase skill template.

Section 01 becomes a full-width real-photo feature viewer (no 3D console / iframe),
sections 02-06 stay identical to the light-theme skill template.
"""
from pathlib import Path

SKILL = Path("C:/Users/13740/.workbuddy/skills/mil-equipment-showcase/assets/site-template.html")
OUT = Path("D:/xj/codeup/showcase/su57-site/_work/site-template.html")

TOTAL = 34

html = SKILL.read_text(encoding="utf-8")

# 1) CSS: featured photo instead of iframe
old = "  #stage-frame iframe { width: 100%; height: 100%; border: 0; display: block; }\n"
new = ("  #stage-frame #stage-shot { width: 100%; height: 100%; object-fit: cover; display: block; cursor: zoom-in; }\n"
       "  #stage-frame.full { background: #0b1017; }\n"
       "  #stage-frame.full #stage-shot { object-fit: contain; cursor: zoom-out; }\n")
assert old in html
html = html.replace(old, new, 1)

# 2) nav label
html = html.replace('<a href="#stage-sec">3D 结构透视</a>',
                    '<a href="#stage-sec">实拍精选</a>', 1)

# 3) section 01
start = html.index("<!-- 3D 展示 -->")
end = html.index("</section>", start) + len("</section>")
section01 = f'''<!-- 实拍精选 -->
<section id="stage-sec">
  <div class="sec-head"><span class="no">01 / PHOTO FEATURE</span><h2>实拍精选台</h2></div>
  {{{{STAGE_DESC}}}}
  <div class="stage-bar">
    <button id="btn-full">⛶ 全屏查看大图</button>
    <a href="#gallery-sec">↗ 查看全部 {TOTAL} 张</a>
    <span class="hint">点击图片查看大图 · 下方 5 张精选缩略图可放大 · 全部为真实实拍照片</span>
  </div>
  <div id="stage-frame">
    <img id="stage-shot" src="images/stage.jpg" alt="苏-57 跨音速凝结云实拍主图" data-cap="苏-57 · 跨音速凝结云实拍">
  </div>
  <button id="btn-close" class="btn-close">✕ 退出全屏（ESC）</button>

  <div class="cut-strip">
{{{{CUT_ITEMS}}}}
  </div>
  <p class="cut-note">↑ 5 张精选实拍预览，点击可放大。完整 {TOTAL} 张真实照片见下方「多角度图集」，均为公开来源公开发布的实拍照片，非 AI 生成。</p>
</section>'''
html = html[:start] + section01 + html[end:]

# 4) fullscreen button label + featured photo lightbox
html = html.replace("btnFull.textContent = on ? '退出全屏' : '⛶ 全屏控制台';",
                    "btnFull.textContent = on ? '退出全屏' : '⛶ 全屏查看大图';", 1)
old = "lightbox.addEventListener('click', () => lightbox.classList.remove('show'));"
new = ("document.getElementById('stage-shot').addEventListener('click', () => {\n"
       "  lbImg.src = document.getElementById('stage-shot').src;\n"
       "  lbCap.textContent = document.getElementById('stage-shot').dataset.cap;\n"
       "  lightbox.classList.add('show');\n"
       "});\n" + old)
assert old in html
html = html.replace(old, new, 1)

OUT.write_text(html, encoding="utf-8")
print("wrote", OUT, len(html), "chars")
