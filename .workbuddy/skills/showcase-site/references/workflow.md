# 六阶段工作流（详细版）

从一句「做一版 XX 的展示台」到可交付并登记进聚合页，按下面六阶段走。SKILL.md 是索引，本文件是执行细节。

目录约定（以 `f22` 为例，全部在仓库根目录下操作）：

```
<repo>/
├── f22-site/                 # 站点目录，阶段 1 起创建
│   ├── f22.json              # 内容配置（阶段 1 编写；scaffold 会复制为 equipment.json）
│   ├── index.html            # 最终交付（阶段 1 生成，阶段 5 融合）
│   ├── images/               # 实拍图 + 结构静帧
│   ├── images/real/          # Commons 下载原图（阶段 2）
│   ├── _work/                # titles.txt / photos.json / contact.jpg（阶段 2）
│   ├── f22-sim/              # 3D 控制台源码（阶段 3）
│   └── teardown-out/         # dist/ 构建产物、check/ 审片截图（阶段 3）
└── assets/thumbs/f22.webp    # 聚合页缩略图（阶段 6）
```

## 阶段 0 · 立项与资料核实

**目标**：确定装备身份、品类、公开资料边界，避免把配置写成臆测。

1. 确认规范名称、代号、北约代号 / 舷号、研制单位、首飞 / 下水 / 服役年份。
2. 判定品类：`fighter` / `bomber`（轰炸机、运输机）/ `carrier` / `ship`（驱逐舰等水面舰艇）。它决定 Hero 数据条、参数卡分组、时间线节点、05 区标题与 3D 子系统清单，见 `equipment-catalog.md`。
3. 用联网检索公开资料，把**可写进页面的数字**列成表：尺寸、速度 / 排水量、动力、载荷、时间节点。
   - 只采信官方公开发布与权威媒体；查不到写「公开资料未披露」，不推测型号、参数、内部构造。
   - 在配置的 `_note` 里记录资料核对日期。
4. 明确这台装备「最值得拆开看」的 10–11 个子系统，作为阶段 3 的 `PARTS` 清单。

**产出**：资料笔记（临时），阶段 1 用它填 `<id>.json`。

## 阶段 1 · 配置与站点骨架

```bash
SKILL=.workbuddy/skills/showcase-site        # 仓库根目录下的项目 skill
cp $SKILL/assets/equipment.example.json ./f22.json
# 编辑 f22.json：id / title / navMark / navLabel / heroImage / hero / stage / gallery / specs / variants / combat / timeline / footer*
python $SKILL/scripts/scaffold.py --config ./f22.json --out ./f22-site --force
```

脚本产出 `index.html`（iframe 版）、`equipment.json`、`README.md`、`images/README.md`。

检查点：

- 六个板块 id 齐全：`stage-sec / gallery-sec / spec-sec / variant-sec / combat-sec / timeline-sec`
- 无 `{{PLACEHOLDER}}` 残留
- `images/README.md` 里的文件名与 `gallery.items`、`stage.cuts`、`heroImage` 完全一致
- 数值全部来自阶段 0 的资料笔记，**没有沿用示例配置里的歼-20 数据**

> 改内容一律改 JSON 后重跑 `scaffold.py --force`，不要直接编辑 `index.html`；阶段 5 融合后它是约 800 KB 的构建产物。
> 融合后若要换模型或重新融合：先 `python $SKILL/scripts/unfuse.py --site ./f22-site` 从当前页面还原 iframe 版，再 `cp index.iframe.backup.html index.html` 并重跑 fuse。直接用旧备份会丢失融合之后改过的页面内容。

## 阶段 2 · 实拍图集（真实照片，不用 AI 生成图）

**目标**：从 Wikimedia Commons 下载真实实拍照片，挑出 6–38 张进入图库，逐张登记来源。详细规范见 `photos.md`。

1. 在 Commons 搜索该装备（英文型号 + 制造商，如 `F-22 Raptor`），优先选军方官方照片（多为公有领域）与航展摄影；整理成 `_work/titles.txt`，每行一个 Commons 文件名。
2. 下载到 `images/real/`，生成联系表 `_work/contact.jpg`：

   ```bash
   python $SKILL/scripts/collect.py --site ./f22-site --titles ./f22-site/_work/titles.txt
   ```

3. 打开联系表目视筛选，把选中的照片复制到 `images/` 并按语义重命名（`front-quarter.jpg`、`formation.jpg` …），Hero 选一张主体偏上的图。
4. 在 `f22.json` 的 `gallery.items` 中登记每张图的 `file` / `cap` / `sub` / `alt` / `size` / `full`，`full` 写清拍摄背景和「· Wikimedia Commons · 原始文件名」。
5. 更新 `images/README.md` 的逐张来源表（文件名、Commons 原名、作者 / 机构、许可）。

**结构类图**（5 张）不在这里做，来自阶段 3 的审片静帧。

检查点：`verify.py --no-browser` 显示「缺失 0 张」；图库里没有 AI 生成图、没有 3D 渲染冒充实拍。

### 老站点迁移（把 AI 示意图换成实拍）

早期站点的 Hero / 图库可能是 AI 生成的 `.png` 示意图，处理任何老站点时都要顺手迁移，步骤见 `photos.md` 第 7 节。迁移完成后 `grep -rn "AI 生成" <site>` 必须只命中 `images/README.md` 里的「全站无 AI 生成图」这一句。

## 阶段 3 · 3D 结构透视控制台

用 `teardown` skill（<https://github.com/elvarofficial/teardown>，MIT）构建，输出一个离线可开的 HTML 页。详细规范、契约与常见坑见 `teardown-guide.md`。

