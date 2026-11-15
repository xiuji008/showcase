# 辽宁舰 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
摄影类图片由 AI 生成示意图；结构类图片由 teardown 控制台的审片静帧复制而来。

## Hero 大图

- `hero.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `overview.png` — 全甲板俯视（TOP DECK · 滑跃起飞 / 斜角降落区），布局 `wide`
- `formation.png` — 编队远海航行（TASK GROUP · 远海训练航渡），布局 `wide`
- `bow.png` — 舰艏滑跃甲板（SKI-JUMP · 14° 级上翘甲板），布局 `tall`
- `island.png` — 右舷舰岛（ISLAND · 舰桥与桅杆），布局 `tall`
- `stern.png` — 舰艉阻拦区（LANDING AREA · 阻拦索），布局 `tall`
- `launch.png` — 歼-15 滑跃起飞（LAUNCH · 舰载战斗机放飞），布局 `wide`
- `recovery.png` — 歼-15 阻拦着舰（RECOVERY · 尾钩挂索），布局 `wide`
- `deckcrew.png` — 甲板调度作业（DECK CREW · 起飞助理与保障），布局 `tall`
- `elevator.png` — 升降机与机库口（ELEVATOR · 甲板—机库转运），布局 `tall`
- `closeup.png` — 舰体与机库口（HULL DETAIL · 舷侧与开口），布局 `tall`
- `deckpark.png` — 歼-15 甲板列阵（DECK PARK · 24 架公开画面），布局 `wide`
- `bluewater.png` — 远海训练破浪（BLUE WATER · 大风浪航渡），布局 `wide`
- `livefire.png` — 实弹射击训练（LIVE FIRE · 首次实弹射击课目），布局 `tall`
- `nightops.png` — 夜航起降作业（NIGHT OPS · 全天候起降），布局 `tall`
- `replenish.png` — 海上补给（RAS · 编队伴随补给），布局 `tall`
- `exercise.png` — 编队对抗演练（FORCE-ON-FORCE · 综合攻防），布局 `wide`
- `parade.png` — 南海海上阅兵（FLEET REVIEW · 2018.04），布局 `wide`
- `airwing.png` — 歼-15 空中编队（AIR WING · 舰载机编队通场），布局 `tall`
- `escort.png` — 护航舰艇同框（ESCORTS · 驱护舰伴随），布局 `tall`
- `hongkong.png` — 香港开放日（OPEN DAY · 2017.07），布局 `tall`

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 闭合构型（外形闭合 · 滑跃甲板与舰岛）
- `struct-bay.png` — 机库开启（机库与升降机开启 · 透视模式）
- `struct-section.png` — 甲板剖视（飞行甲板剖视 · 标线与站位）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全舰检视）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
摄影类 21 张全部为 AI 生成示意图（1536×1024），生成工具自带的右下角水印已统一抹除；
结构类 5 张来自 3D 控制台的审片静帧，可复现，命令见 `../TEARDOWN.md`。

## 免责声明

- 页面摄影图为 **AI 生成示意图**，不是真实官方影像，也不是任何真实战例画面；辽宁舰**无公开实战记录**，图库中的演训场景只对应官方公开报道过的训练课目类型。
- 3D 结构透视模型为**公开资料科普示意**，内部舱室、机库、动力舱不代表真实舰艇构造，不含未公开信息。
- 参数与沿革信息整理自官方公开发布与权威媒体报道，未公开项目标注「公开资料未披露」。
- 全部素材**仅供爱好者交流参考**，不得作为工程资料或事实影像引用。页脚与 `../README.md` 保留同一免责声明。
