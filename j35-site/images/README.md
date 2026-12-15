# 歼-35 云龙 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
图集实拍照片为官方公开发布的新闻图片（新华社 / 中国军网 / 解放军报 / 央视新闻，含第十六届中国航展 2026-12 现场图），版权归原作者与原发布机构所有，仅供爱好者交流参考；Hero 与 3D 静帧中的示意图由 AI 生成或从 teardown 控制台审片静帧复制而来。

## Hero 大图

- `formation.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

前 5 张为原有存档，均为官方公开发布的实拍照片：

- `real-flight.jpg` — 空中飞行（官方发布照片 · IN FLIGHT），布局 `wide`
- `real-landing.jpg` — 着陆放伞（官方发布照片 · LANDING），布局 `wide`
- `real-static.jpg` — 航展静态展示（央视新闻 · ZHUHAI 2026），布局 `wide`
- `real-deck-nose.jpg` — 甲板弹射准备（新华社发 · 李唐 摄），布局 `wide`
- `real-deck-lineup.jpg` — 三型舰载机列阵（新华社发 · 李唐 摄），布局 `wide`

后 5 张新增自第十六届中国航展（2026-12-07 至 13，珠海）现场实拍，均为官方公开发布、带机构水印的新闻图片，来源新华社 / 中国军网 / 解放军报，版权归原作者与原发布机构所有：

- `zhuhai16-static.jpg` — 真机首次进馆静态展示、观众拍照打卡（新华社），布局 `wide`
- `zhuhai16-lowpass.jpg` — 歼-35A 低空通场，编号 61622（中国军网），布局 `wide`
- `zhuhai16-afterburn.jpg` — 歼-35A 加力飞行、双发尾喷特写（新华社），布局 `wide`
- `zhuhai16-formation.jpg` — 空警-600 / 歼-35 / 歼-15T 三机编队通场（中国军网），布局 `wide`
- `zhuhai16-hall.jpg` — 歼-35A 在 AVIC 展台静态展示全景（解放军报），布局 `wide`

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 隐身构型（闭合构型 · 弹舱与起落架收起）
- `struct-bay.png` — 弹舱开启（内置弹舱开启 · 透视模式）
- `struct-section.png` — 顶部剖视（顶部剖视 · 结构示意）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全机检视）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
图集为官方公开发布的实拍照片、版权归原发布机构所有；Hero 与 3D 静帧含 AI 科普示意图；README 与页脚必须保留免责声明。
