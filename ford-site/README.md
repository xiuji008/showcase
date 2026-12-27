# 福特级 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**01 区为离线 3D 结构透视控制台，02 区图集收录 38 张公开真实实拍照片**，首屏 Hero 背景亦为真实实拍；摄影类图片不含 AI 生成图，3D 控制台为代码几何科普示意。

## 目录

```
ford-site/
├── index.html                  最终交付：亮色主题 6 板块 + 融合版 3D 控制台（单文件，可离线双击）
├── index.iframe.backup.html    融合前的 iframe 版备份
├── teardown.html               3D 结构透视台独立入口（自包含，file:// 可开）
├── TEARDOWN.md                 3D 模型来源、复现命令与整合说明
├── ford.json                   内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json              配置副本（脚手架生成）
├── README.md                   本说明
├── images/                     39 张真实实拍照片（38 张图集 + 首屏）+ 5 张 3D 结构静帧 + README.md 逐张来源清单
├── ford-sim/                   3D 控制台源码（自建 teardown sim）
│   ├── kin.js                  单一状态源 stateAt(t)：45s 导览、11 项 PARTS、VIEWS、READOUTS
│   ├── airframe.js             按 PARTS 分组的代码几何（福特级公开外形科普示意）
│   ├── stage.js / console.js   影棚与 1600×900 中文 HUD
│   ├── main.js                 入口：自动导览、拆解滑块、window.SIM.render(t) 纯函数契约
│   ├── style.css               浅色 HUD 样式
│   └── verify.mjs              Playwright 审片脚本
├── teardown-out/
│   ├── dist/ford-sim.html      构建产物（约 732 KB，自包含）
│   └── check/                  10 张导览分镜 + 5 张交互帧
└── _work/                      图片收集脚本、候选图与拼图、构建日志
```

## 运行

直接双击 `index.html` 即可离线查看（3D 控制台已经 `<template>` + Shadow DOM 融合进单文件，无需本地服务）；也可起本地服务：

```bash
python -m http.server 8080 --directory .
# 访问 http://localhost:8080
```

3D 控制台：拖拽旋转、滚轮缩放、点击左侧子系统单独聚焦、滑块调节「拆解程度」、1-6 切视角、空格暂停；「⛶ 全屏控制台」与 ESC 退出，`teardown.html` 可新窗口打开。任意图片点击可灯箱放大。

## 板块

| 序号 | 板块 | 内容 |
|------|------|------|
| 01 | 3D 结构透视台 | 离线可交互 3D 控制台：11 个公开子系统、拆解滑块、6 视角、实体/透视/剖面三模式、45s 自动导览；下方 5 张状态静帧预览 |
| 02 | 多角度图集 | **38 张真实实拍照片**：全舰航拍与舷侧、正俯视全甲板、双航母并排、舰岛与舷号 78、EMALS 建造期测试、弹射站位与地勤、F/A-18 起降与水汽锥、E-2D / CMV-22B / 直升机、夜间甲板作业、机库内部、海上补给与打击群编队、建造期移泊与海外靠泊 |
| 03 | 性能参数 | 6 张参数卡：舰体尺度 / 动力与航行 / 航空作业系统 / 舰载机与自卫武备 / 雷达与舰电 / 身份档案；官方未公布数值标注「公开资料未披露」 |
| 04 | 公开批次与改装 | CVN-78 首舰、CVN-79 John F. Kennedy、CVN-80 Enterprise、CVN-81 Doris Miller 的公开状态与计划交付节点 |
| 05 | 演训与任务表现 | 全舰冲击试验、IOC、2022 首次部署、2023 首次完整部署、2025—2026 连续部署与 326 天归港记录、DOT&E 测试评估口径 |
| 06 | 发展历程 | 2007 命名 → 2009 铺龙骨 → 2013 下水 → 2017 服役 → 2021 IOC → 2022 首次部署 → 2026 部署归港与二号舰里程碑 |

## 图片与资料口径

38 张图集照片 + 1 张首屏主图均为真实实拍，来自 **Wikimedia Commons** 收录的美国海军官方摄影师公开发布影像（DVIDS / Navy.mil，多为美国政府作品、公有领域或 CC 授权），逐张原始文件名与来源文件页见 `images/README.md`。图片统一缩放为 1280px 宽，未做内容修改（仅 JPEG 重编码）。版权归原作者与原发布机构所有。

5 张 01 区结构静帧是 3D 控制台的审片截图（代码几何科普示意，非照片、非 AI 生成）；控制台只呈现公开外形与通用机构，不含未公开内部构造，详见 `TEARDOWN.md`。

参数与节点按**美国海军 / NAVSEA 官方 Fact File、国防部新闻稿、国会研究处 CRS RS20643（2025-12-04 版）、DOT&E 年度报告、美海军 DVIDS 归港稿及 USNI News / Defense News / 新华社等权威媒体**整理，核对日期 2026-12-27。官方只给「约 / 大于」或设计、计划口径的项目照录并注明；反应堆功率、实测出动率、F-35C 改装时间表等未公布数值不做推测。

## 重建

只改文字/图片 → 改 `ford.json` 后重跑脚手架，再重新融合（**`scaffold.py --force` 会覆盖 README.md 与 images/README.md，最后需重写**）：

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python "$SKILL/scripts/scaffold.py" --config ford.json --out . --force
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/ford-sim.html --title "福特级 3D 结构透视台" --force
python "$SKILL/scripts/verify.py" --site . --no-browser
```

只改 3D → 改 `ford-sim/*.js` → 重新构建 → 审片 → 重新融合（**不要直接编辑融合后的 `index.html`**，会被覆盖）：

```bash
TEARDOWN_OUT="D:/xj/codeup/showcase/ford-site/teardown-out" \
  node "C:/Users/13740/.workbuddy/skills/teardown/sims/build.mjs" ./ford-sim
node ford-sim/verify.mjs "D:/xj/codeup/showcase/ford-site/teardown-out/dist/ford-sim.html"
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/ford-sim.html --force
```

图片复现：`python _work/enumerate.py` → `python _work/collect.py` → 目视选定后改 `_work/publish_images.py` 的映射表并运行（会同时刷新 `ford.json` 图集与 `images/README.md`）。

## 免责声明

图集与首图均为 Wikimedia Commons 收录的美国海军官方摄影师公开发布的真实实拍照片（多为公有领域或 CC 授权），版权归原作者与原发布机构所有，非 AI 生成；3D 结构透视模型与结构静帧为公开外形与通用机构的科普示意，不代表工程图纸，不含未公开内部构造；参数、批次与历程信息整理自美国海军 / NAVSEA Fact File、国防部新闻稿、CRS RS20643 与 DOT&E 年度报告等公开资料，官方未公布的数值已标注「公开资料未披露」或注明为设计/计划口径；仅供爱好者交流参考，不代表任何官方立场。
