# 运-20 鲲鹏 · 3D 结构透视台 — 来源与整合说明

## 1. 是什么

`teardown.html`（以及融合进 `index.html` 的内联版）是运-20 大型运输机的**可拆解 3D 科普示意模型**：
浅色影棚 + 亮色中文 HUD，10 个公开子系统可单独聚焦，「拆解程度」与「尾门 / 装载姿态」双滑块可调，
支持实体 / 透视 / 剖面三种显示模式、6 个手动视角与 45 秒自动导览（任何输入接管，静默 25 秒归还）。

模型只呈现**公开外形与通用机构**（宽体机身、悬臂式上单翼、T 形尾翼、四发大涵道比涡扇短舱、
玻璃化座舱、货舱地板系留与滚轮、尾门与装卸跳板、多轮多支柱起落架、燃油与航电通用布置示意）。
货舱精确尺寸、巡航速度、发动机具体型号等未公开参数一律不绘制、不标注。

## 2. 上游

| 项 | 值 |
|----|----|
| 展示台技能 | `~/.workbuddy/skills/mil-equipment-showcase`（五阶段流程） |
| 构建 kit | [elvarofficial/teardown](https://github.com/elvarofficial/teardown)（MIT） |
| 本机安装 | `~/.workbuddy/skills/teardown`（node_modules 已装，Playwright 审片用本机 Chrome） |
| three.js / esbuild | kit 依赖版本，经 esbuild 打包内联 |
| Node | v22.x |

## 3. sim 源码

位于本展示台目录 `y20-sim/`，按 teardown 规范自建（品类 `transport`，参照同系列 055 / 歼-35 实现的结构契约，
几何、导览与文案全部按运-20 公开口径重写）：

| 文件 | 职责 |
|------|------|
| `kin.js` | 单一状态源：`stateAt(t)` 纯函数输出镜头 / 拆解度 / 尾门姿态 / 聚焦部件 / 模式；导出 DURATION=45s、SEGS 导览分镜、VIEWS、PARTS（10 项含总体拆解）、PART_NOTES、READOUTS（官方公开读数） |
| `airframe.js` | 几何构建：回转体机身 + 承力框 / 上单翼与翼梁 / T 形尾翼 / 4 台短舱与挂架 / 座舱风挡 / 货舱地板系留 / 可转动尾门与跳板 / 多轮起落架 / 燃油布置示意 |
| `stage.js` | 影棚：浅色背景、平行光阴影、圆盘展示台、相机与三维→屏幕投影 |
| `console.js` | 1600×900 中文 HUD：子系统列表、公开读数卡、模式 / 视角按钮、双滑块、SVG 引线标注（四发短舱 / 上单翼 / 尾门） |
| `main.js` | 入口：`window.SIM.render(t)` 纯函数契约（录制用）；实时循环 + 自动导览 + 输入接管 |
| `style.css` | 浅色 HUD 样式 |
| `verify.mjs` | 审片脚本：10 张导览分镜 + 6 张交互状态截图 + JS 错误捕获 + GPU 打印 |

与同系列其他站点相比，本 sim 在 `stateAt(t)` 中新增 `ramp` 字段，把「尾门上掀 60° / 跳板下放 22°」
作为与几何、面板同源的独立姿态通道，由底栏第二个滑块控制。

## 4. 复现命令

```bash
cd D:/xj/codeup/showcase/y20-site
TEARDOWN_OUT=D:/xj/codeup/showcase/y20-site/teardown-out \
  node ~/.workbuddy/skills/teardown/sims/build.mjs ./y20-sim
# → teardown-out/dist/y20-sim.html（约 734 KB，自包含，file:// 可开）
node y20-sim/verify.mjs teardown-out/dist/y20-sim.html
# → teardown-out/check/00..09.png（导览分镜）+ i0..i5.png（交互）+ JS 错误报告
```

审片环境：1600×900 / dpr 1，本机 Chrome（`--use-angle=d3d11 --force_high_performance_gpu`），
GPU 为 Intel Iris Xe（D3D11），JS 错误 `none`；导览分镜与交互状态已逐帧目视核对。

## 5. 产物与整合链路

```
y20-sim/*.js ──build.mjs──▶ teardown-out/dist/y20-sim.html
                                  │
                                  ├─ 复制为 ./teardown.html（独立入口）
                                  ├─ fuse.py 注入 ./index.html（Shadow DOM 单文件版）
                                  └─ check/00,02,i5,07,01.png → images/teardown-preview.png
                                       images/struct-closed.png / struct-bay.png
                                       images/struct-section.png / struct-orbit.png
```

5 张结构静帧分别对应：整体界面、正面四发巡航构型、尾门与跳板开启、剖切模式、俯视翼面布局。

## 6. 二次开发

改内容一律改 `y20-sim/` 源码 → 重新 build → 重新 verify 审片 → 重新复制 / 融合。
**不要**直接编辑 `index.html` / `teardown.html` 里的内联产物（下次构建会覆盖）。

- 换导览节奏：`kin.js` 的 `SEGS`（镜头 / 拆解度 / 尾门姿态 / 聚焦 / 模式均按时间分段）
- 换子系统或读数：`kin.js` 的 `PARTS` / `PART_NOTES` / `READOUTS`
- 改几何：`airframe.js`（尺寸为公开口径的科普示意，非工程图纸）

## 7. 契约

- `stateAt(t)` 是唯一状态源：HUD 读数、镜头、几何姿态全部由此推导，面板与动作不会打架。
- `render(t)` 纯函数：无随机、无时钟，第 0 帧即可作为海报帧（`images/teardown-preview.png`）。
- capture 模式（`?capture` 或 `window.__CAPTURE`）不启动实时循环，保证逐帧录制纯净。

## 8. 交互说明

拖拽旋转、滚轮缩放、点击左侧子系统、拆解滑块、尾门 / 装载姿态滑块、三种显示模式、六个视角、
空格暂停、数字键 1-6 切换视角。静默 25 秒后交还自动导览。

## 9. 资料口径与合规

只按公开外形与通用机构制作：机长 47 m / 翼展 45 m / 机高 15 m、220 吨级、载重超 66 t、
航程大于 7,800 km、实用升限 13,000 m、最大时速 ≥800 km/h（官方公开口径）；
上单翼、T 形尾翼、四发大涵道比涡扇、尾部货舱大门、多轮主起落架等公开可见特征；
唐长红公开介绍的货舱地板系留装置、滚轮与几十分钟内构型转换能力。
货舱精确尺寸、巡航速度、发动机具体型号、运-20B 确切列装日期与产量均标注「公开资料未披露」，不作推测。
官方资料核对日期 2026 年 12 月，来源为航空工业集团、国防部、新华社 / 新华网、人民日报、
解放军报、中国军网、央视、中国科技馆展板。

## 10. 许可与免责

上游 `mil-equipment-showcase` 技能与 `teardown` 项目为 MIT；three.js 与 esbuild 均为 MIT。
本模型为爱好者科普示意，不代表真实工程图纸或性能参数；站点图集为官方公开发布的实拍照片，
3D 结构静帧为本地渲染示意图。仅供爱好者交流参考。
