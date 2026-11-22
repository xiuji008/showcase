# 歼-15 飞鲨 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。亮色主题，六大板块 + 可交互 3D 结构透视台。

## 目录

```
├── index.html          站点页面（6 大板块，01 区 iframe 嵌入 3D 控制台）
├── equipment.json      内容配置，改完重跑 scaffold.py 即可刷新页面
├── teardown.html       3D 结构透视台（three.js 自建，自包含可离线打开，689KB）
├── teardown.tpl.html   3D 页面模板（改 3D 内容改这里，再重新内联 three.js）
├── three.min.js        three.js r160 库（用于重新内联）
├── gen_svg.py          图片示意图生成脚本（纯 Python，零依赖）
├── images/             23 张 SVG 示意图，清单见 images/README.md
└── j15.json            源配置（工作区上级目录）
```

## 六大板块

| 序号 | id | 标题 |
|------|-----|------|
| 01 | `stage-sec` | 3D 结构透视台（iframe 嵌入 teardown.html） |
| 02 | `gallery-sec` | 多角度图集（18 张） |
| 03 | `spec-sec` | 性能参数（6 张卡片） |
| 04 | `variant-sec` | 公开型号谱系（歼-15 / 15T / 15D） |
| 05 | `combat-sec` | 实战与任务表现 |
| 06 | `timeline-sec` | 发展历程 |

## 运行

```bash
python -m http.server 8080
# 访问 http://localhost:8080
```

`file://` 双击打开也可，01 区 iframe 加载同目录的 `teardown.html`。

## 3D 结构透视台

- 由 three.js 程序化建模，含机身、鸭翼、主翼与折叠段、水平尾翼、双垂尾、双发尾喷、尾钩、起落架、武器挂载等 11 个子系统。
- 交互：拖拽旋转、滚轮缩放、5 种预设视角、部件高亮、拆解滑块、自动旋转、标注开关。
- 快捷键：`空格` 暂停旋转，`H` 隐藏界面，`R` 重置视角。
- 修改 3D 内容：编辑 `teardown.tpl.html`，再重新内联 three.js 生成 `teardown.html`：

```bash
python -c "import io; t=io.open('teardown.tpl.html',encoding='utf-8').read(); l=io.open('three.min.js',encoding='utf-8').read(); io.open('teardown.html','w',encoding='utf-8').write(t.replace('/*__INLINE_THREE_JS__*/',l))"
```

## 图片替换

当前 `images/` 下为纯代码生成的 SVG 示意图。若要用真实照片替换：按 `images/README.md` 的文件名放同名文件，并把 `index.html` 中 `images/xxx.svg` 改为实际扩展名（如 `.jpg`）。

## 免责声明

* 页面图片为 AI / 代码生成示意图，3D 结构透视模型为公开资料科普示意，参数与型号信息整理自公开资料，仅供爱好者交流参考。无公开实战战果记录，不采信网络传言。
