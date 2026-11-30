# 歼-15 飞鲨 · 展示台 · 图片素材清单

共 23 张 PNG，全部在 `images/` 目录，文件名与 `equipment.json` 完全一致。

## Hero 大图（首屏背景）

- `formation.png` — 双机编队，AI 生成摄影示意图（16:9，主体偏上，底部留渐变空间）

## 图库（02 区，18 张，AI 生成摄影示意图）

- `side.png` — 侧面轮廓（SIDE PROFILE · 停机坪），`wide`
- `front.png` — 正面视角（FRONT VIEW · 双发进气道），`wide`
- `top.png` — 顶部俯视（TOP VIEW · 翼面布局），`tall`
- `flight.png` — 高空巡航（IN FLIGHT · 金色时刻），`tall`
- `ski-jump.png` — 滑跃起飞（SKI-JUMP · 辽宁舰甲板），`wide`
- `arrest.png` — 拦阻着舰（ARRESTED LANDING · 尾钩），`wide`
- `fold-wing.png` — 机翼折叠（FOLDED WING · 舰上停放），`tall`
- `cockpit.png` — 座舱细节（COCKPIT · 航电座舱），`tall`
- `weapons.png` — 武器挂载（STORE POINTS · 12 个外挂点），`wide`
- `buddy-refuel.png` — 伙伴加油（BUDDY REFUELING · 加油吊舱），`wide`
- `deck.png` — 甲板调度（FLIGHT DECK · 甲板作业），`tall`
- `tailhook.png` — 着舰装置（TAILHOOK · 尾钩特写），`tall`
- `formation.png` — 双机编队（FORMATION · 飞鲨编队），`wide`（与 Hero 同图）
- `airshow.png` — 航展通场（AIRSHOW · 珠海航展），`wide`
- `j15t.png` — 歼-15T（CATAPULT VARIANT · 弹射型），`tall`
- `j15d.png` — 歼-15D（ELECTRONIC WARFARE · 电子战型），`tall`
- `night.png` — 夜航作业（NIGHT OPS · 远海训练），`wide`
- `engine.png` — 动力尾喷（ENGINE · 大推力尾喷），`wide`

## 结构透视台预览（01 区，5 张，3D 控制台真实静帧）

由 `_capture_structs.py` 从 `teardown.html` 截取，改 3D 外形后需重新截取：

- `teardown-preview.png` — 整机示意（等轴视角）
- `struct-closed.png` — 闭合构型（侧视）
- `struct-bay.png` — 武器挂载（拆解状态）
- `struct-section.png` — 动力透视（后视）
- `struct-orbit.png` — 环绕检视（俯视）

## 核对

用 `python <skill>/scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片为 AI 生成示意图，非官方资料图；README 与页脚必须保留免责声明。
