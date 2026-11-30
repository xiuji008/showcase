# 歼-35 3D 结构透视台 · 来源与复现

## 1. 上游与本机环境

本工作台原本按 `mil-equipment-showcase` 技能的五阶段流程制作（该技能抽象自已完成的歼-20 威龙展示台）。本次环境未安装上游 `teardown` skill，因此按同一契约自建了等价的 three.js 模拟器，构建产物与 `scripts/fuse.py` 完全兼容。

| 项 | 值 |
|----|----|
| 展示台技能 | `C:/Users/Administrator/.workbuddy/skills/mil-equipment-showcase` |
| sim 源码 | `C:/Users/Administrator/WorkBuddy/2026-11-21-22-30-08/j35-sim/` |
| 依赖 | three@0.186.1、esbuild@0.28.1（npm 本地安装） |
| 构建脚本 | `j35-sim/build.mjs` |
| Node | v22.22.2 |

## 2. 复现命令

```bash
cd C:/Users/Administrator/WorkBuddy/2026-11-21-22-30-08/j35-sim
node build.mjs
# → teardown-out/dist/j35.html（约 1.2 MB，自包含，file:// 可开）

python C:/Users/Administrator/.workbuddy/skills/mil-equipment-showcase/scripts/fuse.py \
  --site C:/Users/Administrator/WorkBuddy/2026-11-21-22-30-08/j35-site \
  --model C:/Users/Administrator/WorkBuddy/2026-11-21-22-30-08/j35-sim/teardown-out/dist/j35.html \
  --title "歼-35 3D 结构透视台" --force

python C:/Users/Administrator/.workbuddy/skills/mil-equipment-showcase/scripts/verify.py \
  --site C:/Users/Administrator/WorkBuddy/2026-11-21-22-30-08/j35-site
```

静帧复现（Edge 无头，`?capture=1&t=<秒>`）：

```bash
msedge.exe --headless=new --no-sandbox --use-angle=swiftshader \
  --enable-unsafe-swiftshader --window-size=1600,900 \
  --virtual-time-budget=9000 --screenshot=<输出.png> \
  "file:///.../teardown-out/dist/j35.html?capture=1&t=15.2"
```

## 3. 源码结构

| 文件 | 职责 |
|------|------|
| `kin.js` | 单一状态源：`stateAt(t)`、10 个子系统、导览分镜、镜头预设、读数 |
| `airframe.js` | 公开外形的科普几何：机身 / 主翼折叠 / 双垂尾 / DSI 进气道 / 座舱 / 弹舱 / 起落架与尾钩 / 双发尾喷 |
| `stage.js` | 浅色影棚、灯光、阴影、投影标注锚点、剖面裁切、容器自适应 |
| `console.js` | 1600×900 中文 HUD：子系统列表、滑块、读数、视角 / 模式按钮、引线标注 |
| `main.js` | 入口：`window.SIM.render(t)` 契约、自动导览、交互覆盖、键盘快捷键、录制模式 |
| `style.css` | 亮色 HUD 样式，`:root` 变量在融合时被改写为 `:host` |

## 4. 产物清单

- `teardown-out/dist/j35.html` — 自包含 3D 控制台
- 站点 `teardown.html` — 独立入口（由 `fuse.py` 写入）
- 站点 `index.html` — 单文件融合版（Shadow DOM，无 iframe）
- 5 张结构静帧：`teardown-preview.png`、`struct-closed.png`、`struct-bay.png`、`struct-section.png`、`struct-orbit.png`
- 8 张图库视角：`3d-side.png`、`3d-fold.png`、`3d-intake.png`、`3d-cockpit.png`、`3d-bay.png`、`3d-gear.png`、`3d-engines.png`、`3d-orbit.png`

## 5. 整合链路

配置 `j35.json` → `scaffold.py` 生成 iframe 版 `index.html` → 构建 sim → 渲染静帧 → `fuse.py` 注入 `<template>` + Shadow DOM → `verify.py` 静态检查与无头浏览器截图。修改内容请改配置后重跑，**不要直接编辑融合后的 `index.html`**（1.3 MB 构建产物，会被覆盖）。

融合适配实测：`app 查询 1`、`head.appendChild 1`、`body.appendChild 1`、`innerWidth 2`、`innerHeight 2`、`resize + ResizeObserver 1`、`keydown 守卫 1`，关键项全部非零。`build.mjs` 里有一次刻意还原：esbuild 会把 `e =>` 改写为 `(e) =>`，需在打包后还原以匹配 `fuse.py` 的正则。

## 6. 二次开发

换装其他机型时：改 `kin.js` 的 `PARTS` / `SCRIPT` / `VIEWS`，改 `airframe.js` 的几何与锚点，改 `console.js` 的中文标注，然后 build → 截图 → fuse → verify。保持 `stateAt(t)` 单一状态源与 `window.SIM.render(t)` 纯函数契约即可。

## 7. 交互说明

拖拽旋转、滚轮缩放、点击左侧子系统、六个构型滑块、三种显示模式、五个视角、空格暂停、H 隐藏界面、R 重置、底部时间轴拖动。静默 25 秒后交还自动导览。

## 8. 资料口径

只按公开外形与通用机构制作：DSI 进气道、翼身融合、双后掠外倾垂尾、全动平尾、舰载折叠翼与拦阻钩等公开可见特征。未公开的内部结构、精确尺寸、性能数据不绘制、不标注。官方资料核对日期 2026-11-30，来源为航空工业官网、新华社、央视新闻 / 央视网。

## 9. 本机重建说明（无 sim 源码时）

sim 源码在原制作环境（第 1 节路径，本机不存在）。由于 `fuse.py` 写独立入口时保存的是**未适配的原始 dist**（适配只发生在注入 `index.html` 的 template 上），本机可直接把 `teardown.html` 当模型输入重跑融合，无需逆向还原：

```bash
python scripts/fuse.py --site <站点目录> --model <站点目录>/teardown.html --force
```

实测 6 项适配（app 查询 1、head/body appendChild 1+1、innerWidth/innerHeight 2+2、resize+ResizeObserver 1、keydown 守卫 1）全部非零。改主站内容则改 `equipment.json` 后先跑 `scaffold.py --force`（配置需复制到临时路径，避免与输出 equipment.json 同名），再跑融合。

## 9. 许可与免责

上游 `mil-equipment-showcase` 技能与 `teardown` 项目为 MIT；three.js 与 esbuild 均为 MIT。本项目模型为爱好者科普示意，不代表真实工程图纸或性能参数；图片为 AI 生成 / 本地渲染示意图，非官方资料照片。仅供爱好者交流参考。
