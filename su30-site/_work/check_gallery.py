"""Visual + DOM check that all 20 gallery photos actually render."""
import functools
import http.server
import re
import socketserver
import subprocess
import threading
from pathlib import Path

BASE = Path("D:/xj/codeup/showcase/su30-site")
OUT = BASE / "_verify"
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
html = (BASE / "index.html").read_text(encoding="utf-8")
inject = """<base href="/">
<style>
html{scroll-behavior:auto!important}
.hero,#stage-sec{display:none!important}
#gallery-sec{padding-top:22px!important}
</style>
<script>
addEventListener('load',function(){setTimeout(function(){
  var imgs=[].slice.call(document.querySelectorAll('.g-item img'));
  var d=document.createElement('div'); d.id='imgstat';
  d.textContent='TOTAL='+imgs.length+' OK='+imgs.filter(function(i){return i.naturalWidth>0}).length+
    ' BAD='+imgs.filter(function(i){return !(i.naturalWidth>0)}).map(function(i){return i.getAttribute('src')}).join(',');
  document.body.appendChild(d);
},1800)});
</script>
"""
(OUT / "gallery-check.html").write_text(html.replace("</head>", inject + "</head>", 1), encoding="utf-8")

Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(BASE))
with socketserver.TCPServer(("127.0.0.1", 0), Handler) as httpd:
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    base = f"http://127.0.0.1:{port}"
    cmd = [CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
           "--disable-dev-shm-usage", "--window-size=1600,2400",
           "--virtual-time-budget=6000", "--dump-dom",
           f"{base}/_verify/gallery-check.html"]
    dom = subprocess.check_output(cmd, stderr=subprocess.DEVNULL).decode("utf-8", "ignore")
    m = re.search(r'id="imgstat">([^<]*)', dom)
    print("IMAGE STAT:", m.group(1) if m else "not found")
    shot = OUT / "gallery.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                    "--disable-dev-shm-usage", "--window-size=1600,2400",
                    "--virtual-time-budget=6000", f"--screenshot={shot}",
                    f"{base}/_verify/gallery-check.html"],
                   stderr=subprocess.DEVNULL, check=True)
    print("shot:", shot, shot.stat().st_size, "B")
    httpd.shutdown()
