# 歼-35 云龙 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
共 16 张：`formation.png` / `side.png` / `front.png` 为 AI 生成科普示意图；`3d-*.png` 与 `struct-*.png` / `teardown-preview.png` 为本地 3D 控制台渲染静帧。全部为示意图，非官方资料照片。

## Hero 大图

- `formation.png` — 首屏背景（建议 16:9，画面主体偏上，底部留出渐变空间）

## 图库（02 区）

- `formation.png` — 双机编队（AI 示意图 · FORMATION），布局 `wide`
- `side.png` — 侧面轮廓（AI 示意图 · SIDE PROFILE），布局 `wide`
- `front.png` — 正面视角（AI 示意图 · FRONT VIEW），布局 `wide`
- `3d-side.png` — 3D · 隐身构型侧视（RENDER · CLOSED CONFIG），布局 `wide`
- `3d-fold.png` — 3D · 折叠翼俯视（RENDER · FOLDED WING），布局 `wide`
- `3d-intake.png` — 3D · DSI 进气道（RENDER · INTAKE DETAIL），布局 `tall`
- `3d-cockpit.png` — 3D · 座舱与前机身（RENDER · COCKPIT），布局 `tall`
- `3d-bay.png` — 3D · 内置弹舱透视（RENDER · WEAPON BAY），布局 `tall`
- `3d-gear.png` — 3D · 起落架与拦阻钩（RENDER · GEAR & HOOK），布局 `tall`
- `3d-engines.png` — 3D · 双发尾喷（RENDER · TWIN ENGINE），布局 `tall`
- `3d-orbit.png` — 3D · 环绕检视（RENDER · ORBIT VIEW），布局 `wide`

## 结构透视台预览（01 区）

- `teardown-preview.png` — 整体界面（结构透视台 · 整体界面）
- `struct-closed.png` — 隐身构型（闭合构型 · 弹舱与起落架收起）
- `struct-bay.png` — 弹舱开启（内置弹舱开启 · 透视模式）
- `struct-section.png` — 顶部剖视（顶部剖视 · 结构示意）
- `struct-orbit.png` — 环绕检视（环绕视角 · 全机检视）

## 核对

用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全（当前 16 张，缺失 0）。
图片为 AI 生成科普示意图或本地 3D 渲染示意图，均非官方资料图；README 与页脚已保留免责声明。
