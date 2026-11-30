# 歼-15 飞鲨 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。亮色主题，六大板块 + 可交互 3D 结构透视台。**单文件融合版**：`index.html` 已内嵌 3D 控制台（Shadow DOM 隔离），双击即可离线打开，无 iframe、无需联网。

## 目录

```
├── index.html              站点页面（融合版，719 KB，含内嵌 3D 控制台）
├── index.iframe.backup.html 融合前的 iframe 版备份（改内容时先用它还原）
├── equipment.json          内容配置（改完重跑 scaffold + _fuse 刷新）
├── teardown.html           独立 3D 结构透视台（three.js 自建，可单独打开）
├── teardown.tpl.html       3D 页面模板（改 3D 内容改这里，再重新内联 three.js）
├── three.min.js            three.js 库（用于重新内联）
├── _fuse.py                定制融合脚本（IIFE 结构 → Shadow DOM 单文件）
├── _capture_structs.py     从 3D 控制台截取 5 张结构静帧的脚本
├── gen_svg.py              历史遗留：早期 SVG 占位图生成脚本（现已不用）
├── images/                 23 张 PNG（18 张图库 + Hero + 5 张结构静帧）
│   └── README.md           图片清单
└── _verify/                验收截图（first-screen / stage / fullscreen）
```

## 六大板块

| 序号 | id | 标题 |
|------|-----|------|
| 01 | `stage-sec` | 3D 结构透视台（Shadow DOM 内嵌控制台） |
| 02 | `gallery-sec` | 多角度图集（18 张 AI 摄影示意图） |
| 03 | `spec-sec` | 性能参数（6 张卡片） |
| 04 | `variant-sec` | 公开型号谱系（歼-15 / 15T / 15D） |
| 05 | `combat-sec` | 实战与任务表现 |
| 06 | `timeline-sec` | 发展历程 |

## 运行

直接双击 `index.html` 即可离线打开（推荐）。或起本地服务：

```bash
python -m http.server 8080
# 访问 http://localhost:8080
```

## 修改与重新构建

页面内容**一律改 `equipment.json`**，不要直接编辑融合后的 `index.html`（它是构建产物）。改完按以下顺序刷新：

```bash
# 1) 还原 iframe 版并用新配置重新生成（会把备份写回 index.iframe.backup.html）
cp equipment.json /tmp/j15.json
python <skill>/scripts/scaffold.py --config /tmp/j15.json --out . --force

# 2) 重新内联 three.js 生成独立 teardown.html（若改过 teardown.tpl.html）
python -c "import io;t=io.open('teardown.tpl.html',encoding='utf-8').read();l=io.open('three.min.js',encoding='utf-8').read();io.open('teardown.html','w',encoding='utf-8').write(t.replace('/*__INLINE_THREE_JS__*/',l))"

# 3) 重新截取 5 张结构静帧（若改过 3D 外形/视角）
python _capture_structs.py

# 4) 融合成单文件
python _fuse.py

# 5) 验收
python <skill>/scripts/verify.py --site .
```

> `scaffold.py --force` 会重置 `README.md` 与 `images/README.md`，重跑后把本文件恢复即可。

## 3D 结构透视台

- three.js 程序化建模，含机头雷达罩、座舱盖、鸭翼、主翼与折叠段、水平尾翼、双垂尾、两侧进气道、双发尾喷、拦阻尾钩、起落架、武器挂载共 11 个子系统。
- 交互：拖拽旋转、滚轮缩放、5 种预设视角、部件高亮、拆解滑块、自动旋转、标注开关。
- 快捷键：`空格` 暂停旋转，`H` 隐藏界面，`R` 重置视角（仅在控制台内悬停/全屏时响应，不抢主站按键）。
- 座舱盖为半透明气泡式造型；01 区下方 5 张预览图为控制台真实静帧（非示意图）。

## 图片

- 18 张图库图 + 1 张 Hero 为 AI 生成摄影示意图，文件名见 `images/README.md`。
- 5 张结构图为 3D 控制台截帧，由 `_capture_structs.py` 生成。
- 若要换真实照片：按 `images/README.md` 的文件名放同名 `.png` 即可。

## 参数口径

主要尺寸/性能按官方公开发布口径：机长 22.28 m、翼展 15 m、机高 5.92 m、最大起飞重量 32.5 t、最大速度 Ma 2.4、实用升限 20,000 m、航程 3500 km、12 个外挂点。多来源有出入处（如 21.2 m / Ma 2.17 / 3000 km 等旧口径）已在页面标注说明。

## 免责声明

页面图片为 AI 生成示意图，3D 结构透视模型为公开资料科普示意，参数与型号信息整理自公开资料，仅供爱好者交流参考。歼-15 无公开实战战果记录，不采信网络传言。
