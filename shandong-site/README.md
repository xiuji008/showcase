# 山东舰 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。

## 目录

```
├── index.html                  站点页面（单文件融合版：内嵌 3D 控制台，可离线双击打开）
├── index.iframe.backup.html    iframe 版备份（01 区以 iframe 引用 teardown.html）
├── equipment.json              内容配置，改完重跑 scaffold.py --force 即可刷新页面
├── teardown.html               独立 3D 结构透视控制台入口（teardown skill 产出）
├── TEARDOWN.md                 3D 模型来源、sim 源码与复现说明
└── images/                     图片素材（AI 生成摄影图 + 3D 结构静帧），清单见 images/README.md
```

## 运行

`index.html` 为单文件融合版（3D 控制台经 Shadow DOM 内联），**直接双击即可离线打开**；
图片为相对路径引用，如需完整体验也可起本地服务：

```bash
python -m http.server 8080
# 访问 http://localhost:8080
```

3D sim 源码位于工作区 `shandong-sim/`，改内容请改源码后重新 build → verify → fuse，
不要直接编辑融合后的 `index.html`。

## 免责声明

页面图片为 AI 生成示意图，3D 结构透视模型为公开资料科普示意（不含未公开内部结构），参数与信息整理自公开资料，仅供爱好者交流参考
