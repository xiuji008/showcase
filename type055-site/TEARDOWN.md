# 055 型驱逐舰 · 3D 结构透视台 — 来源与整合说明

## 1. 是什么

`teardown.html`（以及融合进 `index.html` 的内联版）是 055 型导弹驱逐舰的**可拆解 3D 科普示意模型**：
浅色影棚 + 亮色中文 HUD，10 个公开子系统可单独聚焦，拆解程度可调，支持实体 / 透视 / 剖面三种
显示模式、6 个手动视角与 45 秒自动导览（任何输入接管，静默 25 秒归还）。

模型只呈现**公开外形与通用机构**（隐身舰体、单管 130 毫米主炮、112 单元通用垂发、
双波段相控阵 + 一体化桅杆、1130 近防炮、隐身舰桥、双直升机库、直-20F 外形示意），
全燃联合动力与综合电力仅作科普示意。未公开的内部结构、精确性能参数一律不绘制、不标注。

## 2. 上游

| 项 | 值 |
|----|----|
| 展示台技能 | `~/.workbuddy/skills/mil-equipment-showcase`（五阶段流程） |
| 构建 kit | [elvarofficial/teardown](https://github.com/elvarofficial/teardown)（MIT） |
| 本机安装 | `~/.workbuddy/skills/teardown`（node_modules 已装，Playwright 审片用本机 Chrome） |
| three.js / esbuild | kit 依赖版本，经 esbuild 打包内联 |
| Node | v22.23.4 |

## 3. sim 源码

位于本展示台目录 `type055-sim/`，按 teardown 规范自建（品类按水面舰处理，参照同系列福建舰 carrier 实现改造，
几何与文案全部按 055 公开口径重写）：

| 文件 | 职责 |
|------|------|
| `kin.js` | 单一状态源：`stateAt(t)` 纯函数输出镜头/拆解度/聚焦部件/模式；导出 DURATION=45s、SEGS 导览分镜、VIEWS、PARTS（10 个子系统）、PART_NOTES、READOUTS（官方公开读数） |
| `airframe.js` | 几何构建：隐身舰体 / 130 主炮 / 112 垂发（前 64 后 48）/ 一体化桅杆 + 双波段阵面 / 1130 近防炮 ×2 / 隐身舰桥 / 双机库 / 全燃动力（示意）/ 直-20F 外形示意 |
| `stage.js` | 影棚：浅色背景、平行光阴影、海面、相机与三维→屏幕投影 |
| `console.js` | 1600×900 中文 HUD：子系统列表、公开读数卡、模式/视角按钮、拆解滑块、SVG 引线标注（垂发 / 桅杆 / 机库） |
| `main.js` | 入口：`window.SIM.render(t)` 纯函数契约（录制用）；实时循环 + 自动导览 + 输入接管 |
| `style.css` | 浅色 HUD 样式 |
| `verify.mjs` | 审片脚本：10 张导览分镜 + 5 张交互状态截图 + JS 错误捕获 + GPU 打印 |

## 4. 复现命令

```bash
cd D:/xj/codeup/showcase/type055-site
node ~/.workbuddy/skills/teardown/sims/build.mjs ./type055-sim
# → teardown-out/dist/type055-sim.html（约 731 KB，自包含，file:// 可开）
node type055-sim/verify.mjs teardown-out/dist/type055-sim.html
# → teardown-out/check/00..09.png（导览分镜）+ i0..i4.png（交互）+ JS 错误报告
```

审片环境：1600×900 / dpr 1，本机 Chrome（`--use-angle=d3d11 --force_high_performance_gpu`），
GPU 为 Intel Iris Xe（D3D11），JS 错误 `none`；导览分镜与交互状态已逐帧目视核对。

## 5. 产物与整合链路

```
type055-sim/*.js ──build.mjs──▶ teardown-out/dist/type055-sim.html
                                     │
                                     ├─ 复制为 ./teardown.html（独立入口）
                                     ├─ fuse.py 注入 ./index.html（Shadow DOM 单文件版）
                                     └─ check/00,02,i2,07,08.png → images/teardown-preview.png
                                          images/struct-closed.png / struct-bay.png
                                          images/struct-section.png / struct-orbit.png
```

## 6. 二次开发

改内容一律改 `type055-sim/` 源码 → 重新 build → 重新 verify 审片 → 重新复制/融合。
**不要**直接编辑 `index.html` / `teardown.html` 里的内联产物（下次构建会覆盖）。

- 换导览节奏：`kin.js` 的 `SEGS`（镜头/拆解度/聚焦/模式均按时间分段）
- 换子系统或读数：`kin.js` 的 `PARTS` / `PART_NOTES` / `READOUTS`
- 改几何：`airframe.js`（尺寸为公开口径的科普示意，非工程图纸）

## 7. 契约

- `stateAt(t)` 是唯一状态源：HUD 读数、镜头、几何姿态全部由此推导，面板与动作不会打架。
- `render(t)` 纯函数：无随机、无时钟，第 0 帧即可作为海报帧（`images/teardown-preview.png`）。
- capture 模式（`?capture` 或 `window.__CAPTURE`）不启动实时循环，保证逐帧录制纯净。

## 8. 交互说明

拖拽旋转、滚轮缩放、点击左侧子系统、拆解滑块、三种显示模式、六个视角、空格暂停、
数字键 1-6 切换视角。静默 25 秒后交还自动导览。

## 9. 资料口径与合规

只按公开外形与通用机构制作：隐身舰体、近 180 米 / 超 20 米官方口径尺寸、112 单元通用垂发
（前 64 后 48）、单管 130 毫米主炮、1130 近防炮、双波段有源相控阵 + 一体化桅杆、双机库、
直-20F 可搭载等公开可见特征。未公开的内部结构、精确尺寸与性能数据不绘制、不标注。
官方资料核对日期 2026 年 12 月，来源为新华社 / 新华网、央视新闻 / 央视网、中国军网、人民网、央广网。
中国海军始终称「驱逐舰」；北约「Renhai」与美方「CG 巡洋舰」分类为美国单方面用法，本页不采用。

## 10. 许可与免责

上游 `mil-equipment-showcase` 技能与 `teardown` 项目为 MIT；three.js 与 esbuild 均为 MIT。
本模型为爱好者科普示意，不代表真实工程图纸或性能参数；图片为 AI 生成 / 本地渲染示意图，非官方资料照片。
仅供爱好者交流参考。
