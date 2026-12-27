---
name: showcase-site
description: 为一件军事装备生成一个完整的「展示台」站点并登记进聚合页：亮色主题六板块单页、Wikimedia Commons 真实实拍图集、参数 / 型号谱系 / 任务记录 / 时间线，以及基于 three.js + teardown 的可拆解 3D 结构透视台（程序化建模、构建、审片、Shadow DOM 融合），最后更新聚合页与 README。当用户要求「做一版 XX 的展示台 / 展示页」「给 XX 加一个 3D 结构透视台」「按 F-22 那套再做一个」「新增一个装备站点」，或提到 showcase 仓库里的 *-site 目录、聚合页登记、teardown.html / f22-sim 这类文件时使用。不用于单独生成一张图片、纯资料问答，或与 showcase 仓库无关的 3D 项目。
---

# 装备展示台生成器（showcase-site）

把「给某台装备做个展示台」变成一套可交付的纯静态站点，并接入本仓库的聚合页。每个展示台包含：亮色主题单页、真实实拍图库、参数 / 型号谱系 / 任务表现 / 发展历程、可拆解的离线 3D 结构透视控制台。流程抽象自仓库中已上线的 17 个展示台（以 `f22-site/` 为最新样板）。

## 何时使用

- 用户要做某个装备的展示台 / 展示页 / 资料页，或要给现有展示台换 3D 模型
- 用户提到「聚合页加一个」「新增一个 *-site」「照 F-22 那套做」
- 不适用：只要一张图、纯资料问答、与 showcase 仓库无关的 3D 项目（后者直接用 `teardown` skill）

## 六阶段工作流

按顺序执行；细节在 `references/workflow.md`，本文件只做索引。

| 阶段 | 目标 | 关键动作 | 产物 |
|------|------|----------|------|
| 0 | 立项与资料核实 | 判定品类、检索公开资料、列出可写数字与 10–11 个子系统 | 资料笔记 |
| 1 | 配置与骨架 | 复制 `assets/equipment.example.json` 改写为 `<id>.json` → `scaffold.py` | `index.html`（iframe 版）、`equipment.json`、`images/README.md` |
| 2 | 实拍图集 | Commons 文件名清单 → `collect.py` 下载 → 联系表筛选 → 语义重命名 → 登记 `gallery.items` 与来源表 | `images/*.jpg`、`_work/photos.json` |
| 3 | 3D 结构透视台 | 以 `assets/sim-reference/` 为样板自建 `<id>-sim/` → build → `verify_sim.mjs` 审片 → 5 张结构静帧 + `TEARDOWN.md` | `teardown-out/dist/<id>-sim.html`、`images/struct-*.png` |
| 4 | 单文件融合 | `fuse.py` 把控制台经 Shadow DOM 融进 `index.html`，生成独立入口 `teardown.html` | 融合版 `index.html`、`index.iframe.backup.html` |
| 5 | 验收与文档 | `verify.py` 静态检查 + headless Chrome 截图 + 目视确认；补站点 `README.md` | 验收截图、文档 |
| 6 | 登记聚合页 | `thumb.py` 生成缩略图；按 `aggregator.md` 更新根目录 `index.html` 与 `README.md` | `assets/thumbs/<id>.webp`、聚合页新卡片 |

## 快速开始

在仓库根目录执行（以 `f22` 为例）：

```bash
SKILL=.workbuddy/skills/showcase-site

# 阶段 1
cp $SKILL/assets/equipment.example.json ./f22.json      # 按阶段 0 的资料改写
python $SKILL/scripts/scaffold.py --config ./f22.json --out ./f22-site --force

# 阶段 2
python $SKILL/scripts/collect.py --site ./f22-site --titles ./f22-site/_work/titles.txt

# 阶段 3（在站点目录下构建；审片脚本用仓库根目录的 skill 路径）
cd f22-site && node ~/.workbuddy/skills/teardown/sims/build.mjs ./f22-sim && cd ..   # 无 node 时：python f22-site/f22-sim/build.py
node $SKILL/scripts/verify_sim.mjs f22-site/teardown-out/dist/f22-sim.html

# 阶段 4
python $SKILL/scripts/fuse.py --site ./f22-site \
       --model ./f22-site/teardown-out/dist/f22-sim.html --title "F-22 猛禽 3D 结构透视台" --force

# 阶段 5
python $SKILL/scripts/verify.py --site ./f22-site

# 阶段 6
python $SKILL/scripts/thumb.py --site ./f22-site
```

依赖：Python 3 + Pillow；Node ≥ 20 与 `~/.workbuddy/skills/teardown`（含 three / esbuild / playwright，换机器用 `TEARDOWN_HOME` 指向）；Chrome / Edge（`verify.py` 自动查找，`verify_sim.mjs` 可用 `CHROME` 环境变量指定）。

## 资源索引

