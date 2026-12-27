# F-22 猛禽 · 展示台

军事爱好者系列展示台之一，纯静态单页站点，亮色主题 + 六大板块，3D 控制台已用 `<template>` + Shadow DOM 融合进 `index.html` 单文件，全部图片与 3D 本地存放、双击即可离线浏览。

本台有两条内容主线：**01 区可拆解的 3D 结构透视台**（参照同系列运-20 / 图-160 / 歼-20 等站点的规格自建），**02 区 25 张真实实拍照片**（无 AI 生成图、无 3D 渲染照片冒充实拍）。

## 板块

| 区 | 板块 | 内容 |
| --- | --- | --- |
| 01 | 3D 结构透视台 | 单文件融合版离线 3D 控制台：10 个中文子系统、拆解程度 / 二元矢量喷口偏转双滑块、6 视角、实体 / 透视 / 剖面三模式、45 秒自动导览；`teardown.html` 可新窗口打开；下方 5 张结构静帧可放大 |
| 02 | 多角度图集 | 25 张 Commons 真实实拍，按 `[wide, wide, tall, tall, tall] × 5` 排布，10 行无空位；灯箱标注 Commons 原始文件名 |
| 03 | 性能参数 | 6 组卡片，口径不一的项目明确标注不推测 |
| 04 | 型号谱系 | YF-22 原型机 / F-22A 量产型 / 试验批次 / 现代化升级 |
| 05 | 实战表现 | 官方公开的任务表现与 5 个时间节点 |
| 06 | 发展历程 | 从 ATF 竞标到 NGAD 接替规划的 7 个节点 |

## 图片与 3D 来源

- **实拍照片**：全部取自维基共享资源（Wikimedia Commons）收录的公开影像，绝大多数为美国空军官方照片（U.S. Air Force photo，公有领域），另有航展与航空摄影作品。共 26 张独立照片上图（25 张图库 + 1 张 Hero），逐张来源见 `images/README.md`，下载地址与尺寸见 `_work/photos.json`。
- **3D 控制台**：基于本机 `teardown` skill（<https://github.com/elvarofficial/teardown>，MIT）自建 `f22-sim`，程序化几何、three.js / 字体 / CSS 全部内联；构建产物 `teardown-out/dist/f22-sim.html` 约 736 KB，经 `fuse.py` 融合进 `index.html`（约 778 KB，单文件离线可开），并另生成独立入口 `teardown.html`。5 张结构静帧为逐帧审片截图。3D 仅作公开外形与通用机构的科普示意，非工程图纸。完整链路与 8 项融合适配见 `TEARDOWN.md`。

## 目录

```
f22-site/
├── index.html                 # 最终交付：单文件融合版 3D 控制台 + 6 板块（双击离线可开）
├── index.iframe.backup.html    # 融合前的 iframe 版备份
├── f22.json / equipment.json  # 内容配置
├── teardown.html              # 3D 控制台独立入口（自包含）
├── TEARDOWN.md                # 3D 来源与复现说明
├── images/                    # 31 个引用图片 + README.md 清单
│   └── real/f01.jpg … f29.jpg # 29 张 Commons 下载原图
├── f22-sim/                   # 3D 控制台源码（7 个文件）
├── teardown-out/
│   ├── dist/f22-sim.html      # 构建产物（fuse.py 融合来源）
│   └── check/                 # 10 张分镜 + 7 张交互审片截图
└── _work/                     # 实拍图采集脚本、photos.json、联系表
```

## 复现

```bash
# 1. 站点页面（改文案一律改 f22.json，不要直接编辑 index.html）
python <skill>/scripts/scaffold.py --config ./f22.json --out . \
  --template <skill>/assets/site-template.html --force

# 2. 3D 控制台：build → 审片 → 融合（改完 3D 必须重跑 fuse）
node "<teardown>/sims/build.mjs" ./f22-sim
node f22-sim/verify.mjs
python <skill>/scripts/fuse.py --site . \
  --model teardown-out/dist/f22-sim.html \
  --title "F-22 猛禽 3D 结构透视台" --force

# 3. 验收
python <skill>/scripts/verify.py --site . --no-browser
python <skill>/scripts/verify.py --site .

# 4. 实拍图续传采集（可选）
python _work/collect.py
```

## 验收结果

- 静态检查：占位符无残留、script/body/html 标签配对正常、6 板块齐全、**3D 形态为单文件融合版（Shadow DOM）**、图片引用 31 张且缺失 0 张；融合适配 8 项全部非零。
- Chrome 渲染验收：首屏 / 3D 区 / 全屏三张截图通过，**JS 错误 none**；目视确认 3D 模型与左右中文面板、首屏 Hero、25 张图库布局正常。
- 3D 审片：GPU 为 Intel Iris Xe（ANGLE D3D11 硬件加速），10 张分镜 + 7 张交互截图通过，**JS 错误 none**。

## 免责声明

图集为公开实拍照片，版权归原摄影者与原发布机构所有（多数为美国空军公有领域影像，经 Wikimedia Commons 收录）；01 区 3D 控制台为科普示意（公开外形与通用机构，非工程图纸）；参数与文字整理自公开资料，仅供爱好者交流参考，与任何官方机构无关。
