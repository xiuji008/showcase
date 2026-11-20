# 山东舰 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
摄影类图片由 AI 生成示意图；结构类图片由 teardown 控制台的审片静帧复制而来。

## Hero 大图

- `formation.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `side.png` — 右舷侧面（SIDE PROFILE · 海上航行），布局 `wide`
- `bow.png` — 舰艏滑跃甲板（SKI-JUMP BOW · 14 度上翘），布局 `tall`
- `island.png` — 舰岛特写（ISLAND SUPERSTRUCTURE · 右舷舰岛），布局 `wide`
- `top.png` — 俯视全甲板（TOP VIEW · 相当于 2 个足球场），布局 `wide`
- `deck.png` — 甲板调度作业（FLIGHT DECK OPS · 甲板站位），布局 `wide`
- `j15-takeoff.png` — 歼-15 滑跃起飞（J-15 TAKEOFF · 航母 STYLE），布局 `wide`
- `j15-landing.png` — 歼-15 着舰拦阻（ARRESTED LANDING · 尾钩挂索），布局 `wide`
- `j15-deck.png` — 歼-15 甲板列阵（DECK SPOT · 整装列阵），布局 `tall`
- `helo.png` — 舰载直升机作业（NAVAL HELICOPTER · 飞行甲板），布局 `wide`
- `hangar.png` — 舷侧升降机（DECK ELEVATOR · 机库口），布局 `wide`
- `fleet.png` — 航母编队远航（CARRIER STRIKE GROUP · 多舰编队），布局 `wide`
- `formation.png` — 歼-15 双机编队（J-15 PAIR · 飞越母舰），布局 `tall`
- `night.png` — 夜间起降作业（NIGHT OPS · 夜航资质认证），布局 `wide`
- `stern.png` — 舰艉视角（STERN VIEW · 阻拦区），布局 `tall`
- `port.png` — 靠泊军港（IN PORT · 三亚某军港），布局 `wide`
- `hongkong.png` — 访港维港（HONG KONG VISIT · 2025 年 7 月），布局 `wide`
- `dual.png` — 双航母同框（DUAL CARRIER · 辽宁舰同框），布局 `wide`
- `westpac.png` — 远海西太平洋（WESTERN PACIFIC · 远海训练），布局 `wide`
- `bow-wave.png` — 舰艏破浪（BOW WAVE · 劈波斩浪），布局 `tall`

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 闭合构型（外形闭合 · 航行状态）
- `struct-bay.png` — 机库开启（舷侧升降机与机库 · 拆解状态）
- `struct-section.png` — 剖面透视（纵向剖视 · 舰体结构）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全舰检视）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片为 AI 生成示意图，非官方资料图；README 与页脚必须保留免责声明。
