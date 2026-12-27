# 苏-30 侧卫 · 3D 结构透视台 — 来源与整合说明

## 1. 是什么

`index.html` 的 01 区内嵌了一个可离线打开的 3D 结构透视控制台：亮色中文 HUD、11 个公开子系统、
「拆解程度」与「鸭翼偏转」双滑块、6 个视角、实体 / 透视 / 剖面三种显示模式与 45 秒自动导览。
模型为**代码几何的科普示意**，按 苏-30 侧卫 公开三视图外形与通用机构搭建，不代表工程图纸，也不含未公开内部构造。
独立入口 `teardown.html` 与融合版共用同一份构建产物。

## 2. 上游

- 构建工具：[elvarofficial/teardown](https://github.com/elvarofficial/teardown)（MIT），本机 `C:/Users/13740/.workbuddy/skills/teardown`。
- 站点模板：`mil-equipment-showcase` skill 的 `scaffold.py` / `fuse.py` / `verify.py`。
- 自建 sim 参考同系列 `f35-site/f35-sim/` 的架构（单一状态源 + 影棚 + 1600×900 HUD）；`stage.js` / `main.js` 骨架复用，第二状态字段统一为 `aux`。
- 几何与文案口径：苏-30 侧卫 公开资料（21.9 / 14.7 / 6.36 m 等），见 `su30.json` 与 `README.md` 的「图片与资料口径」。
- three.js 由 teardown kit 打包进产物，字体（Inter / JetBrains Mono）内联，无外部网络依赖。

## 3. sim 源码

目录 `su30-sim/`：

| 文件 | 职责 |
|------|------|
| `kin.js` | **单一状态源** `stateAt(t)`：45s 导览分镜 SEGS、VIEWS / VIEW_KEYS / MODE_KEYS、11 项 PARTS、PART_NOTES、READOUTS、标题。state 字段为 `az/el/d/tgt/ex/aux/part/mode` |
| `airframe.js` | 按 PARTS 分组的代码几何：升力体翼身融合机身、梯形主翼与翼根大边条、双垂尾与全动平尾、翼下可调进气道、双 AL-31F 与串列双座座舱，以及仅伊尔库特产线（Su-30MKI / SM 等）的三翼面鸭翼；`update(s,t)` 摆姿态、`setDisplay` 切显示 |
| `stage.js` | 1600×900 影棚：浅色背景、半球光 + 主光阴影、圆盘展示台、透视相机与 `project()` 投影（与同系列站点共用，未改动） |
| `console.js` | 固定 1600×900 中文 HUD：子系统列表、公开读数卡、当前部件说明、双滑块、模式/视角按钮、三条引线标注 |
| `main.js` | 入口：自动导览 / 手动接管、双滑块与视角绑定、`window.SIM.render(t)` 纯函数录制契约 |
| `style.css` | 浅色 HUD 样式（融合时 `:root → :host`，锁在 Shadow DOM 内）；右侧读数面板加宽到 248px 以容纳英文读数 |
| `verify.mjs` | Playwright 审片：10 张导览分镜 + 7 张交互状态 + GPU 与 JS 错误报告 |

本台的关键差异是**「鸭翼偏转」作为第二滑块**：「鸭翼偏转」滑块驱动三翼面鸭翼左右同向偏转；该机构仅存在于伊尔库特产线三翼面构型，共青城产线 MKK / MK2 不装。与同系列苏-35 共用侧卫家族几何骨架，但取消鸭翼、改为单座座舱与三维矢量喷口。

## 4. 复现命令

在本目录（或把 `TEARDOWN_OUT` 指向本目录）执行：

```bash
cd D:/xj/codeup/showcase/su30-site
TEARDOWN_OUT="D:/xj/codeup/showcase/su30-site/teardown-out" \
  node "C:/Users/13740/.workbuddy/skills/teardown/sims/build.mjs" ./su30-sim
# → teardown-out/dist/su30-sim.html（约 736 KB，自包含，file:// 可开）

node su30-sim/verify.mjs teardown-out/dist/su30-sim.html
# → teardown-out/check/00..09.png（导览分镜）+ i0..i6.png（交互）+ GPU / JS 错误报告
```

`build.mjs` 的 `DIST` 基于运行时 cwd，用 `TEARDOWN_OUT` 环境变量可直接指定输出目录而不必 `cd`。
审片结果：GPU `ANGLE (Intel Iris Xe Graphics, D3D11)`，JS 错误 `none`。

## 5. 产物与整合链路

1. `build.mjs` 把 sim 源码 + three.js + 字体打包为 `teardown-out/dist/su30-sim.html`。
2. `verify.mjs` 用 `?capture` 模式逐帧调用 `window.SIM.render(t)` 输出 10 张导览分镜；再开无 capture 页面点击子系统 / 模式 / 视角 / 拖双滑块，输出 7 张交互帧。
3. 从 `check/` 挑 5 张按 `stage.cuts` 命名复制到 `images/`（清单见 `images/README.md`）：`00.png`→`teardown-preview.png`、`02.png`→`struct-closed.png`、`i6-bay.png`→`struct-bay.png`、`06.png`→`struct-section.png`、`01.png`→`struct-orbit.png`。
4. `fuse.py` 把产物经 `<template>` + **Shadow DOM** 注入 `index.html`，并生成独立入口 `teardown.html`，备份 iframe 版为 `index.iframe.backup.html`。
5. `verify.py` 做静态检查 + Chrome 三截图 + JS 错误捕获，结果：6 板块、26 张图片引用缺失 0、单文件融合版、JS 错误 none。

融合适配次数（全部非零，关键项为 0 即报错）：CSS `:root→:host` 3、`app` 查询 1、
`head.appendChild` 1、`body.appendChild` 1、`innerWidth` 3、`innerHeight` 2、`resize` 1、`keydown` 1。

## 6. 二次开发

改内容 → 改 `su30.json` 后重跑 `scaffold.py --force`，再重跑 `fuse.py --force`；
改 3D → 改 `su30-sim/*.js` → 重新 `build.mjs` → 重新 `fuse.py`（**不要直接编辑融合后的 `index.html`**，会被覆盖）。
新增子系统要同步 `kin.js` 的 `PARTS` / `PART_NOTES`、`airframe.js` 的 `part(key)` 分组与 `console.js` 的引线锚点。
换模型只需替换 `teardown-out/dist/su30-sim.html` 后重跑 `fuse.py`。

## 7. 契约

- `stateAt(t)` 是相机、几何姿态、面板读数的唯一状态源；导览与手动操作走同一份 state。
- `window.SIM.render(t)` 必须是纯函数：capture 模式下不启动 RAF 实时循环，同一 t 渲染结果稳定。
- `airframe.update(s, t)` 只读 state；`setDisplay(mode, part)` 只改材质透明度与剖切面。
- 审片前先确认 `window.SIM.ready`，用 GPU 参数与 JS 错误报告兜底。

## 8. 交互说明

- 左栏 11 个子系统可单独聚焦（其他部件半透明）；右栏给出公开读数与当前部件说明。
- 底栏双滑块：拆解程度（各部件沿 `off` 方向分离，苏-57 弹舱门随之开启）、鸭翼偏转（「鸭翼偏转」滑块驱动三翼面鸭翼左右同向偏转；该机构仅存在于伊尔库特产线三翼面构型，共青城产线 MKK / MK2 不装）。
- 实体 / 透视 / 剖面三模式；6 视角（全景 / 俯视 / 侧视 / 正面 / 挂载或弹舱 / 尾喷）；1-6 快捷键、拖动旋转、滚轮缩放。
- 自动导览 45s 循环，任意输入接管，静默 25s 归还；空格暂停；「全屏控制台」与 ESC 退出。

## 9. 资料口径与合规

3D 只呈现公开外形与通用机构：升力体翼身融合机身、梯形主翼与翼根大边条、双垂尾与全动平尾、翼下可调进气道、双 AL-31F 与串列双座座舱，以及仅伊尔库特产线（Su-30MKI / SM 等）的三翼面鸭翼 的**布置示意**；
不画未公开内部构造、不给出精确舱内尺寸。展示尺度按公开口径 21.9 / 14.7 / 6.36 m 的比例等比放大便于检视，
不以示意几何反推工程参数。公开读数（21.9 / 14.7 m、6.36 m、Ma 2.0 级、2 × AL-31F、约 34.5 t、1989 / 1996）与部件说明均整理自公开资料，不同来源存在分歧的数值在站点参数卡中标注口径。

## 10. 许可与免责

teardown kit 为 MIT 许可；本 sim 源码与几何为本次自建的科普示意。
摄影类图片为公开来源的真实照片（Wikimedia Commons 等自由授权实拍，版权归原作者与原发布机构所有），非 AI 生成；
3D 结构透视模型与 5 张结构静帧为公开外形与通用机构的科普示意，不代表工程图纸；参数与型号信息整理自公开资料，
仅供爱好者交流参考，不代表任何官方立场。