1. 以 `assets/sim-reference/`（F-22 参考实现）为样板，在 `<site>/<id>-sim/` 下新建 6 个文件：`kin.js`（单一状态源 `stateAt(t)`）/ `airframe.js`（几何）/ `stage.js`（影棚）/ `console.js`（1600×900 中文 HUD）/ `main.js`（入口，`window.SIM.render(t)` 纯函数契约）/ `style.css`。
2. 构建（在站点目录下执行，产物写到 `teardown-out/dist/`）：

   ```bash
   cd f22-site
   node "$HOME/.workbuddy/skills/teardown/sims/build.mjs" ./f22-sim
   # 本机没有 node 时改用（直接调用 teardown 自带的 esbuild 可执行文件）：
   python "$SKILL/scripts/build_sim.py" ./f22-sim
   # → teardown-out/dist/f22-sim.html（约 750–800 KB，自包含，file:// 可开）
   ```

3. 审片（导览分镜 + 交互截图 + JS 错误 + GPU）：

   ```bash
   node $SKILL/scripts/verify_sim.mjs teardown-out/dist/f22-sim.html
   # 截图输出到 teardown-out/check/；JS 错误必须为 none
   ```

   目视确认：模型比例与公开照片一致、10–11 个子系统名称正确、拆解 / 剖切 / 视角切换正常、第 0 帧可当海报。
4. 从 `check/` 挑 5 张复制到 `images/`，按 `stage.cuts` 命名：`teardown-preview.png`、`struct-closed.png`、`struct-bay.png`（或该装备的核心舱室）、`struct-section.png`、`struct-orbit.png`。
5. 写 `<site>/TEARDOWN.md`（九节结构：是什么 / 上游 / sim 源码 / 复现步骤 / 整合链路 / 契约与适配 / 二次开发 / 用了 skill 的哪些部分 / 许可与免责）。

## 阶段 4 · 融合成单文件

```bash
python $SKILL/scripts/fuse.py --site ./f22-site \
       --model ./f22-site/teardown-out/dist/f22-sim.html \
       --title "F-22 猛禽 3D 结构透视台" --force
```

`fuse.py` 会备份 iframe 版为 `index.iframe.backup.html`，把控制台 CSS / 字体 / DOM / 模块脚本经 `<template>` + Shadow DOM 注入 `index.html`，并生成独立入口 `teardown.html`。

**必须检查脚本打印的适配次数**（app 查询 / head.appendChild / body.appendChild / innerWidth / innerHeight / resize / keydown）。关键项为 0 会直接报错，说明 teardown 打包产物结构变了，需要更新正则，不要带病继续。

## 阶段 5 · 验收与站点文档

```bash
python $SKILL/scripts/verify.py --site ./f22-site              # 静态检查 + headless Chrome 截三张图 + JS 错误
python $SKILL/scripts/verify.py --site ./f22-site --no-browser # 只做静态检查
```

**人工目视确认**（脚本无法替代）：

- 3D 模型、左右中文面板、滑块、标注是否完整
- 主站导航、Hero 数据条、参数卡片没有被控制台样式污染（首屏配色仍是亮色）
- 全屏按钮与 ESC 退出是否生效；`teardown.html` 双击能离线打开
- 融合版的首屏截图应与融合前**字节一致**（样式零污染的硬指标）

收尾：

- 更新站点 `README.md`：板块表、图片与 3D 来源、目录、复现命令、验收结果、免责声明（参考 `f22-site/README.md`）。
- 页脚、README、`images/README.md` 三处保留免责声明。
- 不要把 `_verify/` 里的浏览器缓存提交进仓库（`.gitignore` 已忽略 `*/_verify/_profile/`）。

## 阶段 6 · 登记进聚合页

新站点必须登记到仓库根目录的 `index.html` 和 `README.md`，否则聚合页看不到它。按 `aggregator.md` 的清单逐项完成，其中缩略图用脚本生成：

```bash
python $SKILL/scripts/thumb.py --site ./f22-site
```

最后在浏览器打开根目录 `index.html`，确认新卡片、筛选计数与「链接一览」表格都出现了新装备。

## 常见坑

| 现象 | 原因 / 处理 |
|------|-------------|
| 首屏配色被改成深色 HUD | 控制台 `:root` 变量外泄；必须走 `fuse.py` 的 `:root→:host` + Shadow DOM |
| 主页滚不动 | 控制台 `html,body{overflow:hidden}`；Shadow DOM 内自动失效 |
| 3D 区布局错位 / 留白 | 缩放基准仍是 `innerWidth`；确认 `fuse.py` 打印的适配次数 |
| 空格 / 方向键抢走主页 | 全局 `keydown` 未加守卫 |
| headless 截图截到中间空白 | 别用锚点滚动；`verify.py` 已内置隐藏 Hero 让目标区落在视口顶部 |
| `file://` 下 iframe 空白 | 用 HTTP 服务打开，或做阶段 4 融合 |
| 换模型后 3D 没变 | 改的是内联产物；应改 `<id>-sim/` 源码 → 重新 build → 重新 fuse |
| 融合后改文案失败 | 先用 `index.iframe.backup.html` 还原，再 scaffold → fuse |
| Commons 下载 429 / 403 | 降低频率、确认文件名与 Commons 页面完全一致；`collect.py` 会按 960 → 500 宽度重试 |
| 板块语义不对（航母出现「首飞」） | 按 `equipment-catalog.md` 的品类差异表调整文案 |
| 参数与资料对不上 | 阶段 0 没做资料核实，或沿用了示例配置的歼-20 数值 |
