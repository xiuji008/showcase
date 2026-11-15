# 辽宁舰 3D 结构透视台 · 来源与整合说明

## 1. 上游与许可

| 项 | 值 |
|----|-----|
| 上游项目 | [elvarofficial/teardown](https://github.com/elvarofficial/teardown)（MIT） |
| 底层 | [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion)（MIT） |
| 本机路径 | `C:/Users/EDY/.workbuddy/skills/teardown` |
| 依赖 | `three@0.186.1` / `esbuild@0.28.1` / `playwright@1.58.2`（已装） |
| 使用方式 | 只取 `-live` 可交互单页；未使用逐帧 mp4 录制与程序化配乐 |

本 sim 是为辽宁舰**从零自建**的（不是复制内置示例硬改），几何、面板、导览全部重写。

## 2. 交付产物

| 文件 | 说明 |
|------|------|
| `index.html` | 融合后的单文件站点：Shadow DOM 内嵌 3D 控制台，无 iframe，可离线双击打开 |
| `index.iframe.backup.html` | 融合前的 iframe 版备份（改内容后重跑 scaffold 用这个还原） |
| `teardown.html` | 独立入口，可单独打开 / 新窗口打开 |
| `images/teardown-preview.png` | 导览首帧海报 |
| `images/struct-closed.png` / `struct-bay.png` / `struct-section.png` / `struct-orbit.png` | 交互状态静帧 |
| `../liaoning/` | sim 源码目录 |
| `../teardown-out/dist/liaoning.html` | 构建产物（约 751 KB，three.js / 字体 / CSS 全内联） |

## 3. 复现命令

在工作区根目录 `C:/Users/EDY/WorkBuddy/2026-11-14-14-00-10` 下：

```bash
# 1) 站点骨架（改内容改 ../liaoning.json，不要直接编辑 index.html）
python "C:/Users/EDY/.workbuddy/skills/mil-equipment-showcase/scripts/scaffold.py" \
  --config ./liaoning.json --template ./liaoning-template.html --out ./liaoning-site --force

# 2) 构建 3D 控制台（输出目录由运行时 cwd 决定）
node "C:/Users/EDY/.workbuddy/skills/teardown/sims/build.mjs" ./liaoning

# 3) 审片：10 帧导览分镜 + 真实交互检查
node liaoning/verify.mjs
node liaoning/interact.mjs

# 4) 融合成单文件
python "C:/Users/EDY/.workbuddy/skills/mil-equipment-showcase/scripts/fuse.py" \
  --site ./liaoning-site --model ./teardown-out/dist/liaoning.html \
  --title "辽宁舰 3D 结构透视台"

# 5) 验收
python "C:/Users/EDY/.workbuddy/skills/mil-equipment-showcase/scripts/verify.py" \
  --site ./liaoning-site
```

## 4. 源码结构

| 文件 | 职责 |
|------|------|
| `liaoning/kin.js` | **单一状态源**。`DURATION=45`、`SPEC`、`PARTS`(9) + `OVERVIEW`、`SCRIPT`(10 分镜)、`stateAt(t, ctrl)`、`readouts(s)`、`CUTS`、`VIEWS` |
| `liaoning/airframe.js` | 程序化几何：船体放样 / 滑跃曲面 / 主甲板 Shape / 舰岛 / 甲板标线 / 升降机 / 机库 / 阻拦索 / 动力示意 / 歼-15；`update(state)` 摆姿态 |
| `liaoning/stage.js` | 浅色影棚、灯光阴影、淡蓝灰水面（FrontSide）+ 工程网格；`project()` 把三维锚点投到屏幕供引线标注 |
| `liaoning/console.js` | 固定 1600×900 中文 HUD：子系统列表、5 个滑块、读数卡、视角/显示模式按钮、带引线的标注 |
| `liaoning/main.js` | 入口；`window.SIM.render(t)`；45s 自动导览，静置 25s 交还 |
| `liaoning/style.css` | 浅色 HUD 基础样式 |
| `liaoning/verify.mjs` / `interact.mjs` | 开发期审片与交互验证 |

尺度约定：**1 世界单位 ≈ 10 m**（舰体约 30 单位，对应公开舰长 306.4 m）。

## 5. 状态契约

- `stateAt(T, ctrl)` 是唯一状态源：几何姿态、面板读数、相机轨道全部来自它；手动操作只是覆盖 `ctrl` 字段，所以「动作与读数对不上」在结构上不可能发生。
- `render(t)` 是纯函数：无 `Math.random` / `Date` / 跨帧状态，第 0 帧即可作海报。
- 机构插值：段初 28% 进入本分镜状态、中段保持、段末 20% 过渡；相机段初 24% 切入，最后一段滑回开场镜头，45s 循环无硬切。
- 5 个连续量都是 0..1：`explode` 拆解程度、`lift` 升降机下降、`hangar` 机库门开度、`wire` 阻拦索升起、`jet` 歼-15 起降姿态。

## 6. 十个子系统

`01 舰体分段` / `02 滑跃起飞甲板` / `03 舰岛与桅杆` / `04 飞行甲板标线` / `05 舷侧升降机` / `06 机库与舱门` / `07 阻拦装置` / `08 动力与推进` / `09 歼-15 起降姿态` / `10 总体拆解`。

显示模式 3 种：实体 / 透视 / 剖切。剖切只切近侧舰体与飞行甲板外壳，露出机库与动力舱的**原理示意**。视角 6 种：3/4、俯视、侧视、舰艏、舰艉、甲板。

## 7. 审片与验收记录

- `verify.mjs`：10 帧导览分镜，GPU = ANGLE / Intel UHD Graphics 630 (D3D11)，无 pageerror / console.error。
- 修正过的问题：① 滑跃曲面裙边索引行列写反导致首帧崩溃；② 机库 / 动力分镜相机仰角为负落到水面以下，画面空白（改仰角 + 水面改 FrontSide）；③ kit 的通用 `.row{display:flex}` 覆盖了滑块行布局，读数贴在名称后面（显式覆盖为 block）。
- `interact.mjs` 5 项全 PASS：点击子系统同步、升降机默认 100%、滑块归零读数同步、剖切按钮高亮、页面零运行时错误。
- `verify.py`：6 板块、26 张图片零缺失、JS 错误 `none`（见验收输出）。

## 8. 整合链路

`fuse.py` 把控制台 CSS / DOM / 模块脚本经 `<template>` + Shadow DOM 注入主站，并做 6 处适配：CSS `:root→:host`、`document.getElementById('app')→shadow`、`head/body.appendChild→shadow`、`innerWidth/innerHeight→容器尺寸`、resize 补 `ResizeObserver`、全局 keydown 加作用域守卫。融合后主站亮色主题与滚动不受影响，首屏截图与融合前一致。

**改 3D 内容必须**：改 `liaoning/*.js` → 重新 `build.mjs` → 重新 `fuse.py`（先还原 `index.iframe.backup.html`）。不要直接编辑 `index.html` 里融合后的内联模块，那是构建产物。

## 9. 口径与免责

- 外形尺寸、年份、任务节点整理自央视、国防部、新华社、中国军网、中船集团等官方公开发布与权威媒体报道；官方未公布的项目一律写「公开资料未披露」或标注「示意」。
- **内部舱室、机库划分、动力舱、雷达阵面、推进轴全部是科普原理示意**，不对应真实舰艇的任何内部构造或工程参数，不含未公开信息。
- 舰载机、甲板标线、舰岛细节均为外形示意。辽宁舰**无公开实战记录**，页面 05 区只写演训与任务表现。
- 3D 模型为科普示意，页面摄影图为 AI 生成示意图（非真实官方影像），仅供爱好者交流参考。
