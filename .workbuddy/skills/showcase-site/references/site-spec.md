# 站点结构规范

所有展示台共用一套骨架（`assets/site-template.html`）。内容一律由 `equipment.json` 驱动，不改模板本身。

## 主题变量

亮色浅灰白底 + 白卡片 + 红色主视觉，与 teardown 控制台的浅色 HUD 一致。改配色只改 `:root`：

| 变量 | 值 | 用途 |
|------|-----|------|
| `--bg` | `#f4f6f9` | 页面底色 |
| `--bg2` | `#eaeef3` | 交替区块底色（02/04/06 区） |
| `--panel` | `#ffffff` | 卡片底色 |
| `--line` | `#d5dde6` | 边框 |
| `--text` | `#1b2531` | 正文 |
| `--muted` | `#5f7186` | 次要文字 |
| `--red` | `#c8102e` | 主强调色（序号、年份、标签） |
| `--gold` | `#9a7722` | 参数卡标题 |
| `--hud` | `#0b7d68` | 悬停 / 次要强调 |

> 不要用深色底：teardown skill 的建造规则明确要求「浅色影棚 + 单一强调色」，深色底在信息流里丢第一秒的注意力；而且控制台自身的 `:root` 变量在 Shadow DOM 内已被改成 `:host`，不会外泄。

## 六大板块（顺序与 id 固定）

| 序号 | id | 标题 | 职责 |
|------|-----|------|------|
| 01 | `stage-sec` | 3D 结构透视台 | iframe / Shadow DOM 控制台 + 全屏入口 + 5 格状态预览图 |
| 02 | `gallery-sec` | 多角度图集 | 摄影类图，灯箱放大 |
| 03 | `spec-sec` | 性能参数 | 6 张左右参数卡 |
| 04 | `variant-sec` | 公开型号谱系 | 按技术状态/批次分档 |
| 05 | `combat-sec` | 实战与任务表现 | 「先说结论」+ 任务记录列表 |
| 06 | `timeline-sec` | 发展历程 | 关键时间节点 |

02 / 04 / 06 区带 `style="background: var(--bg2)"` 做交替底色。板块标题文字可按品类微调（见 `equipment-catalog.md`），但**顺序与 id 不变**，导航链接与 `verify.py` 的板块计数依赖它们。

## 组件 class 速查

| class | 用途 | 关键约束 |
|-------|------|----------|
| `.chip` | Hero 数据条 | `<b>` 是数值，后面跟标签；5 个左右 |
| `.g-item.wide` / `.tall` | 图库格 | wide 跨 3 列 16:9，tall 跨 2 列 4:3；配 `data-cap` 供灯箱用 |
| `.cut-item` | 01 区 5 格预览 | 固定 5 项，`data-cap` 是放大后的说明 |
| `.spec-card` / `.spec-row` | 参数卡 | `.v` 里可用 `<em>` 做补充说明 |
| `.v-card` / `.v-tag.alt` | 型号卡 | `alt` 用于早期/验证阶段 |
| `.combat-main` / `.c-item` | 05 区 | `main` 段落允许 `<b>`；`alert` 是口径说明 |
| `.t-item` | 时间线 | `year` 用等宽字体 |
| `#lightbox` | 灯箱 | 脚本自动绑定 `.g-item, .cut-item` |

响应式断点：`760px` 隐藏导航链接，`900px` 折叠 05 区双列与 5 格预览条，`860px` 图库改双列。

## 图片命名规范

| 类型 | 推荐文件名 | 来源 |
|------|-----------|------|
| Hero | `hero.jpg`（或 `feature.jpg`、`formation.png`） | 真实实拍照片，16:9，主体偏上 |
| 摄影类 | 语义化命名，如 `side.jpg` `front-quarter.jpg` `formation.jpg` `airshow.jpg` `cockpit.jpg`；早期站点为 `.png` | 真实实拍照片（Wikimedia Commons），从 `images/real/` 挑选后按语义重命名，不用 Commons 自动长文件名 |
| 结构类 | `teardown-preview.png` `struct-closed.png` `struct-bay.png` `struct-section.png` `struct-orbit.png` | teardown 审片静帧复制 |

图库**不放 AI 生成图，也不放 3D 渲染冒充实拍**。每张实拍图的 `full` 字段写清拍摄背景与 Commons 原始文件名（格式见 `f22-site/equipment.json`）。

`scaffold.py` 会按配置生成 `images/README.md` 清单；`verify.py --no-browser` 会核对所有 `images/*` 引用是否存在。图片数量可按需增减（现有站点 6–38 张），但 `stage.cuts` 固定 5 项对应 01 区 5 格 CSS 网格。

## equipment.json 字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 站点/sim 目录名，如 `j35`、`fujian` |
| `title` / `navMark` / `navLabel` | string | 页面标题、导航徽标（2–4 字）、导航文字 |
| `heroImage` | string | Hero 背景文件名 |
| `hero` | object | `tag`（英文代号行）、`name`、`en`、`sub`、`stats[{v,k}]` |
| `stage` | object | `title`（iframe title）、`desc`、`cuts[{file,cap,desc}]` × 5 |
| `gallery` | object | `desc`、`items[{file,cap,sub,alt,size,full?}]` |
| `specs` | object | `desc`、`cards[{title,rows[{k,v}]}]` |
| `variants` | object | `desc`、`cards[{tag,alt,title,desc,meta[]}]` |
| `combat` | object | `desc`、`main[]`（允许 `<b>`）、`alert`、`items[{year,title,desc}]` |
| `timeline` | object | `desc`、`items[{year,title,desc}]` |
| `footerLeft` / `footerNote` | string | 页脚左侧与免责声明 |

约定：
- 下划线开头的键（如 `_note`）被脚手架忽略，可当注释用。
- 文本字段允许简单 HTML（`<b>` / `<em>`），但**不要写未转义的 `<` 或 `&`**。
- `size` 只能是 `wide` / `tall`。
- 数值、年份、型号一律来自公开资料；示例配置里的歼-20 数据只作结构示范，**禁止沿用**。

## 文案口径（硬性）

1. **实战/任务表现**：先给明确结论。无实战战果就直说「无公开实战记录」，再列战备值班、演训、公开接触等任务记录；只采信官方公开发布与权威媒体，不写网络传言。
2. **型号谱系**：按公开技术状态分档，不推测未公开改型。
3. **参数**：只写公开资料可查的值；查不到写「公开资料未披露」，不编造。
4. **免责声明**：页脚 + README + `images/README.md` 都要保留「图集为公开实拍照片，版权归原作者与发布机构 / 3D 为科普示意 / 参数整理自公开资料 / 仅供爱好者交流」。
5. 涉密或敏感装备（导弹、航母内部系统）不画、不写未公开的内部构造细节。

## 依赖与运行

零构建、零 CDN、零外部依赖：原生 HTML/CSS/JS，图片读 `images/`，3D 控制台内联或本地 `teardown.html`。本地预览用 HTTP 服务：

```bash
python -m http.server 8080 --directory <site-dir>
```

`file://` 直接打开对 iframe 限制较严，融合成单文件版后可离线双击打开。
