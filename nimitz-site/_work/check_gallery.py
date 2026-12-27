"""Headless check: all 30 gallery images load and the 6-column grid has no gaps."""
import http.server, socketserver, subprocess, threading, shutil, re
from pathlib import Path

BASE = Path("D:/xj/codeup/showcase/nimitz-site")
html = (BASE / "index.html").read_text(encoding="utf-8")
inject = """<base href="/"><style>
html{scroll-behavior:auto!important}.hero{display:none!important}#stage-sec{display:none!important}
section{padding-top:20px!important;padding-bottom:20px!important}
</style><script>
addEventListener('load',function(){setTimeout(function(){
var a=[].slice.call(document.querySelectorAll('#gallery-sec .g-item img'));
var bad=a.filter(function(i){return !i.complete||i.naturalWidth===0}).map(function(i){return i.getAttribute('src')});
var cells=[].slice.call(document.querySelectorAll('#gallery-sec .g-item'));
var sizes=cells.map(function(c){return c.classList.contains('wide')?3:2});
var rows=0,acc=0;sizes.forEach(function(s){acc+=s;if(acc===6){rows++;acc=0}});
document.title='TOTAL='+a.length+' BAD='+bad.join(',')+' ROWS='+rows+' LEFTOVER='+acc;
},1200)});
</script>"""
page = html.replace("</head>", inject + "</head>")
(BASE / "gallery-check.html").write_text(page, encoding="utf-8")

PORT = 8765
handler = functools = None
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(BASE), **kw)
    def log_message(self, *a):
        pass
srv = socketserver.TCPServer(("127.0.0.1", PORT), H)
t = threading.Thread(target=srv.serve_forever, daemon=True)
t.start()
chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
url = f"http://127.0.0.1:{PORT}/gallery-check.html"
r = subprocess.run([chrome, "--headless=new", "--no-sandbox", "--use-angle=swiftshader",
                    "--enable-unsafe-swiftshader", "--disable-dev-shm-usage",
                    "--window-size=1600,1200", "--virtual-time-budget=9000",
                    "--dump-dom", url], capture_output=True, text=True, timeout=180)
m = re.search(r"<title>([^<]*)</title>", r.stdout)
print("RESULT:", m.group(1) if m else "no title")
shot = BASE / "_verify" / "gallery.png"
subprocess.run([chrome, "--headless=new", "--no-sandbox", "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader", "--disable-dev-shm-usage",
                "--window-size=1600,2200", "--virtual-time-budget=9000",
                f"--screenshot={shot}", url], capture_output=True, timeout=180)
print("screenshot:", shot, shot.stat().st_size if shot.exists() else "missing")
srv.shutdown()
(BASE / "gallery-check.html").unlink(missing_ok=True)
