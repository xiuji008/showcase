# 歼-35 云龙 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
摄影类图片由 AI 生成示意图；结构类图片由 teardown 控制台的审片静帧复制而来。

## Hero 大图

- `formation.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `real-flight.jpg` — 空中飞行（官方发布照片 · IN FLIGHT），布局 `wide`
- `real-landing.jpg` — 着陆放伞（官方发布照片 · LANDING），布局 `wide`
- `real-static.jpg` — 航展静态展示（央视新闻 · ZHUHAI 2026），布局 `wide`
- `real-deck-nose.jpg` — 甲板弹射准备（新华社发 · 李唐 摄），布局 `wide`
- `real-deck-lineup.jpg` — 三型舰载机列阵（新华社发 · 李唐 摄），布局 `wide`

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 隐身构型（闭合构型 · 弹舱与起落架收起）
- `struct-bay.png` — 弹舱开启（内置弹舱开启 · 透视模式）
- `struct-section.png` — 顶部剖视（顶部剖视 · 结构示意）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全机检视）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片为 AI 生成示意图，非官方资料图；README 与页脚必须保留免责声明。
