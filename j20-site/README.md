# 歼-20 威龙展示台

军事爱好者系列网站的第一站 —— 一个纯静态的歼-20 隐身战斗机展示页，包含 3D 结构透视控制台、多角度图集、性能参数、型号谱系、实战任务表现与发展历程。

> 后续可复用此模板扩展歼-35、运-20、福建舰等装备展示台。

## ✨ 功能特性

| 板块 | 内容 |
|------|------|
| Hero 首屏 | 编队飞行大图 + 核心数据条（机长 / 翼展 / 最大速度 / 升限 / 首飞年份） |
| 01 · 3D 结构透视台 | 3D 拆解控制台已**直接融合进 `index.html`**（Shadow DOM 隔离，无 iframe），10 个子系统可单独检视，附 5 张状态预览图 |
| 02 · 多角度图集 | 13 张展示图（侧面 / 正面 / 顶部 / 巡航 / 座舱 / 弹舱 / 双座型 / 编队 / 航展 / 加力 + 3 张第十六届珠海航展歼-20A 实拍），点击查看大图（灯箱） |
| 03 · 性能参数 | 尺寸 / 飞行性能 / 动力 / 航电武器 / 身份档案 / 隐身设计，六组卡片 |
| 04 · 型号谱系 | 验证机 → 原型机 → 量产型 → 歼-20A「完全体」→ 歼-20S 双座型 → 未来改进方向 |
| 05 · 实战表现 | 无实战战果的客观结论 + 战备值班、台海战巡、东海 F-35 接触等公开任务记录 |
| 06 · 发展历程 | 2007 立项 → 2011 首飞 → 2016 珠海亮相 → 2017 服役 → 2023 涡扇-15 完全体时间线 |

## 🎮 3D 结构透视台

