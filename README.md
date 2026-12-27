# showcase · 装备展示台

军事爱好者系列展示台仓库。每个装备一个独立目录（`<型号>-site/`），纯静态单页、全部资源本地存放，双击 `index.html` 即可离线浏览；仓库根目录的聚合页 `index.html` 汇总了全部入口，并通过 GitHub Pages 发布。

- 聚合页：仓库根目录 [`index.html`](./index.html)
- 在线地址：启用 GitHub Pages 后为 `https://<用户名>.github.io/showcase/`

## 展示台一览

| 类别 | 展示台 | 目录 | 3D 透视台 |
| --- | --- | --- | --- |
| 战斗机 | 歼-10 猛龙 | [`j10-site/`](./j10-site/) | 有 |
| 战斗机 | 歼-15 飞鲨 | [`j15-site/`](./j15-site/) | 有 |
| 战斗机 | 歼-20 威龙 | [`j20-site/`](./j20-site/) | 有 |
| 战斗机 | 歼-35 云龙 | [`j35-site/`](./j35-site/) | 有 |
| 战斗机 | F-22 猛禽 | [`f22-site/`](./f22-site/) | 有 |
| 战斗机 | F-35 闪电 II | [`f35-site/`](./f35-site/) | 有 |
| 战斗机 | 苏-30 侧卫 | [`su30-site/`](./su30-site/) | 有 |
| 战斗机 | 苏-35 侧卫-E | [`su35-site/`](./su35-site/) | 有 |
| 战斗机 | 苏-57 | [`su57-site/`](./su57-site/) | 有 |
| 轰炸机 · 运输机 | 图-160 白天鹅 | [`tu160-site/`](./tu160-site/) | 有 |
| 轰炸机 · 运输机 | 运-20 鲲鹏 | [`y20-site/`](./y20-site/) | 有 |
| 航空母舰 | 辽宁舰 | [`liaoning-site/`](./liaoning-site/) | 有 |
| 航空母舰 | 山东舰 | [`shandong-site/`](./shandong-site/) | 有 |
| 航空母舰 | 福建舰 | [`fujian-site/`](./fujian-site/) | 有 |
| 航空母舰 | 尼米兹级 | [`nimitz-site/`](./nimitz-site/) | 无 |
| 航空母舰 | 福特级 | [`ford-site/`](./ford-site/) | 有 |
| 水面舰艇 | 055 型驱逐舰 | [`type055-site/`](./type055-site/) | 有 |

每个展示台通常包含六大板块：Hero 首屏、01 3D 结构透视台、02 多角度图集、03 性能参数、04 型号谱系、05 实战 / 任务表现、06 发展历程。各站的详细说明见其目录下的 `README.md`，3D 控制台的来源与复现链路见 `TEARDOWN.md`。

## 目录结构

```
showcase/
├── index.html               # 聚合页：全部展示台入口，支持按类别 / 国家筛选与搜索
├── assets/thumbs/           # 聚合页卡片缩略图（由各站 Hero 图裁切生成，约 0.4 MB）
├── .github/workflows/pages.yml  # GitHub Pages 自动发布工作流
└── <型号>-site/             # 每个装备一个独立站点，如 f22-site/
    ├── index.html           # 最终交付：单文件站点（3D 控制台已融合，离线可开）
    ├── teardown.html        # 3D 控制台独立入口
    ├── images/              # 页面引用的全部图片 + README.md 逐张来源清单
    ├── equipment.json       # 内容配置（文案、参数、图集）
    ├── <型号>-sim/          # 3D 控制台源码
    ├── teardown-out/        # 3D 构建产物与审片截图
    └── _work/               # 图片采集脚本与日志
```

## 本地预览

直接双击根目录的 `index.html` 即可；也可以起一个本地静态服务：

```bash
python -m http.server 8080
# 打开 http://localhost:8080/
```

## 部署到 GitHub Pages

发布由 `.github/workflows/pages.yml` 完成：推送到 `main` / `master` 后，工作流只把聚合页、`assets/` 以及每个 `<型号>-site/` 下的 `index.html`、`teardown.html`、`images/`（及本地 `three.min.js`）原样上传，不带 `_work/`、`teardown-out/`、`*-sim/` 等源码与中间产物。所有链接均为相对路径，因此无需配置站点子路径。

首次启用步骤：

1. 在 GitHub 新建仓库（如 `showcase`），并把本地仓库推送上去（当前 `origin` 指向 Codeup，可另加一个远程）：

   ```bash
   git remote add github git@github.com:<用户名>/showcase.git
   git push github master
   ```

2. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
3. 推送后 Actions 自动运行，完成后在 `https://<用户名>.github.io/showcase/` 访问；也可以在 Actions 页面手动触发（`workflow_dispatch`）。

注意事项：

- 发布体积约 430 MB（主要是各站实拍图），单次部署上传需要几分钟；GitHub 单次部署上限 1 GB，单个文件上限 100 MB，当前仓库均满足。
- 若发布后访问 404，先确认 Settings 中 Source 已选为 GitHub Actions，且最新一次 Actions 运行成功。

## 新增一个展示台

1. 以任一现有站点为模板新建 `<型号>-site/`，保证 `index.html`、`images/` 就位（可选 `teardown.html`）。
2. 在根目录 `index.html` 的 `SITES` 数组中追加一条，并在 `assets/thumbs/` 放一张同名缩略图（建议 720×450 WebP）。
3. 在本文件「展示台一览」表格中补一行，提交并推送即可自动发布。

## 免责声明

图集为公开实拍照片，版权归原摄影者与原发布机构所有（多数为各国军方公开影像，经 Wikimedia Commons 收录）；3D 控制台为科普示意（公开外形与通用机构，非工程图纸）；参数与文字整理自公开资料，仅供爱好者交流参考，与任何官方机构无关。
