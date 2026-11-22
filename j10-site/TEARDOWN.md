# 歼-10 3D 结构透视台 · 来源与复现说明

## 1. 结论速览

本页的 3D 控制台是一个**从零自建的科普示意模型**，不是任何真实型号的工程图纸或仿真数据。它以公开外形为参考，用 three.js 绘制单发、鸭翼 + 三角翼、单垂尾的歼-10 轮廓，演示 10 个子系统的相对位置与可拆解关系。所有几何、标注、读数均为科普示意。

## 2. 上游与环境

| 项 | 值 |
|----|-----|
| 渲染库 | three.js 0.186.1（npm 本地安装，esbuild 打包内联） |
| 构建 | esbuild 0.28.1 → 单文件 `dist/j10.html` |
| 审片 | playwright-core 1.58.2 + 本机 Microsoft Edge（headless） |
| 状态契约 | `stateAt(t)` 单一状态源；`window.SIM.render(t)` 纯函数 |
| 画布 | 固定 1600×900 设计稿，按容器等比缩放 |

> 本机未安装 skill 文档里提到的 `teardown` 上游 skill，因此按 `teardown-guide.md` 的契约自建了等价的 sim，产物结构与 fuse.py 的适配正则完全对齐。

## 3. 源码结构（`../j10-sim/`）

| 文件 | 职责 |
|------|------|
| `main.js` | 单一状态源 `stateAt(t)`、导览分镜 `SCRIPT`、视角 `VIEWS`、子系统 `PARTS`、three.js 几何、HUD 绘制、`SIM.render(t)`、事件绑定 |
| `style.css` | 浅色 HUD 样式（`:root` 变量、左右面板、滑块、按钮、标注） |
| `build.mjs` | esbuild 打包 three.js + main.js → 自包含 `dist/j10.html` |
| `capture.mjs` | Playwright 逐帧渲染 9 个分镜到 `teardown-out/check/`，并把 5 张静帧复制到站点 `images/` |
| `package.json` | three / esbuild / playwright-core 依赖 |

## 4. 复现命令

```bash
cd j10-sim
npm install
node build.mjs        # → ../teardown-out/dist/j10.html
node capture.mjs      # → ../teardown-out/check/*.png + ../j10-site/images/struct-*.png

# 融合进站点（无 iframe 单文件）
cd ..
python <skill>/scripts/fuse.py --site ./j10-site \
  --model ./teardown-out/dist/j10.html --title "歼-10 3D 结构透视台"
python <skill>/scripts/verify.py --site ./j10-site
```

## 5. 产物清单

| 文件 | 说明 |
|------|------|
| `teardown.html` | 独立入口，可单独打开 |
| `index.html` | 融合版主站（Shadow DOM 内嵌控制台，无 iframe） |
| `index.iframe.backup.html` | 融合前的 iframe 版备份 |
| `images/teardown-preview.png` 等 5 张 | 01 区状态预览静帧 |
| `../teardown-out/check/*.png` | 9 个导览分镜 + 交互态审片图 |

## 6. 融合链路

`fuse.py` 把控制台的 CSS/字体/DOM/模块脚本经 `<template>` + Shadow DOM 注入 `index.html`，并完成 6 处适配（app 查询、head/body append、innerWidth/innerHeight、resize + ResizeObserver、keydown 守卫）。本次实测 7 项适配全部非零；CSS `:root` 被改写为 `:host`，主站主题未被污染。

重新构建模型后必须重跑 `fuse.py`；改展示台文案则改 `equipment.json` 后重跑 `scaffold.py --force`。

## 7. 交互说明

- 左侧 10 个子系统：点击单独隔离查看，再点一次恢复整机
- 右侧滑块：拆解程度 / 鸭翼偏角 / 座舱盖 / 起落架 / 外挂武器
- 视角：环绕 / 侧视 / 正视 / 俯视 / 后视
- 显示模式：实体 / 透视 / 剖面
- 底部：播放暂停 + 36 秒自动导览时间轴
- 快捷键：F 全屏、空格播放暂停、ESC 退出全屏

## 8. 许可与免责

three.js（MIT）、esbuild（MIT）、playwright（Apache-2.0）。本站所有图片为 AI 生成示意图，3D 为公开资料科普示意，参数与型号整理自公开资料，仅供军事爱好者交流参考，不代表真实装备的工程细节。
