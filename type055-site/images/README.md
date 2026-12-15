# 055 型驱逐舰 · 万吨大驱展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
摄影类图片由 AI 生成示意图；结构类图片由 teardown 控制台的审片静帧复制而来。

## Hero 大图

- `formation.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `side.png` — 单舰航行（SIDE PROFILE · 航行状态），布局 `wide`
- `front.png` — 正面舰艏（FRONT VIEW · 舰艏主炮），布局 `wide`
- `top.png` — 俯视甲板（TOP VIEW · 垂发布局），布局 `tall`
- `vls.png` — 垂发单元（VLS · 巧克力发射井），布局 `tall`
- `mast.png` — 一体化桅杆（INTEGRATED MAST · 双波段雷达），布局 `wide`
- `formation.png` — 编队航行（FORMATION · 航母编队护航），布局 `wide`

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 完整外形（隐身舰体 · 完整外形）
- `struct-bay.png` — 垂发单元（通用垂直发射系统 · 透视模式）
- `struct-section.png` — 舰体剖视（舰体剖面 · 公开外形示意）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全舰检视）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片为 AI 生成示意图，非官方资料图；README 与页脚必须保留免责声明。
