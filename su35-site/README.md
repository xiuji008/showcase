# 苏-35 侧卫-E · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**01 区为离线 3D 结构透视控制台，02 区图集收录 30 张公开实拍照片**，首屏 Hero 背景亦为真实实拍；摄影类图片不含 AI 生成图，3D 控制台为代码几何科普示意。

## 目录

```
su35-site/
├── index.html                  最终交付：亮色主题 6 板块 + 融合版 3D 控制台（单文件，可离线双击）
├── index.iframe.backup.html    融合前的 iframe 版备份
├── teardown.html               3D 结构透视台独立入口（自包含，file:// 可开）
├── TEARDOWN.md                 3D 模型来源、复现命令与整合说明
├── su35.json                内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json              配置副本（脚手架生成）
├── README.md                   本说明
├── images/                     31 张真实实拍照片 + 5 张 3D 结构静帧 + README.md 逐张来源清单
├── su35-sim/                      3D 控制台源码（自建 teardown sim）
│   ├── kin.js                  单一状态源 stateAt(t)：45s 导览、11 项 PARTS、VIEWS、READOUTS
│   ├── airframe.js             按 PARTS 分组的代码几何（苏-35 侧卫-E 公开外形科普示意）
│   ├── stage.js / console.js   影棚与 1600×900 中文 HUD
│   ├── main.js                 入口：自动导览、双滑块、window.SIM.render(t) 纯函数契约
│   ├── style.css               浅色 HUD 样式
│   └── verify.mjs              Playwright 审片脚本
├── teardown-out/
│   ├── dist/su35-sim.html   构建产物（约 736 KB，自包含）
│   └── check/                  10 张导览分镜 + 7 张交互帧 + 拼图
└── _work/                      图片收集脚本、候选图与拼图、构建日志
```

## 运行

直接双击 `index.html` 即可离线查看（3D 控制台已经 `<template>` + Shadow DOM 融合进单文件，无需本地服务）；也可起本地服务：

```bash
python -m http.server 8080 --directory .
# 访问 http://localhost:8080
```

3D 控制台：拖拽旋转、滚轮缩放、点击左侧子系统单独聚焦、双滑块调节「拆解程度」与「三维矢量喷口」、1-6 切视角、空格暂停；「⛶ 全屏控制台」与 ESC 退出，`teardown.html` 可新窗口打开。任意图片点击可灯箱放大。

## 板块

| 序号 | 板块 | 内容 |
|------|------|------|
| 01 | 3D 结构透视台 | 离线可交互 3D 控制台：11 个公开子系统、双滑块、6 视角、实体/透视/剖面三模式、45s 自动导览；下方 5 张状态静帧预览 |
| 02 | 多角度图集 | **30 张真实实拍照片**：俄军 Su-35S、原型机、航展飞行展示、机动与加力、编队、勇士表演队、座舱与细节、外销机型等观察位 |
| 03 | 性能参数 | 6 张参数卡，尺寸 / 性能 / 动力 / 武器 / 身份 / 航电机动；官方口径差异照录，未公布数值标注 |
| 04 | 公开型号谱系 | Su-35S 俄军量产型、Su-35E / SK 出口型、Su-35BM 901 号原型、早期 Su-27M 同名阶段 |
| 05 | 公开服役与外销记录 | 交付、部署、航展与出口的官方公开节点；只列公开信息，不推测作战细节 |
| 06 | 发展历程 | 1988 早期验证机 → 2008 现行 Su-35 首飞 → 2009 首份合同 → 2014 列装 → 2015 出口 → 2025 持续量产 |

## 图片与资料口径

30 张图集照片与首屏实拍均为真实实拍：图集照片 + 首屏主图来自 Wikimedia Commons 收录的俄罗斯国防部 / 苏霍伊 / UAC 官方影像及各国航展摄影师作品，多数为 CC BY / CC BY-SA 授权或公有领域，逐张原始文件名与来源文件页见 `images/README.md`。版权归原作者与原发布机构所有。

5 张 01 区结构静帧是 3D 控制台的审片截图（代码几何科普示意，非照片、非 AI 生成）；控制台只呈现公开外形与通用机构，不含未公开内部构造，详见 `TEARDOWN.md`。

参数与节点按公开资料汇编（UAC / 苏霍伊与俄国防部公开资料、权威航空年鉴与媒体），官方口径差异照录，未公布数值标注整理；官方未公布或口径分歧的数值不做推测、逐项标注。

## 重建

只改文字/图片 → 改 `su35.json` 后重跑脚手架，再重新融合：

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python "$SKILL/scripts/scaffold.py" --config su35.json --out . --force
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/su35-sim.html --title "苏-35 侧卫-E 3D 结构透视台" --force
python "$SKILL/scripts/verify.py" --site . --no-browser
```

只改 3D → 改 `su35-sim/*.js` → 重新构建 → 审片 → 重新融合（**不要直接编辑融合后的 `index.html`**，会被覆盖）：

```bash
TEARDOWN_OUT="D:/xj/codeup/showcase/su35-site/teardown-out" \
  node "C:/Users/13740/.workbuddy/skills/teardown/sims/build.mjs" ./su35-sim
node su35-sim/verify.mjs teardown-out/dist/su35-sim.html
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/su35-sim.html --force
```

## 免责声明

图集与首图均为公开发布的真实实拍照片（经 Wikimedia Commons 等公开渠道收录，多为公有领域或 CC 授权），版权归原作者与原发布机构所有，非 AI 生成；3D 结构透视模型与结构静帧为公开外形与通用机构的科普示意，不代表工程图纸，不含未公开内部构造；参数、型号与历程信息整理自公开资料，官方未公布的数值已标注。仅供爱好者交流参考，不代表任何官方立场。
