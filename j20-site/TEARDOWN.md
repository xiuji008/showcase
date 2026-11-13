# 3D 结构透视台 · teardown skill 说明

> 本站 01 区「3D 结构透视台」的可交互拆解模型，**不是手写的 Three.js 几何拼装**，而是用 [elvarofficial/teardown](https://github.com/elvarofficial/teardown) 这个 Claude Code skill 生成的产物整合而来。
>
> 本文记录：这个 skill 是什么、歼-20 模型怎么造出来、如何复现与改造，以及从产物到 `index.html` 的完整链路。项目本身怎么用见 [README.md](./README.md)。

---

## 一、上游项目档案

| 项目 | 内容 |
|------|------|
| 仓库 | <https://github.com/elvarofficial/teardown> |
| 定位 | A Claude Code skill that turns any machine into a 3D simulator you can take apart |
| 形态 | Claude Code / Agent Skills（`SKILL.md` 驱动），不是 npm 库，也不是在线服务 |
| 核心产物 | **一个离线 HTML 文件**：three.js、字体、CSS、模型几何全部内联，`file://` 直接打开即可运行 |
| 附带能力 | 逐帧录制 60 fps 导览视频（`capture.mjs`）+ 与同一时间轴同步的程序化配乐（`sfx/`） |
| 内置示例 | 十字曲轴 V8、Cessna 337 主起落架、20 腿 Strandbeest；每个都有 `-shared` / `-live` / `-film` 三形态 |
| 底层 | 基于 [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion)（MIT）：runtime、逐帧捕获、声音引擎、审片规则 |
| 许可 | MIT |
| 运行环境 | Node.js ≥ 20；构建只需 `esbuild` + `three` + 字体包；录视频另需 `ffmpeg`、配乐需 Python 3（仅标准库） |
| 本机安装位置 | `C:/Users/EDY/.workbuddy/skills/teardown`（2026-11-13 安装，`node_modules` 已就绪） |

---

## 二、这个 skill 在做什么

一句话：**把一台真实机器做成一页能拆开看的 3D 模拟器** —— 机器在中央运转，四周面板读同一份状态算出的真实数字，按一个按钮就打开"正在干活的那个零件"；无人操作时页面自己带着游标做导览，任何点击/拖拽/滚轮/按键把控制权交给访客，安静 25 秒后自动交还。

能力清单（本项目实际用到的部分）：

- 子系统列表单独检视 / 隔离（isolate）
- 拆解程度、活动面、起落架、舱门、喷口等参数滑块
- 实体 / 透视（x-ray）/ 剖面三种显示模式
- 相机视角预设 + 自由环绕、缩放
- 自动导览时间轴（`SCRIPT`），静默后自动回归
- 面板读数由**驱动几何的同一个函数**算出，动作与数字永远不会对不上

`SKILL.md` 里最关键的几条建造规则（本次建模遵守了）：

1. **从参考资料出发，不靠想象** —— 对着照片/剖视图逐帧比对，凭一句话造出来的机器一定很"通用"。
2. **真实数字、单一来源** —— 几何姿态、面板读数、导览镜头全部来自同一个 `stateAt(t)`。
3. **一个输入驱动一切** —— 不手打关键帧，页面、影片、配乐不会互相漂移。
4. **正在工作的零件要能被打开** —— 镜头钻进内部比绕十圈更有价值。
5. **浅色影棚 + 单一强调色** —— 本项目亮色主题正好与之一致。
6. **`render(t)` 必须是纯函数** —— 不用 `Math.random` / `Date`，不跨帧带状态；第 0 帧就要能当缩略图。
7. **审片循环** —— 不看视频看静帧表，逐格检查机构、构图、排版、时序，改完重建再过一遍。

---

## 三、安装与首次运行

标准安装（官方 README）：

```bash
npx skills add elvarofficial/teardown -g -a claude-code
cd <安装目录> && npm install && npx playwright install chromium
```

本机已装好，等价路径与依赖：

```bash
ls C:/Users/EDY/.workbuddy/skills/teardown
# SKILL.md  README.md  package.json  paths.mjs  sims/  sfx/  docs/  node_modules/
```

`package.json` 固定依赖版本：`three@0.186.1`、`esbuild@0.28.1`、`playwright@1.58.2`、`@fontsource/jetbrains-mono@5.3.0`、`@fontsource-variable/inter@5.3.0`。

使用方式就是**用自然语言下指令**，例如：

> Build me a simulator of a 4-stroke motorcycle engine I can take apart.
>
> 给歼-20 做一版结构透视台，10 个子系统可拆解，浅色 HUD，中文标注。

`paths.mjs` 决定输出位置：`OUT = path.resolve(process.env.TEARDOWN_OUT || 'teardown-out')`，即**在运行命令时的工作目录下**生成 `teardown-out/`。可用 `TEARDOWN_OUT` / `TEARDOWN_DEPS` / `CHROMIUM` / `FFMPEG` / `PYTHON` 覆盖路径。

---

## 四、本次歼-20 模型的源码结构

本次**没有复制内置的三个示例**，而是按 `SKILL.md` 的规范自建了一个独立 sim。源码在另一个工作区（不在本仓库内）：

```
C:/Users/EDY/WorkBuddy/2026-11-13-09-36-25/j20/
```

| 文件 | 职责 |
|------|------|
| `kin.js` | **单一状态源**。`stateAt(T)` 纯函数输出几何姿态、面板读数、导览镜头；导出 `DURATION=45`、`SCRIPT`、`VIEWS`、`CUTS`、`PARTS`、`OVERVIEW` |
| `airframe.js` | 机身几何（升力体、上反鸭翼、主翼与襟副翼、DSI 进气道、座舱、全动双垂尾、内置弹舱、起落架、双发尾喷），`import * as THREE from 'three'` |
| `stage.js` | 影棚、灯光、阴影、画质分档；`stage.project()` 把三维锚点投到屏幕，让引线永远贴着它标注的部件 |
| `console.js` | 固定 1600×900 的 HUD 面板、图表、开关、带引线的中文标注；`update(state)` 从同一份 state 重绘 |
| `main.js` | 页面入口。挂 `window.SIM.render(t)` 作为逐帧录制的唯一契约；自动导览 45 秒、静默 25 秒交还控制；`?capture` 进入录制模式 |
| `style.css` | 控制台浅色 HUD 样式 |
| `verify.mjs` | 开发用：本机 Chrome 逐帧渲染导览的 10 个分镜 → `teardown-out/check/00..09.png`，并打印 GPU |
| `interact.mjs` | 开发用：真实交互模式下验证点击子系统 / 拖滑块 / 切视角 / 切剖切模式 → `check/i1..i4.png` |

> 与示例的区别：示例用 `teardown-kit/runtime.js` 的 `runSim(...)`；这个 sim 直接 `import 'three'` 自行搭场景，但保留了 `render(t)` 纯函数、`window.SIM` 契约、单一状态源与自动导览这几条核心规范。`build.mjs` 支持 `node sims/build.mjs ./my-machine` 打包任意带 `main.js` 的目录，所以能直接构建它。

---

## 五、复现步骤

在源码所在工作区执行（**注意 `build.mjs` 的输出目录取决于当前工作目录**）：

```bash
cd "C:/Users/EDY/WorkBuddy/2026-11-13-09-36-25"

# 1) 构建：把 j20/main.js 及其依赖打成单文件 HTML
node "C:/Users/EDY/.workbuddy/skills/teardown/sims/build.mjs" ./j20
# → teardown-out/dist/j20.html   （esbuild 打包，three.js + Base64 字体 + CSS 全部内联）

# 2) 导览分镜静帧（审片用）
node j20/verify.mjs        # → teardown-out/check/00.png .. 09.png

# 3) 交互验证
node j20/interact.mjs      # → teardown-out/check/i1-bay.png 等 4 张
```

产物清单（本机实测）：

| 路径 | 大小 | 说明 |
|------|------|------|
| `teardown-out/dist/j20.html` | 772,746 B | **主产物**，自包含离线页面 |
| `teardown-out/check/00..09.png` | 10 张 | 导览在 t=2.2 / 6.7 / … / 42.7 s 的十个分镜 |
| `teardown-out/check/i1-bay.png` `i2-closed.png` `i3-top-section.png` `i4-orbit.png` | 4 张 | 弹舱开启 / 外形闭合 / 顶部剖视 / 环绕检视 |
| `teardown-out/check/sheet.png` | 1.36 MB | 分镜检查表（拼图） |
| `teardown-out/j20-poster.png` | 223,547 B | 海报，与 `check/00.png` **字节完全一致**（首帧直接另存） |

> ⚠️ `verify.mjs` / `interact.mjs` 里硬编码了本机绝对路径（`ROOT`、skill 的 `node_modules`、`chrome.exe`）。换机器或换工作区时需先改这三处，或改用 `CHROME` 环境变量与相对路径。

**本次没有产出视频与配乐**：项目只需要可交互的 `-live` 页，所以 `-film` / `capture.mjs --out *.mp4` / `run_sfx.py` / `ffmpeg` 合成 / `wave.mjs` 这些步骤都跳过了。若要补齐，用 `SKILL.md` 的 Commands 段落即可。

---

## 六、从产物到 `j20-site` 的整合链路

```
teardown 构建产物                        j20-site                          处理方式
─────────────────────────────────────────────────────────────────────────────────
dist/j20.html  ──────────────────────→  teardown.html                  复制 + 轻量适配
                                         └─→ index.html（01 区）       Shadow DOM 单文件融合
check/00.png（= j20-poster.png）─────→  images/teardown-preview.png    复制（整体界面预览）
check/i2-closed.png ─────────────────→  images/struct-closed.png       复制 + 改名
check/i1-bay.png ────────────────────→  images/struct-bay.png          复制 + 改名
check/i3-top-section.png ────────────→  images/struct-section.png       复制 + 改名
check/i4-orbit.png ──────────────────→  images/struct-orbit.png         复制 + 改名
```

**`teardown.html` 的轻量适配**（未改动打包后的 3D 代码）：`<html lang="zh-CN">`、中文 `<title>`、嵌入 iframe 时显示「← 返回展示台」按钮。因此它与 `dist/j20.html` 的 MD5 不同（773,453 B vs 772,746 B，多出的 707 B 就是这段适配）。

**`index.html` 的单文件融合**：直接把控制台粘贴进主页会冲突，所以做了 Shadow DOM 隔离，适配 6 处（详见 [README.md「融合方式」](./README.md)）：

| 冲突点 | 处理 |
|--------|------|
| `:root` 定义 `--bg` / `--line` / `--panel` | 改为 `:host`，变量锁在 shadow host 内 |
| `html,body{overflow:hidden}` | 在 shadow 内自然失效，主页可正常滚动 |
| 运行时注入 `<style>` 的 `.chip` 等全局类 | `document.head` → shadow root |
| 缩放基准 `innerWidth/innerHeight` | → 容器 `clientWidth/clientHeight` + `ResizeObserver` |
| 全局 `keydown` 抢走主页空格/方向键 | 加悬停 / 全屏 / 焦点守卫 |
| `document.getElementById('app')` | → `__shadow.getElementById('app')` |

验收：headless Chrome 截图确认 3D 模型、左右面板、滑块、全屏切换正常，JS 零报错，首屏截图与融合前字节一致（主页样式零污染）。

---

## 七、二次开发：换一台装备 / 改模型

**推荐工作流**（不要直接改 `index.html` 里那段 800 KB 的内联模块，它是构建产物）：

1. 复制 `j20/` 为新的 sim 目录（如 `j35/`），改 `kin.js` 的 `PARTS` / `SCRIPT` / `VIEWS` 与 `stateAt()`，改 `airframe.js` 的几何，改 `console.js` 的中文标注与面板。
2. 重新构建：`node <skill>/sims/build.mjs ./j35` → `teardown-out/dist/j35.html`。
3. 审片：`node j35/verify.mjs`（先改脚本里的路径常量），按 `SKILL.md` 的 checklist 逐格过一遍。
4. 落地到站点，二选一：
   - **省事**：把新 HTML 覆盖为 `teardown.html`，并把 `index.iframe.backup.html` 改名为 `index.html` 回退到 iframe 方案 —— 换模型只需替换这一个文件。
   - **保持单文件**：按第六节的 6 处适配点重新融合进 `index.html`（当前融合是一次性操作，脚本未入库，重新 build 后需重做适配）。
5. 同步更新 `images/` 下的 5 张结构预览图、`README.md` 的功能表与免责声明。

改模型内容时的两个约束：

- `kin.js` 必须保持"单一状态源"：面板读数、几何姿态、镜头都从 `stateAt(t)` 取，否则会出现"动作和读数对不上"。
- `render(t)` 保持纯函数，首帧就能当海报（本项目 `j20-poster.png` 就是这么来的）。

如需换成真正的官方 GLB 模型，可用 `build.json` 的 `{"external": {...}}` 把大模型留成旁挂文件（避免单页超过 1 MB 被链接爬虫放弃），再用 `GLTFLoader` 替换 `airframe.js`。

---

## 八、本站用了 skill 的哪些部分

| 用了 | 没用 |
|------|------|
| 单文件离线 `-live` 可交互页 | `-film` 逐帧录制 / 60 fps mp4 |
| 子系统隔离、剖视、视角预设、自动导览 | `capture.mjs` 分镜表（改用自建 `verify.mjs`） |
| 1600×900 浅色 HUD、单一强调色 | 程序化配乐 `sfx/` / `run_sfx.py` / `wave.mjs` |
| `render(t)` 纯函数契约、单一状态源 | 内置三个示例（V8 / 起落架 / Strandbeest） |
| `build.mjs` 内联打包、`verify` 静帧审片 | kit 的 `runtime.js`（自建了等价实现） |

---

## 九、许可与致谢

- teardown：<https://github.com/elvarofficial/teardown>，MIT。
- 其 runtime / 帧捕获 / 声音引擎 / 审片规则来自 [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion)（MIT）；录音采样为 Freesound CC0，由 [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) 整理。
- 本项目的 3D 模型是**基于公开外形资料的科普示意**，内部构件不代表官方工程数据；`kin.js` 注释里已注明数据来源为公开资料估算值。
- 页面摄影类图片为 AI 生成示意图，非官方资料图。详见 [README.md「免责声明」](./README.md)。