> 这个 3D 拆解控制台由 [elvarofficial/teardown](https://github.com/elvarofficial/teardown)（一个 Claude Code skill）生成。模型源码结构、复现命令、整合链路与二次开发方式见 **[TEARDOWN.md](./TEARDOWN.md)**。

控制台代码、CSS 与字体已全部内联到 `index.html`，宿主为 16:9 的 `#cutaway-host`（内部 1600×900 画布按容器等比缩放）。控制台自带完整交互：

- **10 个子系统**：升力体机身 / 上反鸭翼 / 主翼与襟副翼 / DSI 进气道 / 座舱与传感器 / 全动双垂尾 / 内置弹舱 / 起落架 / 双发与尾喷 / 总体拆解
- **调节滑块**：拆解程度、鸭翼 / 襟副翼、起落架、弹舱开度、尾喷口
- **显示模式**：实体 / 透视 / 剖面 · **视角预设**：3/4、侧视、俯视、正视、仰视
- **自动导览**：45 秒按子系统逐段讲解，静默 25 秒自动回到导览
- **快捷键**：`空格` 暂停 · `H` 隐藏界面 · `R` 重置 · `←/→` 切换导览节点 · `1-9` 跳转子系统
- **鼠标**：拖拽旋转 · 滚轮缩放 · 点击左侧子系统列表单独查看

主页面提供 `全屏控制台`（或按 `ESC` 退出）与 `新窗口打开`（独立版 `teardown.html`）两种入口。快捷键仅在鼠标悬停于控制台、焦点在其中或全屏模式下生效，不会抢走主页的空格与方向键。

## 📁 目录结构

```
j20-site/
├── index.html             # 单文件站点：主页 + 3D 控制台全部内联（约 790 KB，无外部依赖）
├── teardown.html          # 独立版 3D 结构透视台（可选入口，自包含，约 755 KB）
├── index.iframe.backup.html # 融合前的 iframe 版备份，可用于回退
├── images/                # 18 张图片
│   ├── side.png               侧面轮廓（AI 生成）
│   ├── front.png              正面视角（AI 生成）
│   ├── top.png                顶部俯视（AI 生成）
│   ├── flight.png             高空巡航（AI 生成）
│   ├── cockpit.png            座舱细节（AI 生成）
│   ├── bay.png                主弹舱开启（AI 生成）
│   ├── j20s.png               歼-20S 双座型（AI 生成）
│   ├── formation.png          三机编队（AI 生成）
│   ├── zhuhai.png             珠海航展（AI 生成）
│   ├── afterburner.png        加力起飞（AI 生成）
│   ├── zhuhai-2026-1.jpg      第十六届珠海航展 · 歼-20A 四机编队（中国军网实拍）
│   ├── zhuhai-2026-2.jpg      第十六届珠海航展 · 歼-20A 单机表演（中国军网实拍）
│   ├── zhuhai-2026-3.jpg      第十六届珠海航展 · 歼-20A 加力特写（中国军网实拍）
│   ├── teardown-preview.png   结构透视台整体界面（控制台截图）
│   ├── struct-closed.png      闭合构型
│   ├── struct-bay.png         弹舱开启
│   ├── struct-section.png     顶部剖视
│   └── struct-orbit.png       环绕检视
├── README.md                  # 项目使用说明
└── TEARDOWN.md                # 3D 模型来源：teardown skill 说明与复现指南
```

## 🚀 运行方式

纯静态页面，无需构建：

- **本地直接打开**：双击 `index.html` 即可（单文件自包含，图片仍读 `images/` 目录）
- **本地服务**（推荐）：

```bash
# Python
python -m http.server 8080

# 或 Node
npx serve j20-site
```

访问 `http://localhost:8080`。

## 🛠 技术栈

- **主页面**：原生 HTML / CSS / JavaScript，零依赖、零构建、无 CDN
- **3D 控制台**：Three.js 已打包内联到 `index.html`（含字体 Base64、着色器、模型几何与 UI），**完全离线可用**
- 控制台为固定 1600×900 画布 + 运行时等比缩放，浅色 HUD 风格与主站亮色主题一致
- 3D 模型来源：[elvarofficial/teardown](https://github.com/elvarofficial/teardown) skill 产出的 `dist/j20.html`，自建 `j20/` sim 经 `sims/build.mjs` 打包（详见 [TEARDOWN.md](./TEARDOWN.md)）
- 旧版程序化几何模型（`CylinderGeometry` + importmap CDN）与 iframe 方案均已移除

### 融合方式（无 iframe 单文件）

直接把 teardown 的 CSS/UI/模块脚本粘贴进 index 会冲突（`:root` 变量覆盖、`html,body{overflow:hidden}`、全局类 `.chip`、全屏缩放基准、全局键盘监听）。因此做了隔离改造：

- `<template id="cutaway-tpl">` 存放静态 CSS（含 Base64 字体）与 `#app`，运行时塞进 `#cutaway-host` 的 **Shadow DOM**，CSS 天然不外泄
- 静态 CSS 的 `:root` 改为 `:host`，变量只作用于 shadow host；`html,body` 等规则在 shadow 内自动失效
- 动态注入的 `<style>` 改插到 shadow root（`document.head` → shadow），`.chip` 等不再撞车
- 缩放基准 `innerWidth/innerHeight` → 容器 `clientWidth/clientHeight`，并加 `ResizeObserver` 响应容器/全屏尺寸变化
- 全局 `keydown` 增加守卫（仅悬停、全屏或焦点在控制台内时响应）
- 验收：headless Chrome 截图确认 3D 拆解模型、左右面板、全屏切换均正常，JS 零报错；首屏截图与融合前字节一致（样式零污染）

## 🔧 自定义指南

- **换素材**：替换 `images/` 下的同名图片即可，无需改代码
- **改配色**：编辑 `index.html` 顶部 `:root` 中的 CSS 变量（`--bg` / `--red` / `--hud` 等）
- **改 3D 模型**：改 `index.html` 里 `<template id="cutaway-tpl">` 之后的 `<script type="module">`（保持融合前对 `teardown.html` 的改动同步）；如需换成专业 GLB 模型，新建一个带 `GLTFLoader` 的模块替换该段
- **改嵌入比例**：`index.html` 中 `#cutaway-host` 的 `aspect-ratio` 建议保持 16/9（与控制台参考画布一致）
- **回退到 iframe 版**：把 `index.iframe.backup.html` 改名为 `index.html` 即可
- **复制新装备展示台**：复制整个目录，替换图片、文案与 3D 控制台模块

## ⚠️ 免责声明

- 页面摄影类示意图为 **AI 生成**，非官方资料图；航展实拍图源自**中国军网**（www.81.cn，第十六届中国航展官方图，带来源水印）；结构类图片为控制台截图
- 3D 结构透视模型为**公开资料科普示意**，内部构件不代表官方工程数据
- 性能参数与型号信息整理自**公开资料**，仅供航空爱好者交流参考，不作为任何权威依据
- 实战表现板块只采信官方公开发布与权威媒体报道的内容