| 路径 | 用途 |
|------|------|
| `scripts/scaffold.py` | 配置 JSON → 站点骨架（渲染 21 个模板占位符，生成图片清单与 README） |
| `scripts/collect.py` | 按 Commons 文件名下载 960px 缩略图到 `images/real/`，写 `_work/photos.json` 与联系表，支持断点续传 |
| `scripts/verify_sim.mjs` | 3D 控制台审片：导览分镜 + 交互截图 + JS 错误 + GPU |
| `scripts/fuse.py` | teardown HTML → 无 iframe 单文件融合；打印各项适配次数，关键项为 0 即报错 |
| `scripts/unfuse.py` | 融合版 `index.html` → iframe 版（`fuse.py` 的逆操作），保留融合后改过的页面内容，用于重新融合 |
| `scripts/build_sim.py` | 无 node 时的打包脚本：直接调用 teardown 自带的 esbuild 可执行文件，产出单文件 HTML（等价于上游 build.mjs） |
| `scripts/verify.py` | 站点静态检查 + 本地 HTTP 服务 + Chrome 截三张图 + JS 错误捕获 |
| `scripts/thumb.py` | 从站点 Hero 图裁切聚合页缩略图 `assets/thumbs/<id>.webp` |
| `assets/site-template.html` | 亮色主题骨架（完整 CSS/JS + 6 板块外壳） |
| `assets/equipment.example.json` | 配置参考（歼-20 结构示范，数据禁止沿用） |
| `assets/sim-reference/` | F-22 的 3D sim 源码（6 个文件），新建 `<id>-sim/` 的样板 |
| `references/workflow.md` | 六阶段详细流程、命令、检查点、常见坑 |
| `references/photos.md` | Commons 找图、下载、筛选、重命名、来源登记规范 |
| `references/teardown-guide.md` | 3D 契约、各文件职责、换装备改什么、子系统拆解思路、构建审片、融合适配、three.js 坑 |
| `references/site-spec.md` | 主题变量、6 板块、组件 class、图片命名、JSON schema、文案口径 |
| `references/aggregator.md` | 聚合页登记清单（`index.html` 5 处 + `README.md` 3 处） |
| `references/equipment-catalog.md` | 各品类的板块语义差异与拆解思路 |

## 关键决策点

1. **先判品类**：`fighter` / `bomber` / `carrier` / `ship`。它决定 Hero 数据条、参数卡分组、时间线节点、05 区标题与 3D 子系统清单。
2. **图片只用真实照片**：图库与 Hero 一律来自 Commons 等公开渠道的实拍照片，逐张登记来源；不用 AI 生成图，不用 3D 渲染冒充实拍。
3. **3D 只做公开外形与通用机构**：涉密或未公开的内部构造不画；页面上标注「科普示意，非工程图纸」。
4. **默认做单文件融合**：零 iframe、可离线双击打开；用户要求省事时可保留 iframe 版（换模型只需替换 `teardown.html`）。
5. **3D 契约**：`stateAt(t)` 单一状态源，`window.SIM.render(t)` 纯函数；`fuse.py` 的适配次数全部非零才能继续。

## 硬性规则

- **图片只用真实实拍照片（不可协商）**：Hero、图库、任何 `<img>` / 背景图都必须是 Wikimedia Commons 等公开渠道收录的**真实照片**。**禁止** AI 生成图、文生图 / 图生图产物、3D 渲染冒充实拍、手绘或合成示意图进入图库或 Hero。唯一例外是 `images/struct-*.png` 与 `teardown-preview.png`（3D 控制台审片静帧），它们只出现在 01 区并明确标注「3D 示意」。素材不够时宁可少放图，不得用 AI 图补位；也绝不允许调用图像生成工具「补一张」。
- **每张实拍图必须可追溯**：`gallery.items[].full` 写明拍摄背景 + 「· Wikimedia Commons · 原始文件名」；`images/README.md` 有逐张来源表；`images/real/` 与 `_work/photos.json` 一并提交作为凭证。
- **口径**：只采信官方公开发布与权威媒体；查不到写「公开资料未披露」，不推测型号、参数、内部构造或行动细节。无实战战果就直说。
- **免责声明**：页脚、站点 README、`images/README.md` 三处保留「图集为公开实拍照片，版权归原作者与发布机构 / 3D 为科普示意 / 参数整理自公开资料 / 仅供爱好者交流」；三处都不得再出现「AI 生成示意图」字样。
- **不直接编辑构建产物**：改文案改 JSON 后重跑 `scaffold.py`；改模型改 `<id>-sim/` 后重新 build → fuse。融合后要重新融合，先用 `unfuse.py` 还原 iframe 版（备份文件过期时尤其如此）。
- **验收**：`verify.py` 与 `verify_sim.mjs` 的 JS 错误必须为 `none`；人工目视确认 3D 模型、中文面板、主站样式未受污染；融合版首屏截图应与融合前字节一致。
- **必须登记聚合页**：新站点完成后按 `references/aggregator.md` 更新根目录 `index.html` 与 `README.md`，并用浏览器打开核对。
- **提交**：`assets/thumbs/` 不在 Git 历史里时误删无法恢复，生成后尽快提交；不要提交 `_verify/_profile/` 等浏览器缓存。

## 典型问题速查

| 现象 | 处理 |
|------|------|
| 首屏变深色 / 主页滚不动 | 控制台 CSS 外泄；必须走 `fuse.py` 的 `:root→:host` + Shadow DOM |
| 3D 区错位留白 | `innerWidth` 未替换；查 `fuse.py` 打印的适配次数 |
| 换模型后 3D 没变 | 改的是内联产物；应改 `<id>-sim/` → build → 审片 → fuse |
| 融合后要换模型 / 改文案 | 备份过期时先 `python <skill>/scripts/unfuse.py --site <站点>` 还原 iframe 版，再 fuse |
| Commons 下载失败 | 文件名与 Commons 标题逐字核对；分批 `--limit`，`collect.py` 支持续传；搜索 API 不稳时改用 `categorymembers` 列分类；Python SSL 失败时脚本自动改用 curl |
| 老站点里有 AI 生成图 | 按 `references/photos.md` 第 7 节迁移：下载实拍 → 替换 → 改三处文案 → 重跑 `thumb.py` → `verify.py` |
| 审片脚本找不到 playwright | 确认 `~/.workbuddy/skills/teardown` 已 `npm install`，或设 `TEARDOWN_HOME` |
| 板块语义不对（航母出现「首飞」） | 按 `equipment-catalog.md` 调整文案 |
| 聚合页没有新装备 | 按 `aggregator.md` 核对 `SITES`、Hero 副标题、概况表、链接一览表、README |
