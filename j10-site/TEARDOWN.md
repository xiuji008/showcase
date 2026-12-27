# 歼-10 3D 结构透视台 · 来源与复现说明

## 1. 是什么

本页的 3D 控制台是一个**从零自建的科普示意模型**，不是任何真实型号的工程图纸或仿真数据。它以公开外形为参考，用 three.js 绘制单发、近距耦合鸭翼 + 大后掠三角翼、单垂尾加腹鳍的歼-10 轮廓，演示 10 个子系统的相对位置与可拆解关系。所有几何、标注、读数均为科普示意。

2026-12-27 按系列最新规格（F-22 展示台的 sim 结构）重建了几何与控制台：细长机身 + 雷达罩 + 背脊、气泡座舱罩、可偏转鸭翼、切角三角主翼、单垂尾与腹鳍、腹部进气道（DSI 鼓包示意）、单台 AL-31FN 与收敛-扩张喷管、前三点起落架、翼下外挂。公开读数取自 `equipment.json` 同口径的参数。

## 2. 上游与环境

| 项 | 值 |
|----|-----|
| 渲染库 | three.js 0.186.1（`~/.workbuddy/skills/teardown/node_modules`，esbuild 打包内联） |
| 构建 | esbuild → 单文件 `teardown-out/dist/j10-sim.html`（约 740 KB） |
| 字体 / 基础样式 | JetBrains Mono、Inter（@fontsource）与 teardown kit 的 `style.css`，全部内联 |
| 状态契约 | `stateAt(t)` 单一状态源；`window.SIM.render(t)` 纯函数 |
| 画布 | 固定 1600×900 设计稿，按容器等比缩放 |

## 3. sim 源码（`j10-sim/`）

| 文件 | 职责 |
|------|------|
| `kin.js` | 单一状态源：导览分镜 `SEGS`、`stateAt(t)`、视角 `VIEWS`、子系统 `PARTS`、部件说明 `PART_NOTES`、公开读数 `READOUTS` |
| `airframe.js` | 几何构建（按 `PARTS` 分组），`update(state)` 摆姿态，`setDisplay` 切换实体 / 透视 / 剖面 |
| `stage.js` | 影棚、灯光、阴影、相机与三维锚点投影 |
| `console.js` | 固定 1600×900 中文 HUD：子系统列表、读数卡、双滑块、模式 / 视角按钮、引线标注 |
| `main.js` | 入口：`window.SIM.render(t)` 录制契约、45 秒自动导览、静默 25 秒归还导览、交互绑定 |
| `style.css` | 浅色 HUD 样式 |
| `build.py` | 无 node 时的打包脚本：调用 teardown 自带的 esbuild 可执行文件，内联字体与样式，产出单文件 HTML |

## 4. 复现步骤

```bash
cd j10-site
# 构建：有 node 用上游命令，否则用 build.py
node ~/.workbuddy/skills/teardown/sims/build.mjs ./j10-sim
python j10-sim/build.py            # → teardown-out/dist/j10-sim.html

# 审片（有 node + playwright 时）
node <skill>/scripts/verify_sim.mjs teardown-out/dist/j10-sim.html

# 融合进 index.html 单文件（见 §5）；index.html 已是融合版时先还原 iframe 版
python <skill>/scripts/unfuse.py --site .
cp index.iframe.backup.html index.html
python <skill>/scripts/fuse.py --site . \
  --model teardown-out/dist/j10-sim.html --title "歼-10 3D 结构透视台" --force
python <skill>/scripts/verify.py --site .
```

`<skill>` 指仓库内的 `.workbuddy/skills/showcase-site`。改模型一律改 `j10-sim/` 源码后重新 build → 审片 → 重新 fuse，不要直接编辑 `index.html` 里融合后的内联模块。

## 5. 从产物到站点的整合链路

`fuse.py` 把控制台的 CSS / 字体 / DOM / 模块脚本经 `<template>` + Shadow DOM 注入 `index.html`，并生成独立入口 `teardown.html`。本次实测 8 项适配全部非零：CSS `:root→:host` 3 处、app 查询 1、head / body append 各 1、innerWidth 3、innerHeight 2、resize + ResizeObserver 1、keydown 守卫 1。

`index.iframe.backup.html` 是用 `unfuse.py` 从当前融合版还原出来的 iframe 版，页面内容与 `index.html` 一致，可直接用于下一次重新融合。

## 6. 验收结果

- `verify.py` 静态检查：占位符无残留、标签配对正常、6 板块齐全、单文件融合版、图片引用 15 张缺失 0 张。
- Chrome 渲染验收：首屏 / 3D 区 / 全屏三张截图通过，JS 错误 none。
- 导览分镜目视确认：俯视轮廓为鸭式三角翼，进气道位于机腹座舱下方，喷管位于机身末端，拆解与剖面模式正常。

## 7. 交互说明

- 左侧 10 个子系统：点击单独隔离查看，点「总体拆解」恢复整机
- 底部滑块：拆解程度 / 鸭翼偏转
- 视角：全景 / 俯视 / 侧视 / 正面 / 尾喷 / 机腹（快捷键 1-6）
- 显示模式：实体 / 透视 / 剖面
- 底部：暂停 / 继续导览，45 秒自动导览循环，任何操作接管，静默 25 秒归还
- 主站入口：全屏控制台（ESC 退出）、新窗口打开 `teardown.html`

## 8. 二次开发：换装备时改什么

改 `kin.js` 的 `PARTS` / `SEGS` / `READOUTS` 与 `airframe.js` 的几何即可；`stage.js`、`main.js`、`style.css` 与装备无关。四条契约：`stateAt(t)` 单一状态源、`render(t)` 纯函数、对照公开照片定比例、浅色影棚 + 单一强调色。

## 9. 许可与免责

three.js（MIT）、esbuild（MIT）。3D 为公开资料科普示意（公开外形与通用机构，非工程图纸），参数与型号整理自公开资料，仅供军事爱好者交流参考，不代表真实装备的工程细节。
