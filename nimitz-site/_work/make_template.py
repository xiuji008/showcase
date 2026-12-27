"""Derive the photo-focused showcase template from the skill's standard template.

Section 01 becomes a full-width real-photo feature viewer (no 3D iframe);
sections 02-06 stay identical to the standard light-theme layout.
"""
from pathlib import Path

SKILL = Path("C:/Users/13740/.workbuddy/skills/mil-equipment-showcase/assets/site-template.html")
OUT = Path("D:/xj/codeup/showcase/nimitz-site/_work/site-template.html")
N = 30  # gallery photo count

html = SKILL.read_text(encoding="utf-8")

old = "  #stage-frame iframe { width: 100%; height: 100%; border: 0; display: block; }\n"
new = ("  #stage-frame #stage-shot { width: 100%; height: 100%; object-fit: cover; display: block; cursor: zoom-in; }\n"
       "  #stage-frame.full { background: #0b1017; }\n"
       "  #stage-frame.full #stage-shot { object-fit: contain; cursor: zoom-out; }\n")
assert old in html
html = html.replace(old, new, 1)

html = html.replace('<a href="#stage-sec">3D 结构透视</a>',
                    '<a href="#stage-sec">实拍精选</a>', 1)

start = html.index("<!-- 3D 展示 -->")
end = html.index("</section>", start) + len("</section>")
section01 = f'''<!-- 实拍精选 -->
<section id="stage-sec">
  <div class="sec-head"><span class="no">01 / PHOTO FEATURE</span><h2>实拍精选台</h2></div>
  {{{{STAGE_DESC}}}}
  <div class="stage-bar">
    <button id="btn-full">⛶ 全屏查看大图</button>
    <a href="#gallery-sec">↗ 查看全部 {N} 张</a>
    <span class="hint">点击图片查看大图 · 下方 5 张精选缩略图可放大 · 全部为真实实拍照片</span>
  </div>
  <div id="stage-frame">
    <img id="stage-shot" src="images/stage.jpg" alt="尼米兹级核动力航空母舰实拍精选主图" data-cap="尼米兹级 · 实拍精选">
  </div>
  <button id="btn-close" class="btn-close">✕ 退出全屏（ESC）</button>

  <div class="cut-strip">
{{{{CUT_ITEMS}}}}
  </div>
  <p class="cut-note">↑ 5 张精选实拍预览，点击可放大。完整 {N} 张真实照片见下方「多角度图集」，均为美国海军官方影像与公开图库收录的实拍照片，非 AI 生成。</p>
</section>'''
html = html[:start] + section01 + html[end:]

# hero text legibility over a busy blue-sea photo: light text + dark shadow
old = "  /* ============ 图库 ============ */"
new = ("  /* ---- hero text contrast (photo-focused variant) ---- */\n"
       "  .hero h1 .en { color: #f2f6fb; text-shadow: 0 2px 10px rgba(8,16,26,.9); }\n"
       "  .hero .sub { color: #eef3f8; text-shadow: 0 1px 9px rgba(8,16,26,.95); }\n"
       "  .hero .tag { text-shadow: 0 1px 8px rgba(8,16,26,.9); }\n\n" + old)
assert old in html
html = html.replace(old, new, 1)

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
