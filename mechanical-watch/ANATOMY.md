# Anatomy Skill 说明

> 本项目「机械机芯 · 擒纵调速」由 [Anatomy](https://github.com/wheresryan22/anatomy) 技能生成。本文说明这个技能是什么、怎么安装与调用、它的工作流和工具链，以及它在本项目里具体产出了什么。

| 项 | 值 |
| --- | --- |
| 文档版本 | v1.0 |
| 创建时间 | 2026-11-13 |
| 修订记录 | v1.0 初版：技能介绍 + 本项目落地说明 |

## 1. 来源与地址

| 名称 | 地址 / 路径 |
| --- | --- |
| **GitHub 仓库（官方）** | **https://github.com/wheresryan22/anatomy** |
| 项目主页 | https://skills.wheresryan.sh/anatomy |
| 仓库 ZIP 下载 | https://github.com/wheresryan22/anatomy/archive/refs/heads/main.zip |
| 社区作品画廊 | https://github.com/wheresryan22/anatomy-community |
| 开放规范 | [Agent Skills](https://agentskills.io)（根目录一个 `SKILL.md` 即一个技能） |
| 开源协议 | MIT © 2026 Ryan（[@wheresryan22](https://x.com/wheresryan22)） |
| 本机参考副本 | `C:/Users/EDY/Downloads/anatomy-main/`（GitHub 仓库解压目录） |
| 本机已安装技能 | `C:/Users/EDY/.workbuddy/skills/anatomy/`（WorkBuddy 用户级技能） |

兼容 Claude Code、Antigravity、OpenCode、Codex、MiniMax Code；遵循开放 Agent Skills 格式，因此 WorkBuddy 等支持该格式的智能体同样可以加载。

## 2. 这个技能做什么

一句话：**物体本身就是解释（The object is the explanation）**。不画方块、箭头和标签，而是先发明一台真实、精密、可拆可装的机器，让它的运转方式恰好就是要解释的概念，再用几十上百个小零件把它画出来。

| 抽象概念 | 技能会发明的实体 |
| --- | --- |
| 缓存 key 命中就跳过工作 | 弹子锁：所有弹子对齐，锁芯转动，什么都不重画 |
| 一个 GPU context 服务多个 canvas | 龙门绘图仪：单个打印头依次访问 16 个井位 |
| 令牌桶限流 | 带阀门、浮子和刻度尺的流体机构 |
| 本项目：连续力矩被切成滴答 | 装在钟表匠检验台上的开放式机芯，发条 → 四级轮系 → 15 齿擒纵轮 → 摆轮游丝 |

**三类产出，共用一套 kit、一台相机和同一组工艺准则：**

| 类型 | 说明 | 官方示例 |
| --- | --- | --- |
| SVG | 核心能力。四色调等距实体、正确景深、卡片装帧（标题 / 提示 / 实时读数）、鼠标与键盘联动；可输出自包含 HTML、独立 `.svg` 或 React/Next.js 组件 | `dial-indicator`、`desk-computer`、`arcade-cabinet` |
| SVG + WebGL | 线条画不出的东西：火焰、尾焰、水、焦散、灯光、蒸汽。shader 跑在同一等距相机的 canvas 层里，SVG 在关掉 WebGL 后仍可读 | `raptor-engine`、`ripple-tank` |
| 3D（beta） | 真正转动的部件逐帧重投影、重着色，其余保持静态；附带轨道审计 | `turning-dial` |

每张图都有浅色 / 深色双主题（浅色为首选设计），还能把画面冻结成 A4 PDF（poster / drawing / detailed 三种版式）。

## 3. 安装与调用

```bash
# 标准 Agent Skills 安装（全局，用户级）
npx skills add wheresryan22/anatomy -g

# 指定智能体，跳过交互提问
npx skills add wheresryan22/anatomy -g -a claude-code
```

也可以直接 clone 到技能目录：

```bash
git clone https://github.com/wheresryan22/anatomy.git ~/.claude/skills/anatomy
```

在 WorkBuddy 中本机已安装到 `~/.workbuddy/skills/anatomy/`，直接描述需求（或用 `@anatomy` 显式点名）即可触发。其他智能体用 `/anatomy`，Codex 用 `$anatomy`：

```text
/anatomy explain how a token bucket rate limiter works, interactive
```

**写好提示词的三个习惯**（来自官方 README）：
1. 说清要解释的**概念和真实数字**（尺寸、数量、速率、阈值），让技能自己发明物体，别描述方块箭头；
2. 如果心里已有机器，就直接点名，并说清什么该动；
3. 说明成品要放在哪里：独立 HTML、单个 SVG，还是 React 组件；浅色还是深色。

**环境要求**：技能官方要求 Node.js 20.10+（仅用内置模块，无需 `npm install`），浏览器自检需 Chrome / Chromium，React 输出需 React 18+；官网检查脚本只依赖 Node 内置模块。本项目交付的 `build.mjs` 只用 `node:fs` / `node:path` 等内置模块，Node 18+ 即可构建，不依赖技能包运行时。

## 4. 工作流（SKILL.md 的十步）

技能把质量主要押在动笔之前，顺序固定：

1. **先定规模**：Figure（一个机构，40–80 零件，SVG，最多一层 WebGL）／Hero（80–150 零件，多层 WebGL 或一个 3D 主体）／Epic（整车、整厂，需用户确认后才开工）。本项目为 **Figure 档**。
2. **真实数据优先**：先把尺寸、数量、阈值、曲线收集齐；读数、运动、说明文案都从同一份模型推导。
3. **发明物体**：选一台机构与概念一一对应的机器，一句话说清「什么在动、动意味着什么」。
4. **零件清单**：至少 40 件，按底座 / 结构 / 机构 / 控件 / 主体分组，每个零件都坐在另一个零件上。
5. **规划世界**：世界单位 ≈ 1 px，x/y 为地面、z 向上；默认 azimuth 45°、elevation 30°，用 `fitProjection` 取景。
6. **几何只建一次**：静态路径在构建期预计算，运动件用 transform 或 `translateAlong` 移动，只有形状真变的路径逐帧重建。
7. **画家顺序**：从后往前、从下往上，按真实深度排序；有管线 / 车削件时交给 `kit/audit.mjs` 的 `settle` 定序，不靠肉眼调 key。
8. **卡片装帧**：`Fig n`、标题、交互提示、实时读数；图例与说明放在卡片外。
9. **让它活起来**：基于时间的缓动或弹簧、空闲巡演、指针与键盘响应、离屏停帧、`prefers-reduced-motion` 静止。
10. **像批评家一样验证**：桌面 / 390 px 手机 / 悬停 / 多时刻截图逐张看，几何审计跑到 `audit passed`，线端检查跑到 `line ends: 0`，双主题 4× 特写检查每个接缝，直到 1× 清晰、4× 仍有真东西可看。

## 5. 关键工艺准则

- **实体，不是线框**：零件填满纸色并按顺序绘制，前面的挡住后面的，没有透视虚线。
- **四色调明暗**：底座 `lo`、结构 `mid`、主体 `hi`，全场只有一个 `lit` 高亮件（浅色为黑、深色为白）。
- **线端必须落在东西上**：每条缝、刻线、指针都终止于描边、圆点或轮廓，不允许悬在空中。
- **细节有目的**：倒角 0.4–1.6、螺钉 0.4–0.55 圆点、滚花、每 5 格一大刻、铭牌三条刻线；细节来自机构本身，不堆噪声。
- **没有东西穿过别的东西**：管线与实体保持约 1.5 倍半径净空，端头落在法兰 / 接头 / 端子点，交叉处按真实深度绘制。
- **读数来自模型**：页面上的每个数字都由驱动零件运动的同一份常量推导，不允许手写死数。

## 6. 技能包结构

| 目录 / 文件 | 作用 |
| --- | --- |
| `SKILL.md` | 智能体实际读取的入口：工作流、规模分级、工艺准则、工具选择 |
| `kit/iso-kit.ts` / `.mjs` | 等距相机、实体与零件库、SVG 渲染、卡片与页面构建、双主题 CSS（`.ts` / 纯 ESM 两份） |
| `kit/lathe.mjs`、`tube.mjs` | 任意轴的车削圆件、管线与线缆 |
| `kit/audit.mjs` | 几何审计：穿透、端头支撑、折叠、拥挤、深度顺序，静止 / 拆开 / 中间帧全查 |
| `kit/gl.mjs`、`turn*.mjs` | 图内 WebGL shader、3D 运行时与轨道审计 |
| `kit/react/` | 服务端安全组件 `draw.tsx` + 客户端 hooks `live.tsx` |
| `references/` | 长文指南：craft / kit / motion / react / verify / webgl / walkthrough / 3d / print / publish |
| `scripts/` | `capture.mjs` 截图、`drive.mjs` 脚本化交互与接触表、`lines.mjs` 线端检查、`inline-kit.mjs` 内联、`print*.mjs` 出 PDF、`publish.mjs` 投稿画廊 |
| `examples/` | 8 个完整成品（含已构建的 HTML 与 A4 PDF） |
| `evals/evals.json` | 评测提示词与好答案标准 |

## 7. 本项目是如何被生成的

| 技能环节 | 在本项目的落地 |
| --- | --- |
| 概念映射 | 上紧发条 → 四级轮系 → 15 齿擒纵轮 → 摆轮游丝 4 Hz → 每秒 8 次滴答 → 32:1 折算成秒针 |
| 真实模型 | 28,800 A/h、15 齿、轮系角比 1/1920 / 1/240 / 1/32 / 1、`f = 8·(1 + rate/86400)`，全部收敛到 `build.mjs` 顶部 `MODEL` 常量 |
| 零件清单 | 台座 / 主板 / 储能 / 传动 / 擒纵 / 调速 / 读数 七组约 78 件，几何自检口径 73 件 |
| 相机与布局 | azimuth 42°、elevation 36°、viewBox 720×470、pad 38 |
| 画家顺序 | 台座 → 主板 → 轮系 → 擒纵与摆轮 → 桥板夹板 → 外围仪表，同层按 `depthOf` 排序 |
| 运动实现 | 旋转件用屏幕仿射矩阵 `M·R(θ)·M⁻¹`，每帧只改一个 `transform`；只有游丝、发条螺旋、快慢针三条路径逐帧重建 |
| 双主题 | 同一循环生成 `watch-light.html` / `watch.html` 两个自包含页面（各约 270 KB），零外部依赖 |
| 设计记录 | `build.mjs` 头部注释完整保留概念、模型、零件清单、相机、画家顺序五大段 |
| 随项目携带的 kit | `kit/iso-kit.mjs` 直接复制自技能包，与官方仓库同名文件 SHA-256 完全一致（`6d3ecc72…4018`），因此仓库可独立重建 |

**验证结果**：`node build.mjs --audit` 输出 `audit passed`；浅色 / 深色线端检查约 760 条线均为 **0 个悬空线端**；桌面、390 px 窄屏、悬停、键盘、多时刻、减弱动效、3× 与 5× 局部共 17 张截图逐张目视确认，浏览器控制台无报错。

## 8. 复现与常用命令

```bash
# 在本项目根目录，重建双主题页面
node build.mjs
node build.mjs --audit          # 追加本项目自写的几何自检

# 线端检查与截图（脚本属于技能包，不在本仓库内）
SKILL="C:/Users/EDY/.workbuddy/skills/anatomy/scripts"
node "$SKILL/lines.mjs" watch-light.html --out shots/light-lines.png --wait 900
node "$SKILL/capture.mjs" watch-light.html --out shots/light-desktop.png --wait 1200
node "$SKILL/capture.mjs" watch-light.html --out shots/light-escapement.png \
  --zoom 300,250,240,190 --zoom-scale 5 --wait 900
```

`build.mjs` 会把 `kit/iso-kit.mjs` 内联进页面，改完 `kit/` 里的绘图函数必须重新构建才生效。

## 9. 边界与注意

- 本项目是**教学图解**，不是机芯仿真器；齿形、桥板轮廓、宝石位置为示意，只有节拍、传动比、计时读数是真实物理。
- 画面是纯等距 SVG，没有管线、线缆或车削件，因此**没有使用**技能包的 `kit/audit.mjs` 光线投射审计，改用 `build.mjs` 内针对齿轮啮合与支撑关系的 Node 自检；线端检查与截图仍来自技能包。
- 技能本身不是图表库（无坐标轴、序列），只画机器 / 仪器 / 工具 / 家具，不画人物或精确地图；3D 模式仍是 beta，shader 需要 WebGL。
- 技能追求慢工：零件清单、几何、审计、双主题特写都需要较长会话，不适合赶时间的示意图。

## 10. 相关链接

- GitHub：https://github.com/wheresryan22/anatomy
- 主页与画廊：https://skills.wheresryan.sh/anatomy ｜ https://github.com/wheresryan22/anatomy-community
- 规范与格式：https://agentskills.io ｜ https://code.claude.com/docs/en/skills
- 问题反馈：https://github.com/wheresryan22/anatomy/issues
- 本项目说明：[README.md](README.md)



