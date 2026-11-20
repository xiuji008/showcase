# 山东舰 · 3D 结构透视台 — 来源与整合说明

## 1. 是什么

`teardown.html`（以及融合进 `index.html` 的内联版）是山东舰的**可拆解 3D 科普示意模型**：
浅色影棚 + 亮色中文 HUD，10 个子系统可单独聚焦，拆解程度可调，支持实体 / 透视 / 剖面三种
显示模式、6 个手动视角与 45 秒自动导览（任何输入接管，静默 25 秒归还）。

模型只呈现**公开外形与通用机构**（滑跃甲板 14°、舰岛布局、舷侧升降机、阻拦区、常规动力舱
示意），不含任何未公开的内部构造细节。

## 2. 上游

| 项 | 值 |
|----|-----|
| 构建 kit | [elvarofficial/teardown](https://github.com/elvarofficial/teardown)（MIT），底层 [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion)（MIT） |
| 本机安装 | `~/.workbuddy/skills/teardown`（npm install 完装；Playwright 改用本机 Chrome 审片） |
| three.js | kit 依赖版本，经 esbuild 打包内联 |

## 3. sim 源码

位于本工作区 `shandong-sim/`，按 teardown 规范自建（未复制内置示例）：

| 文件 | 职责 |
|------|------|
| `kin.js` | 单一状态源：`stateAt(t)` 纯函数输出镜头/拆解度/聚焦部件/模式；导出 DURATION=45s、SEGS 导览分镜、VIEWS、PARTS、READOUTS |
| `airframe.js` | 几何构建：舰体/飞行甲板/滑跃甲板/舰岛/升降机/机库/阻拦装置/动力舱/歼-15（停放+环飞），`update(state,t)` 摆姿态 |
| `stage.js` | 影棚：浅色背景、平行光阴影、海面、相机与三维→屏幕投影 |
| `console.js` | 1600×900 中文 HUD：子系统列表、公开读数卡、模式/视角按钮、拆解滑块、SVG 引线标注 |
| `main.js` | 入口：`window.SIM.render(t)` 纯函数契约（录制用）；实时循环 + 自动导览 + 输入接管 |
| `style.css` | 浅色 HUD 样式 |
| `verify.mjs` | 审片脚本：10 张导览分镜 + 5 张交互状态截图 + JS 错误捕获 + GPU 打印 |

## 4. 复现命令

```bash
cd <工作区>
node ~/.workbuddy/skills/teardown/sims/build.mjs ./shandong-sim
# → teardown-out/dist/shandong-sim.html（约 730 KB，自包含，file:// 可开）
node shandong-sim/verify.mjs teardown-out/dist/shandong-sim.html
# → teardown-out/check/00..09.png（导览分镜）+ i0..i4.png（交互）+ JS 错误报告
```

审片环境：1600×900 / dpr 1，本机 Chrome（`--use-angle=d3d11 --force_high_performance_gpu`），
GPU 为 Intel Iris Xe（D3D11），JS 错误 `none`。

## 5. 产物与整合链路

```
shandong-sim/*.js ──build.mjs──▶ teardown-out/dist/shandong-sim.html
                                     │
                                     ├─ 复制为 shandong-site/teardown.html（iframe 版用）
                                     ├─ fuse.py 注入 shandong-site/index.html（Shadow DOM 单文件版）
                                     └─ check/00,05,06,07,09.png → images/teardown-preview.png
                                          images/struct-closed.png / struct-bay.png
                                          images/struct-section.png / struct-orbit.png
```

## 6. 二次开发

改内容一律改 `shandong-sim/` 源码 → 重新 build → 重新 verify 审片 → 重新复制/融合。
**不要**直接编辑 `index.html` / `teardown.html` 里的内联产物（下次构建会覆盖）。

- 换导览节奏：`kin.js` 的 `SEGS`（镜头/拆解度/聚焦/模式均按时间分段）
- 换子系统或读数：`kin.js` 的 `PARTS` / `PART_NOTES` / `READOUTS`
- 改几何：`airframe.js`（尺寸为公开口径的科普示意，非工程图纸）

## 7. 契约

- `stateAt(t)` 是唯一状态源：HUD 读数、镜头、几何姿态全部由此推导，面板与动作不会打架。
- `render(t)` 纯函数：无随机、无时钟，第 0 帧即可作为海报帧（`images/teardown-preview.png`）。
- capture 模式（`?capture` 或 `window.__CAPTURE`）不启动实时循环，保证逐帧录制纯净。

## 8. 许可与免责

构建 kit 与运行时为 MIT 许可（见上游仓库）。本模型为**科普示意**，几何尺寸取自公开资料
口径（全长 300 余米、滑跃甲板 14° 等）并做了简化，不代表真实工程数据；不含未公开内部结构。
仅供爱好者交流参考。
