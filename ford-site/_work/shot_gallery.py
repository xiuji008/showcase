import functools, http.server, subprocess, threading
from pathlib import Path
site = Path("D:/xj/codeup/showcase/ford-site")
out = site / "_verify"
html = (site / "index.html").read_text(encoding="utf-8")
inject = """<base href="/"><style>
html{scroll-behavior:auto!important}
.hero,#stage-sec{display:none!important}
section{padding-top:18px!important;padding-bottom:18px!important}
#gallery-sec{padding-top:70px!important}
</style>"""
(out / "gallery.html").write_text(html.replace("</head>", inject + "</head>", 1), encoding="utf-8")
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(site))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
chrome = r"C:/Program Files/Google/Chrome/Application/chrome.exe"
subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
                "--window-size=1440,1000", "--virtual-time-budget=4000",
                f"--screenshot={out/'gallery.png'}", f"--user-data-dir={out/'_profile'}",
                f"http://127.0.0.1:{port}/_verify/gallery.html"], capture_output=True)
srv.shutdown()
print(out / "gallery.png")
