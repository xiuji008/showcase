# 福建舰 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
摄影类图片由 AI 生成示意图；结构类图片由 teardown 控制台的审片静帧复制而来。

## Hero 大图

- `formation.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `side.png` — 舷侧全景（SIDE PROFILE · 平直通长甲板），布局 `wide`
- `deck-top.png` — 俯视全甲板（TOP VIEW · 三条弹射轨道），布局 `wide`
- `island.png` — 一体化舰岛（ISLAND SUPERSTRUCTURE · 右舷），布局 `tall`
- `catapult.png` — 弹射器工位（CATAPULT STATION · 电磁弹射轨道），布局 `wide`
- `j35.png` — 歼-35 甲板停放（J-35 ON DECK · 隐身舰载机），布局 `tall`
- `kj600.png` — 空警-600 起飞（KJ-600 LAUNCH · 固定翼预警机弹射），布局 `wide`
- `j15t.png` — 歼-15T 甲板调度（J-15T ON DECK · 弹射型舰载战斗机），布局 `tall`
- `seatrial.png` — 海试航拍（SEA TRIALS · 高速航行），布局 `wide`
- `formation.png` — 航母编队（CARRIER STRIKE GROUP · 远海编队），布局 `wide`
- `elevator.png` — 升降机与甲板作业（DECK ELEVATOR · 舰载机转运），布局 `wide`
- `launch.png` — 下水舾装（LAUNCH & OUTFITTING · 江南造船厂），布局 `tall`

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 闭合构型（外形闭合 · 航行构型）
- `struct-bay.png` — 甲板细节（弹射轨道 · 甲板作业面）
- `struct-section.png` — 纵向剖视（纵向剖视 · 舰体结构）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全舰检视）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片为 AI 生成示意图，非官方资料图；README 与页脚必须保留免责声明。
