# 歼-10 猛龙 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。亮色主题，6 大板块，内嵌可离线运行、可拆解的 3D 结构透视控制台。

## 目录

```
├── index.html                  站点页面（融合版：Shadow DOM 内嵌 3D 控制台，无 iframe）
├── index.iframe.backup.html    融合前的 iframe 版备份
├── equipment.json              内容配置，改完重跑 scaffold.py --force 刷新页面
├── teardown.html               3D 结构透视控制台独立入口（可单独打开）
├── TEARDOWN.md                 3D 模型来源、源码结构与复现命令
├── j10-sim/                    3D sim 源码（kin / airframe / stage / console / main + build.py）
├── teardown-out/               3D 构建产物 dist/ 与审片截图 check/
└── images/                     15 张图片素材（含 3 张航展实拍），清单见 images/README.md
```

## 六大板块

| 序号 | id | 内容 |
|------|----|------|
| 01 | `stage-sec` | 3D 结构透视台 + 全屏入口 + 5 格状态预览 |
| 02 | `gallery-sec` | 多角度图集（侧面 / 正面 / 俯视 / 飞行 / 座舱 / 鸭翼）+ 3 张第十六届珠海航展歼-10 实拍，灯箱放大 |
| 03 | `spec-sec` | 性能参数（尺寸 / 飞行 / 动力 / 航电 / 身份 / 气动 6 张卡） |
| 04 | `variant-sec` | 公开型号谱系（原型 / A / S / B·C / CE） |
| 05 | `combat-sec` | 官方公开的实战与任务表现（含 2025 歼-10CE 实战战果） |
| 06 | `timeline-sec` | 1998 首飞 → 2025 实战战果的 8 个关键节点 |

## 运行

融合版可直接双击 `index.html` 离线打开。若用本地服务：

```bash
python -m http.server 8080 --directory j10-site
# 访问 http://localhost:8080
```

## 3D 交互

左侧点选 10 个子系统单独查看；底部滑块调节拆解程度与鸭翼偏转，切换 6 个视角与实体/透视/剖面模式；45 秒自动导览，任何操作接管、静默 25 秒归还。空格暂停、1-6 切换视角、ESC 退出全屏。详见 `TEARDOWN.md`。

## 数据口径

参数、型号与时间节点整理自央视网、中国军网、国家国防科技工业局等公开权威资料；查不到的字段不臆测。实战表现以官方通报为准，不采信网络传言。

## 免责声明

页面图片全部为真实实拍照片，版权归原摄影者与原发布机构：12 张来自 Wikimedia Commons，3 张航展图源自中国军网（www.81.cn，第十六届中国航展官方图，带来源水印）；逐张来源见 `images/README.md`。全站无 AI 生成图。3D 结构透视模型为公开资料科普示意，参数与型号信息整理自公开资料，仅供爱好者交流参考。
