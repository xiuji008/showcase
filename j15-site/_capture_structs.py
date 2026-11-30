#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 teardown.html 截取 5 个视角的结构静帧（替代 SVG 剪影预览图）。
用 headless Chrome + 注入脚本：停旋转 → 点指定视角按钮 → 等动画收敛 → 截图。
"""
import functools, http.server, threading, subprocess, shutil, re
from pathlib import Path

SITE = Path(r'D:\xj\codeup\showcase\j15-site')
OUT = SITE / 'images'
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'

# (输出文件, data-view, 是否拆解)
SHOTS = [
    ('teardown-preview.png', 'iso', False),
    ('struct-closed.png', 'side', False),
    ('struct-bay.png', 'iso', True),
    ('struct-section.png', 'rear', False),
    ('struct-orbit.png', 'top', False),
]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def main():
    handler = functools.partial(Quiet, directory=str(SITE))
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{httpd.server_address[1]}'
    try:
        for fname, view, explode in SHOTS:
            # 停旋转 + 设视角 + 可选拆解，全部在 load 后延时执行
            js = f"""<script>
addEventListener('load',function(){{setTimeout(function(){{
  var spin=document.getElementById('btn-spin');
  if(spin && spin.classList.contains('on')) spin.click();   // 停自动旋转
  var b=document.querySelector('[data-view="{view}"]');
  if(b) b.click();
  {'var ex=document.getElementById("btn-explode");if(ex)ex.click();' if explode else ''}
  document.querySelectorAll('.lab').forEach(function(x){{x.classList.add('hide')}}); // 隐藏标注更干净
}},400)}});
</script>"""
            vhtml = SITE / '_cap.html'
            vhtml.write_text(
                (SITE / 'teardown.html').read_text(encoding='utf-8').replace('</head>', js + '</head>', 1),
                encoding='utf-8')
            shot = OUT / fname
            cmd = [CHROME, '--headless=new', '--no-sandbox', '--use-angle=swiftshader',
                   '--enable-unsafe-swiftshader', '--disable-dev-shm-usage',
                   '--window-size=1280,720', '--virtual-time-budget=9000',
                   f'--screenshot={shot}', f'{base}/_cap.html']
            subprocess.run(cmd, capture_output=True, text=True, timeout=120)
            print(f'  {fname}: {shot.stat().st_size:,} B' if shot.is_file() else f'  {fname}: FAILED')
        (SITE / '_cap.html').unlink(missing_ok=True)
    finally:
        httpd.shutdown()

if __name__ == '__main__':
    main()
