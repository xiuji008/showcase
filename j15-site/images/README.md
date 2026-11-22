# 歼-15 飞鲨 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
当前图片为纯代码生成的 SVG 示意图（含歼-15 三翼面剪影、视角标签与说明），非真实照片。可用同名的真实照片替换，并同步把 index.html 中 .svg 引用改为对应扩展名。

## Hero 大图

- `formation.svg` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `side.svg` — 侧面轮廓（SIDE PROFILE · 停机坪），布局 `wide`
- `front.svg` — 正面视角（FRONT VIEW · 双发进气道），布局 `wide`
- `top.svg` — 顶部俯视（TOP VIEW · 翼面布局），布局 `tall`
- `flight.svg` — 高空巡航（IN FLIGHT · 金色时刻），布局 `tall`
- `ski-jump.svg` — 滑跃起飞（SKI-JUMP · 辽宁舰甲板），布局 `wide`
- `arrest.svg` — 拦阻着舰（ARRESTED LANDING · 尾钩），布局 `wide`
- `fold-wing.svg` — 机翼折叠（FOLDED WING · 舰上停放），布局 `tall`
- `cockpit.svg` — 座舱细节（COCKPIT · 航电座舱），布局 `tall`
- `weapons.svg` — 武器挂载（STORE POINTS · 12 个外挂点），布局 `wide`
- `buddy-refuel.svg` — 伙伴加油（BUDDY REFUELING · 加油吊舱），布局 `wide`
- `deck.svg` — 甲板调度（FLIGHT DECK · 甲板作业），布局 `tall`
- `tailhook.svg` — 着舰装置（TAILHOOK · 尾钩特写），布局 `tall`
- `formation.svg` — 双机编队（FORMATION · 飞鲨编队），布局 `wide`
- `airshow.svg` — 航展通场（AIRSHOW · 珠海航展），布局 `wide`
- `j15t.svg` — 歼-15T（CATAPULT VARIANT · 弹射型），布局 `tall`
- `j15d.svg` — 歼-15D（ELECTRONIC WARFARE · 电子战型），布局 `tall`
- `night.svg` — 夜航作业（NIGHT OPS · 远海训练），布局 `wide`
- `engine.svg` — 动力尾喷（ENGINE · 大推力尾喷），布局 `wide`

## 结构透视台预览（01 区）

- `teardown-preview.svg` — 整机示意（歼-15 飞鲨 · 结构透视总览）
- `struct-closed.svg` — 闭合构型（常规气动布局 · 飞行状态）
- `struct-bay.svg` — 武器挂载（多外挂点 · 对海对空武器）
- `struct-section.svg` — 动力透视（双发与大推力尾喷示意）
- `struct-orbit.svg` — 环绕检视（舰载构型 · 全机环绕）

## 核对

生成完成后用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全。
页面图片为 AI 生成示意图，非官方资料图；README 与页脚必须保留免责声明。
