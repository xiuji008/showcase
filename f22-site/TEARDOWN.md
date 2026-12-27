# F-22 猛禽 · 3D 结构透视台 — 来源与整合说明

## 1. 是什么

本站 01 区是**融合进 `index.html` 单文件的可拆解 3D 科普示意模型**（`<template>` + Shadow DOM，
与同系列 14 个站点形态一致）；`teardown.html` 是可新窗口打开的独立入口，`index.iframe.backup.html` 保留融合前的 iframe 版。
浅色影棚 + 亮色中文 HUD，10 个公开子系统可单独聚焦，「拆解程度」与「二元矢量喷口偏转」双滑块可调，
支持实体 / 透视 / 剖面三种显示模式、6 个手动视角与 45 秒自动导览（任何输入接管，静默 25 秒归还）。

模型只呈现**公开外形与通用机构**：翼身融合扁平机身与棱线边条、菱形主翼、外倾双垂尾与全动平尾、
双 F119 短舱与二元俯仰矢量喷口、加莱特进气道与 S 形管道、单座气泡座舱、内置主 / 侧弹舱、
前三点起落架、APG-77 阵面布置示意。RCS 数值、作战半径、航电内部构造等未公开或口径不一的参数一律不绘制、不标注；
几何按公开口径（18.92 m / 13.56 m / 5.08 m）等比放大 2.5 倍作统一展示尺度，**不是工程图纸**。

## 2. 上游

