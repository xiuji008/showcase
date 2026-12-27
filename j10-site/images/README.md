# 歼-10 猛龙 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
**全站无 AI 生成图。** 摄影类图片全部为真实实拍照片：12 张来自 Wikimedia Commons（版权归原摄影者，许可见各文件页），3 张来自中国军网（www.81.cn）官方图；结构类图片由 3D 结构透视台的审片静帧复制而来，属 3D 科普示意，仅用于 01 区。

实拍图原始下载件与来源凭证：`images/real/rNN.jpg`、`_work/photos.json`（逐张记录 Commons 标题、缩略图地址与文件页）。

## Hero 大图

| 文件名 | 来源 | 说明 |
| --- | --- | --- |
| `hero.jpg` | Wikimedia Commons · `Chengdu J-10 - 殲-10.jpg` | 空中侧面飞行照，16:9 构图，主体居中 |

## 图库（02 区）

| 文件名 | 中文标题 | 布局 | 来源 / Commons 原始文件名 |
| --- | --- | --- | --- |
| `side-profile.jpg` | 侧面轮廓 · 歼-10A 放下起落架 | wide | Commons · `Chengdu J10A, China - Air Force JP7674204.jpg` |
| `front-view.jpg` | 正面视角 · 歼-10A 进近 | wide | Commons · `Chengdu J10A, China - Air Force JP7674205.jpg` |
| `underside.jpg` | 机腹仰视 · 莫斯科航展四机编队 | tall | Commons · `Chengdu J-10 at the MAKS-2013 (05).jpg` |
| `in-flight.jpg` | 起飞爬升 · 长春航空展 2023 | tall | Commons · `J-10 AUG01 09 taking off at CCAS2023 (20230724104603).jpg` |
| `ground-display.jpg` | 地面静态展示 · 歼-10C 2025 | tall | Commons · `J-10C 20250921.jpg` |
| `cockpit.jpg` | 座舱与前机身 · 歼-10SY 表演机 | wide | Commons · `Chengdu J-10SY.jpg` |
| `formation.jpg` | 六机三角编队 · 八一飞行表演队 2010 | wide | Commons · `中国空军八一飞行表演队 六机三角编队 2010.jpg` |
| `parade-formation.jpg` | 国庆 70 周年阅兵梯队 2019 | wide | Commons · `Starting aerial formation of PRC70 Parade (20191001112358).jpg` |
| `singapore-airshow.jpg` | 新加坡航展飞行表演 2020 | wide | Commons · `August 1st Singapore Air Show 2020.jpg` |
| `zhuhai-2026-1.jpg` | 第十六届珠海航展 · 六机彩烟通场 | wide | 中国军网（www.81.cn，2026.12，记者孙智英等摄） |
| `zhuhai-2026-2.jpg` | 第十六届珠海航展 · 编队拉彩烟飞越静态展区 | wide | 中国军网（www.81.cn，2026.12，记者孙智英等摄） |
| `zhuhai-2026-3.jpg` | 第十六届珠海航展 · 密集编队与运-20 同框 | tall | 中国军网（www.81.cn，2026.12，记者孙智英等摄） |

Commons 文件页：`https://commons.wikimedia.org/wiki/File:<原始文件名>`（空格换成下划线）。

## 结构透视台预览（01 区，3D 审片静帧）

- `teardown-preview.png` — 整体界面
- `struct-closed.png` — 闭合构型
- `struct-bay.png` — 进气道检视（透视模式）
- `struct-section.png` — 结构剖视（剖视模式）
- `struct-orbit.png` — 环绕检视

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片均为真实实拍照片，版权归原摄影者与原发布机构所有；README 与页脚必须保留免责声明。
