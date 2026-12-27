# 苏-57 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**01 区为离线 3D 结构透视控制台，02 区图集收录 34 张公开实拍照片**，首屏 Hero 背景亦为真实实拍；摄影类图片不含 AI 生成图，3D 控制台为代码几何科普示意。

## 目录

```
su57-site/
├── index.html                  最终交付：亮色主题 6 板块 + 融合版 3D 控制台（单文件，可离线双击）
├── index.iframe.backup.html    融合前的 iframe 版备份
├── teardown.html               3D 结构透视台独立入口（自包含，file:// 可开）
├── TEARDOWN.md                 3D 模型来源、复现命令与整合说明
├── su57.json                内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json              配置副本（脚手架生成）
├── README.md                   本说明
├── images/                     36 张真实实拍照片 + 5 张 3D 结构静帧 + README.md 逐张来源清单
├── su57-sim/                      3D 控制台源码（自建 teardown sim）
│   ├── kin.js                  单一状态源 stateAt(t)：45s 导览、11 项 PARTS、VIEWS、READOUTS
│   ├── airframe.js             按 PARTS 分组的代码几何（苏-57 公开外形科普示意）
│   ├── stage.js / console.js   影棚与 1600×900 中文 HUD
│   ├── main.js                 入口：自动导览、双滑块、window.SIM.render(t) 纯函数契约
│   ├── style.css               浅色 HUD 样式
│   └── verify.mjs              Playwright 审片脚本
├── teardown-out/
│   ├── dist/su57-sim.html   构建产物（约 736 KB，自包含）
│   └── check/                  10 张导览分镜 + 7 张交互帧 + 拼图
└── _work/                      图片收集脚本、候选图与拼图、构建日志
```

## 运行

直接双击 `index.html` 即可离线查看（3D 控制台已经 `<template>` + Shadow DOM 融合进单文件，无需本地服务）；也可起本地服务：

```bash
python -m http.server 8080 --directory .
# 访问 http://localhost:8080
```

3D 控制台：拖拽旋转、滚轮缩放、点击左侧子系统单独聚焦、双滑块调节「拆解程度」与「LEVCON 边条」、1-6 切视角、空格暂停；「⛶ 全屏控制台」与 ESC 退出，`teardown.html` 可新窗口打开。任意图片点击可灯箱放大。

## 板块

| 序号 | 板块 | 内容 |
|------|------|------|
| 01 | 3D 结构透视台 | 离线可交互 3D 控制台：11 个公开子系统、双滑块、6 视角、实体/透视/剖面三模式、45s 自动导览；下方 5 张状态静帧预览 |
| 02 | 多角度图集 | **34 张真实实拍照片**：T-50 原型机、量产 Su-57、Su-57E 出口型，飞行、编队、起飞、盘旋、跨音速凝结云、航展、静态展示、座舱、矢量尾喷、弹舱、涂装与地勤等观察位 |
| 03 | 性能参数 | 6 张参数卡：基本尺寸 / 飞行性能 / 动力装置 / 武器挂载 / 身份档案 / 隐身航电；官方未公布数值标注「公开资料未披露」 |
| 04 | 公开型号谱系 | 量产型 / 出口型 Su-57E /「新技术构型」改进批次 / Su-57D 双座型 |
| 05 | 公开任务表现 | 2018 叙利亚测试、2022 年后特别军事行动公开节点、珠海与迪拜航展公开信息 |
| 06 | 发展历程 | 2001 PAK FA 立项 → 2010 首飞 → 2019 76 架合同 → 2020 量产交付 → 2026 双座型首飞 |

## 图片与资料口径

34 张图集照片与首屏实拍均为真实实拍：图集照片 + 首屏 Hero + `stage.jpg` 来自 Wikimedia Commons 收录的俄国防部与 UAC 发布照片、莫斯科 / 迪拜等航展现场摄影及试飞场 / 基地公开拍摄，多为 CC BY-SA / CC BY 授权或公有领域，逐张原始文件名与来源文件页见 `images/README.md`。版权归原作者与原发布机构所有。

5 张 01 区结构静帧是 3D 控制台的审片截图（代码几何科普示意，非照片、非 AI 生成）；控制台只呈现公开外形与通用机构，不含未公开内部构造，详见 `TEARDOWN.md`。

参数与节点按公开资料汇编（UAC / 苏霍伊与俄国防部公开资料、权威航空年鉴与媒体），官方未公布数值标注「公开资料未披露」整理；官方未公布或口径分歧的数值不做推测、逐项标注。

## 重建

只改文字/图片 → 改 `su57.json` 后重跑脚手架，再重新融合：

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python "$SKILL/scripts/scaffold.py" --config su57.json --out . --force
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/su57-sim.html --title "苏-57 3D 结构透视台" --force
python "$SKILL/scripts/verify.py" --site . --no-browser
```

只改 3D → 改 `su57-sim/*.js` → 重新构建 → 审片 → 重新融合（**不要直接编辑融合后的 `index.html`**，会被覆盖）：

```bash
TEARDOWN_OUT="D:/xj/codeup/showcase/su57-site/teardown-out" \
  node "C:/Users/13740/.workbuddy/skills/teardown/sims/build.mjs" ./su57-sim
node su57-sim/verify.mjs teardown-out/dist/su57-sim.html
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/su57-sim.html --force
```

## 免责声明

图集与首图均为公开发布的真实实拍照片（经 Wikimedia Commons 等公开渠道收录，多为公有领域或 CC 授权），版权归原作者与原发布机构所有，非 AI 生成；3D 结构透视模型与结构静帧为公开外形与通用机构的科普示意，不代表工程图纸，不含未公开内部构造；参数、型号与历程信息整理自公开资料，官方未公布的数值已标注。仅供爱好者交流参考，不代表任何官方立场。