| 项 | 值 |
|----|----|
| 展示台技能 | `~/.workbuddy/skills/mil-equipment-showcase`（五阶段流程、标准站点模板、scaffold / verify 脚本） |
| 构建 kit | [elvarofficial/teardown](https://github.com/elvarofficial/teardown)（MIT） |
| 本机安装 | `C:/Users/13740/.workbuddy/skills/teardown`（node_modules 已装，含 three / esbuild / playwright） |
| 参照实现 | 同系列 `y20-site/y20-sim`、`tu160-site/tu160-sim`（1096 行结构契约，本站按 F-22 全部重写） |
| three.js / esbuild | kit 依赖版本，经 esbuild 打包内联 |
| Node / 审片 GPU | v22.23.4 / Intel Iris Xe，ANGLE D3D11 硬件加速 |
| 产物大小 | `teardown-out/dist/f22-sim.html` 约 736 KB 自包含；融合后 `index.html` 约 778 KB，独立入口 `teardown.html` 约 741 KB，`file://` 均可直接打开 |

## 3. sim 源码

位于 `f22-sim/`，按 teardown 规范自建（品类 `fighter`）：

| 文件 | 职责 |
|------|------|
| `kin.js` | 单一状态源：`stateAt(t)` 纯函数输出镜头 / 拆解度 / 矢量喷口偏转 / 聚焦部件 / 模式；导出 `DURATION=45`、`SEGS` 9 段导览分镜、`VIEWS` 6 视角、`VIEW_KEYS`、`MODE_KEYS`、`PARTS` 10 子系统、`PART_NOTES`、`READOUTS` 官方公开读数、`TITLE` / `SUBTITLE` |
| `airframe.js` | 程序化几何：按 `PARTS` 分 10 组 Group，用 Lathe / Extrude / Box / Cylinder 构造机身、菱形主翼、外倾双垂尾、双发短舱与二元喷口片、加莱特进气道、座舱、内置弹舱与舱门、起落架、APG-77 阵面；`update(s, t)` 摆姿态，`setDisplay(mode, part)` 切换实体 / 透视 / 剖切材质 |
| `console.js` | 固定 1600×900 中文 HUD：顶栏、子系统列表、公开读数、当前部件说明卡、双滑块、模式 / 视角按钮、3 条引线标注；`update(s, proj)` 从同一份 state 重绘 |
| `main.js` | `runSim` 契约入口：`window.SIM.render(t)` 纯函数供逐帧录制；实时循环、自动导览与接管、画质分档、拖拽 / 缩放 / 键盘、`fit()` 缩放适配 |
| `stage.js` | 影棚：灯光、阴影、圆盘地台、透视相机、`setCam` / `project` / `frame` |
| `style.css` | 浅色 HUD 样式（与同系列共用，仅改标题注释） |
| `verify.mjs` | Playwright 审片：10 张导览分镜 + 7 张交互状态截图 + GPU 打印 + JS 错误捕获 |

10 个子系统：总体拆解 / 机身与隐身外形 / 菱形主翼与边条 / 外倾双垂尾与平尾 / 双发 F119 与二元喷口 /
加莱特进气道 / 座舱与航电 / 内置主·侧弹舱 / 前三点起落架 / APG-77 与传感器。

## 4. 复现步骤

```bash
cd D:/xj/codeup/showcase/f22-site

# 构建：产物写到 cwd 下 teardown-out/dist/f22-sim.html
node "C:/Users/13740/.workbuddy/skills/teardown/sims/build.mjs" ./f22-sim

# 审片：10 张分镜 + 7 张交互截图到 teardown-out/check/
node f22-sim/verify.mjs

# 融合进 index.html 单文件（见 §5），并生成独立入口 teardown.html
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python "$SKILL/scripts/fuse.py" --site . \
  --model teardown-out/dist/f22-sim.html \
  --title "F-22 猛禽 3D 结构透视台" --force
```

`verify.mjs` 使用 `window.__CAPTURE` 进录制模式，按 `TIMES = [0.5, 5.5, 10.5, 15.5, 20.5, 25.5, 30.5, 35.5, 41.5, 44.2]`
调用 `window.SIM.render(t)` 后截图；第二页面测试点击子系统、透视模式、俯视、拆解滑块 80%、
矢量喷口滑块 100%、机腹弹舱视角 + 拆解 35%。本次审片输出：`GPU: ANGLE (Intel, Intel(R) Iris(R) Xe Graphics, D3D11)`、`JS 错误: none`。

## 5. 从产物到站点的整合链路

1. `f22.json` 的 `stage` 段写为 3D 结构透视台（title / desc / 5 条 cuts），用技能自带**标准模板**
   `assets/site-template.html`（含 `<iframe src="teardown.html">`）重跑 `scaffold.py --force`；
   02 区 25 张实拍图库由 `gallery.items` 驱动，不受影响。
2. 5 张审片静帧复制到 `images/`，命名遵循 `site-spec.md`：
   `teardown-preview.png`（00.png）、`struct-closed.png`（01.png）、`struct-bay.png`（i6-bay.png）、
   `struct-section.png`（06.png）、`struct-orbit.png`（i4-explode.png）。
3. `fuse.py` 把 `teardown-out/dist/f22-sim.html` 经 `<template>` + **Shadow DOM** 注入 `index.html`：
   融合前的 iframe 版备份为 `index.iframe.backup.html`，同时生成独立入口 `teardown.html`
   （`lang="zh-CN"`、标题改为「F-22 猛禽 3D 结构透视台」，并追加仅在被嵌入时出现的「← 返回展示台」链接）。
4. `verify.py` 静态检查识别为「3D 形态: 单文件融合版（Shadow DOM）」，浏览器验收截首屏 / 3D 区 / 全屏三张图。

融合原因：控制台 CSS 的 `:root` 会覆盖主站亮色变量、`html,body{overflow:hidden}` 让主站滚不动、
运行时注入的 `.chip` 等全局类会撞上 Hero 数据条、`innerWidth/innerHeight` 假设独占视口、
全局 keydown 监听会抢走主站按键。Shadow DOM 隔离后对压缩过的 module script 做正则适配，本次 8 项全部非零：

| 适配项 | 次数 |
|---|---|
| CSS `:root` → `:host` | 3 |
| `document.getElementById("app")` → shadow root | 1 |
| `document.head.appendChild` / `document.body.appendChild` → shadow | 1 / 1 |
| `innerWidth` / `innerHeight` → 容器宽高 | 3 / 2 |
| `resize` 补 `ResizeObserver` | 1 |
| `keydown` 加作用域守卫（悬停 / 全屏 / 焦点在控制台内） | 1 |

**代价**：每次重新 build 或重跑 `scaffold.py` 后必须重跑 `fuse.py`；不要直接编辑融合后的 `index.html`。
收益是 `file://` 双击即可离线打开，不受浏览器对本地 iframe 的限制，与同系列 14 个站点形态一致。

## 6. 3D 契约与适配要点

- `stateAt(t)` 是唯一状态源；`window.SIM.render(t)` 为纯函数（无 `Math.random` / `Date` / 跨帧状态），供分镜截图在任意时间点调用。
- 双滑块分别为 `ex`（拆解程度，`update()` 中驱动 10 组 Group 的爆炸位移与主弹舱门开启）与
  `nozzle`（二元矢量喷口偏转，驱动上下喷口片反向摆动 ±20°）；二者都在 `stateAt` 的分镜里给出目标值。
- 剖切用 `clipPlane = new THREE.Plane(new THREE.Vector3(0,0,1), -0.8)`，只保留一侧，露出 S 形管道、弹舱与双发的通用布置示意。
- `main.js` 的 `fit()` 以 1600×900 为基准缩放；融合版由 `fuse.py` 把缩放基准改为 `#cutaway-host` 的 `clientWidth/clientHeight`,
  并补 `ResizeObserver` 使全屏切换时重算，这正是 8 项正则适配里最关键的两项。

## 7. 二次开发：改模型 / 换装备

改文案 → `kin.js`（PARTS / PART_NOTES / READOUTS / TITLE / SUBTITLE）与 `console.js`（滑块标签、引线文字与锚点）；
改外形 → `airframe.js`；改导览 → `kin.js` 的 `SEGS` / `VIEWS`；改面板布局 → `style.css`。
然后 `build.mjs → verify.mjs 审片 → fuse.py 重新融合 → 重新导出 5 张静帧 → verify.py 验收`。
改文案则先 `scaffold.py --force` 再 `fuse.py --force`。
**不要直接编辑融合后的 `index.html` 或 `teardown.html`**，它们由构建/融合生成，会被覆盖。

## 8. 本站用了 skill 的哪些部分

只取「可交互 `-live` 页 + `window.SIM.render(t)` 逐帧审片」这一条链路：
`sims/build.mjs` 打包、`sims/kit/*` 运行时与样式、`teardown-out/dist` 与 `check` 产物目录。
未使用 `-film` 逐帧录视频、`capture.mjs` 生成 mp4、`sfx/` 程序化配乐、`wave.mjs` 波形校验。

## 9. 许可与免责

上游 teardown 为 MIT 许可；本站 sim 源码为按该规范自建的科普示意实现。
3D 模型仅呈现公开外形与通用机构，**非工程图纸、非官方资料**；参数与文字整理自公开资料，
口径不一或未公开的项目不作推测。02 区实拍照片版权归原摄影者与原发布机构所有。
全部内容仅供爱好者交流参考，与任何官方机构无关。
