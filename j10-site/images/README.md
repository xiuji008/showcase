# 歼-10 猛龙 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
摄影类图片由 AI 生成示意图；结构类图片由 teardown 控制台的审片静帧复制而来。

## Hero 大图

- `formation.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `side.png` — 侧面轮廓（SIDE PROFILE · 停机坪状态），布局 `wide`
- `front.png` — 正面视角（FRONT VIEW · 腹部进气道），布局 `wide`
- `top.png` — 顶部俯视（TOP VIEW · 鸭翼三角翼布局），布局 `tall`
- `flight.png` — 高空飞行（IN FLIGHT · 机动爬升），布局 `tall`
- `cockpit.png` — 座舱细节（COCKPIT DETAIL · 气泡座舱盖），布局 `wide`
- `canard.png` — 鸭翼特写（CANARD · 近距耦合前翼），布局 `wide`
- `zhuhai-2026-1.jpg` — 第十六届珠海航展 · 八一表演队歼-10 六机彩烟通场，布局 `wide`
- `zhuhai-2026-2.jpg` — 第十六届珠海航展 · 歼-10 编队拉彩烟飞越静态展区，布局 `wide`
- `zhuhai-2026-3.jpg` — 第十六届珠海航展 · 歼-10 密集编队与运-20 同框，布局 `tall`

> 上述三张航展实拍图源自中国军网（www.81.cn，第十六届中国航展，2026.12，记者孙智英等摄），带官方来源水印，非 AI 生成。

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 闭合构型（鸭翼三角翼 · 完整外形）
- `struct-bay.png` — 进气道检视（腹部进气道 · 透视模式）
- `struct-section.png` — 结构剖视（内部框架 · 剖视模式）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全机检视）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片为 AI 生成示意图，非官方资料图；README 与页脚必须保留免责声明。
