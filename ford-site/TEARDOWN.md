# 福特级 · 3D 结构透视台 — 来源与整合说明

## 1. 是什么

`index.html` 的 01 区内嵌了一个可离线打开的 3D 结构透视控制台：亮色中文 HUD、11 个公开子系统、
「拆解程度」滑块、6 个视角、实体 / 透视 / 剖面三种显示模式与 45 秒自动导览。
模型为**代码几何的科普示意**，按福特级公开外形口径（全长 1,092 ft / 约 333 m、飞行甲板宽 256 ft / 78 m）
与通用机构搭建，不代表工程图纸，也不含任何未公开内部构造。独立入口 `teardown.html` 与融合版共用同一份构建产物。

## 2. 上游

- 构建工具：[elvarofficial/teardown](https://github.com/elvarofficial/teardown)（MIT），本机 `C:/Users/13740/.workbuddy/skills/teardown`。
- 站点模板：`mil-equipment-showcase` skill 的 `scaffold.py` / `fuse.py` / `verify.py`。
- 自建 sim 参考同系列 `type055-site/type055-sim/` 的水面舰架构（单一状态源 + 影棚 + 1600×900 HUD）；
  `stage.js` / `main.js` / `style.css` 骨架复用，`kin.js` / `airframe.js` / `console.js` 按航母重建。
- 几何与文案口径：美国海军 / NAVSEA Ford Class Fact File、CRS RS20643 与公开外形尺寸，见 `ford.json` 与 `README.md`。
- three.js 由 teardown kit 打包进产物，字体（Inter / JetBrains Mono）内联，无外部网络依赖。

## 3. sim 源码

目录 `ford-sim/`：

| 文件 | 职责 |
|------|------|
| `kin.js` | **单一状态源** `stateAt(t)`：45s 导览分镜 SEGS、VIEWS / VIEW_KEYS / MODE_KEYS、11 项 PARTS、PART_NOTES、READOUTS、标题。state 字段为 `az/el/d/tgt/ex/part/mode` |
| `airframe.js` | 按 PARTS 分组的代码几何：外飘舰体、直通飞行甲板与标线、4 条 EMALS 弹射轨道、AAG 阻拦区、后移式舰岛与 DBR 阵面、3 部舷侧升降机、机库甲板、11 处 AWE 井道、A1B 动力与舰载机外形示意；`update(s,t)` 摆姿态、`setDisplay` 切显示 |
| `stage.js` | 1600×900 影棚：浅色背景、半球光 + 主光阴影、海面、透视相机与 `project()` 投影（与同系列水面舰站点共用，未改动） |
| `console.js` | 固定 1600×900 中文 HUD：子系统列表、公开读数卡、当前部件说明、拆解滑块、模式/视角按钮、三条引线标注（EMALS / 舰岛 / 升降机） |
| `main.js` | 入口：自动导览 / 手动接管、滑块与视角绑定、`window.SIM.render(t)` 纯函数录制契约 |
| `style.css` | 浅色 HUD 样式（融合时 `:root → :host`，锁在 Shadow DOM 内）；读数行加 `white-space:nowrap` 防换行 |
| `verify.mjs` | Playwright 审片：10 张导览分镜 + 5 张交互状态 + GPU 与 JS 错误报告 |

本台的 11 个子系统覆盖该级航母最值得「拆开看」的公开部分：舰体分段、直通甲板、EMALS 弹射轨道、
AAG 阻拦区、后移式舰岛、飞机升降机、机库甲板、先进武器升降机、A1B 动力示意与舰载机联队。

## 4. 复现命令

在本目录执行：

```bash
cd D:/xj/codeup/showcase/ford-site
TEARDOWN_OUT="D:/xj/codeup/showcase/ford-site/teardown-out" \
  node "C:/Users/13740/.workbuddy/skills/teardown/sims/build.mjs" ./ford-sim
# → teardown-out/dist/ford-sim.html（约 732 KB，自包含，file:// 可开）

node ford-sim/verify.mjs "D:/xj/codeup/showcase/ford-site/teardown-out/dist/ford-sim.html"
# → teardown-out/check/00..09.png（导览分镜）+ i0..i4.png（交互）+ GPU / JS 错误报告
```

`build.mjs` 的 `DIST` 基于运行时 cwd，用 `TEARDOWN_OUT` 环境变量可直接指定输出目录。
审片结果：GPU `ANGLE (Intel Iris Xe Graphics, D3D11)`，JS 错误 `none`。

## 5. 产物与整合链路

1. `build.mjs` 把 sim 源码 + three.js + 字体打包为 `teardown-out/dist/ford-sim.html`。
2. `verify.mjs` 用 `?capture` 模式逐帧调用 `window.SIM.render(t)` 输出 10 张导览分镜；再开无 capture 页面点击子系统 / 模式 / 视角 / 拖滑块，输出 5 张交互帧。
3. 从 `check/` 挑 5 张按 `stage.cuts` 命名复制到 `images/`（清单见 `images/README.md`）：`00.png`→`teardown-preview.png`、`01.png`→`struct-closed.png`、`i1-part.png`→`struct-bay.png`、`07.png`→`struct-section.png`、`02.png`→`struct-orbit.png`。
4. `fuse.py` 把产物经 `<template>` + **Shadow DOM** 注入 `index.html`，并生成独立入口 `teardown.html`，备份 iframe 版为 `index.iframe.backup.html`。
5. `verify.py` 做静态检查 + Chrome 三截图 + JS 错误捕获，结果：6 板块、44 张图片引用缺失 0、单文件融合版、JS 错误 none。

融合适配次数（全部非零，关键项为 0 即报错）：CSS `:root→:host` 3、`app` 查询 1、
`head.appendChild` 1、`body.appendChild` 1、`innerWidth` 3、`innerHeight` 2、`resize` 1、`keydown` 1。

## 6. 二次开发

改内容 → 改 `ford.json` 后重跑 `scaffold.py --force`，再重跑 `fuse.py --force`；
改 3D → 改 `ford-sim/*.js` → 重新 `build.mjs` → 重新 `fuse.py`（**不要直接编辑融合后的 `index.html`**，会被覆盖）。
新增子系统要同步 `kin.js` 的 `PARTS` / `PART_NOTES`、`airframe.js` 的 `part(key)` 分组与 `console.js` 的引线锚点。
换模型只需替换 `teardown-out/dist/ford-sim.html` 后重跑 `fuse.py`。

## 7. 契约

- `stateAt(t)` 是相机、几何姿态、面板读数的唯一状态源；导览与手动操作走同一份 state。
- `window.SIM.render(t)` 必须是纯函数：capture 模式下不启动 RAF 实时循环，同一 t 渲染结果稳定。
- `airframe.update(s, t)` 只读 state；`setDisplay(mode, part)` 只改材质透明度与剖切面。
- 审片前先确认 `window.SIM.ready`，用 GPU 参数与 JS 错误报告兜底。

## 8. 交互说明

- 左栏 11 个子系统可单独聚焦（其他部件半透明）；右栏给出公开读数与当前部件说明。
- 底栏「拆解程度」滑块：各部件沿各自 `off` 方向分离，甲板、舰岛、机库与升降机分层展开。
- 实体 / 透视 / 剖面三模式；6 视角（全景 / 俯视 / 舰艏 / 甲板 / 舰岛 / 侧视）；1-6 快捷键、拖动旋转、滚轮缩放。
- 自动导览 45s 循环，任意输入接管，静默 25s 归还；空格暂停；「⛶ 全屏控制台」与 ESC 退出。

## 9. 资料口径与合规

3D 只呈现公开外形与通用机构的**布置示意**：直通甲板与斜角甲板标线、弹射/阻拦区位置、
舰岛与雷达阵面、舷侧升降机与机库甲板的大致层级，不画未公开舱室、内部构造与系统原理，不给出精确舱内尺寸。
展示尺度按公开口径 333 m / 78 m 的比例简化以便检视，不以示意几何反推工程参数。
公开读数（约 10 万长吨、333 / 78 m、2 × A1B · 30+ 节、4 EMALS · AAG、75+ 架、2017.07）与部件说明均整理自公开资料，
不同来源存在口径差异的数值在站点参数卡中标注。

## 10. 许可与免责

teardown kit 为 MIT 许可；本 sim 源码与几何为本次自建的科普示意。
摄影类图片为公开来源的真实照片（Wikimedia Commons 收录的美国海军官方影像，版权归原作者与原发布机构所有），非 AI 生成；
3D 结构透视模型与 5 张结构静帧为公开外形与通用机构的科普示意，不代表工程图纸；参数与批次信息整理自公开资料，
仅供爱好者交流参考，不代表任何官方立场。
