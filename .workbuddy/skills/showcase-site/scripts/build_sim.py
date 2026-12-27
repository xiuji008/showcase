"""esbuild 打包 + 内联字体 / 样式 → 自包含 HTML（等价于 teardown 的 sims/build.mjs）。

本机没有 node 时使用；有 node 时优先用上游命令：
    node ~/.workbuddy/skills/teardown/sims/build.mjs ./j10-sim

用法（在站点目录下）：
    python build_sim.py ./j10-sim                               # → teardown-out/dist/j10-sim.html
    python build_sim.py ./j10-sim --out ./dist/x.html --no-minify
"""
import argparse
import base64
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEPS = Path(os.environ.get("TEARDOWN_HOME", Path.home() / ".workbuddy" / "skills" / "teardown")) / "node_modules"


def b64(p: Path) -> str:
    return base64.b64encode(p.read_bytes()).decode("ascii")


def fonts() -> str:
    jb = DEPS / "@fontsource" / "jetbrains-mono" / "files"
    out = []
    for w in (400, 600, 700):
        f = jb / f"jetbrains-mono-latin-{w}-normal.woff2"
        out.append(f"@font-face{{font-family:'JetBrains Mono';font-weight:{w};font-style:normal;font-display:block;"
                   f"src:url(data:font/woff2;base64,{b64(f)}) format('woff2');}}")
    inter = DEPS / "@fontsource-variable" / "inter" / "files" / "inter-latin-wght-normal.woff2"
    out.append("@font-face{font-family:'Inter';font-weight:100 900;font-style:normal;font-display:block;"
               f"src:url(data:font/woff2;base64,{b64(inter)}) format('woff2');}}")
    return "\n".join(out)


def esbuild_bin() -> Path:
    for p in (DEPS / "@esbuild").glob("*/esbuild.exe"):
        return p
    for p in (DEPS / "@esbuild").glob("*/bin/esbuild"):
        return p
    raise SystemExit(f"[ERR] 在 {DEPS}/@esbuild 下找不到 esbuild 可执行文件")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sim", nargs="?", default=str(HERE), help="sim 目录（含 main.js），默认脚本所在目录")
    ap.add_argument("--out", default="")
    ap.add_argument("--no-minify", action="store_true")
    a = ap.parse_args()

    sim = Path(a.sim).resolve()
    name = sim.name
    out = Path(a.out or sim.parent / "teardown-out" / "dist" / f"{name}.html").resolve()
    three = DEPS / "three" / "build" / "three.module.js"
    kit_css = DEPS.parent / "sims" / "kit" / "style.css"
    if not three.exists():
        raise SystemExit(f"[ERR] 找不到 {three}")
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(".js")

    cmd = [str(esbuild_bin()), str(sim / "main.js"), "--bundle", "--format=esm", "--target=es2022",
           "--legal-comments=none", f"--alias:three={three.as_posix()}", f"--outfile={tmp.as_posix()}"]
    if not a.no_minify:
        cmd.append("--minify")
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr, file=sys.stderr)
        return r.returncode
    js = tmp.read_text(encoding="utf-8").replace("</script", "<\\/script")
    tmp.unlink()

    css = (sim / "style.css").read_text(encoding="utf-8") if (sim / "style.css").exists() else ""
    html = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{name}</title>
<style>
{fonts()}
{kit_css.read_text(encoding='utf-8') if kit_css.exists() else ''}
{css}
</style>
</head>
<body>
<div id="app"></div>
<script type="module">
{js}
</script>
</body>
</html>
"""
    out.write_text(html, encoding="utf-8")
    print(f"{out}  {len(html) / 1024:.0f} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
