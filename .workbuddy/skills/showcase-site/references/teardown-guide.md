# 3D 结构透视台：生成、构建、审片与融合

本文件是阶段 3 / 4 的执行细节。目标产物：一个自包含的离线 HTML 页（three.js、字体、CSS 全部内联），里面是可拆解、可剖切、带中文 HUD 的装备 3D 科普示意。

## 上游与本机环境

| 项 | 值 |
|----|-----|
| 仓库 | <https://github.com/elvarofficial/teardown>（MIT） |
| 本机路径 | `~/.workbuddy/skills/teardown`（`node_modules` 含 `three` / `esbuild` / `playwright`） |
| 首次安装 | `npx skills add elvarofficial/teardown -g`，然后在该目录 `npm install`（Node ≥ 20） |
| 构建脚本 | `<teardown>/sims/build.mjs <sim 目录>`，产物写到**运行时 cwd** 下的 `teardown-out/dist/<目录名>.html` |
| 换机器 | 用环境变量 `TEARDOWN_HOME` 指向 teardown 目录，`verify_sim.mjs` 会从这里解析 playwright |

内置示例（V8 发动机、Cessna 起落架、Strandbeest）只用来看 `-live` 形态怎么写；本项目一律为每台装备**自建 sim**，不产出 mp4 与配乐。

## 参考实现

`assets/sim-reference/` 是 F-22 展示台的 sim 源码（已上线，可直接对照）：

| 文件 | 行数 | 职责 |
|------|------|------|
| `kin.js` | ~95 | **单一状态源**。导出 `DURATION`、`SEGS`（导览分段）、`stateAt(t)`、`VIEWS`、`VIEW_KEYS`、`MODE_KEYS`、`PARTS`、`PART_NOTES`、`READOUTS`、`TITLE` / `SUBTITLE` |
| `airframe.js` | ~360 | 几何构建：按 `PARTS` 分组，`createAirframe(scene)` 返回带 `update(state)` 的对象 |
| `stage.js` | ~85 | 影棚、灯光、阴影、画质分档；`stage.project()` 把三维锚点投到屏幕，让引线贴着标注的部件 |
| `console.js` | ~140 | 固定 1600×900 的中文 HUD：`.pbtn` 子系统列表、`.mbtn` 模式、`.vbtn` 视角、`.track` 滑块、读数卡、带引线的标注；`update(state)` 从同一份 state 重绘 |
| `main.js` | ~280 | 入口：拼接 CSS 与 DOM、挂 `window.SIM = { render(t), ready, ... }`、自动导览 `DURATION` 秒、静默 `IDLE=25s` 交还导览、`?capture` 录制模式 |
| `style.css` | ~55 | 浅色 HUD 样式 |

换装备时**新建 `<id>-sim/` 目录并复制这 6 个文件再改**，不要在原目录上改；每一步改动都要重新 build 并审片。

## 四条契约（必须守住）

1. **单一状态源**：几何姿态、面板读数、导览镜头全部来自 `stateAt(t)`。面板与动作对不上是最典型的失败。
2. **`render(t)` 纯函数**：不用 `Math.random` / `Date.now`，不跨帧带状态；第 0 帧就要能当海报。
3. **参考资料优先**：对着公开照片 / 剖视图逐段比对。外形比例用公开尺寸估算（机长、翼展、舰长、舰宽），注释里写明「科普示意，非工程图纸」。
4. **浅色影棚 + 单一强调色**：与展示台亮色主题一致（强调色 `#c8102e`，HUD 色 `#0b7d68`）；画布固定 `1600×900`，内部按容器等比缩放。

## 换装备时改什么

| 文件 | 要改的内容 |
|------|-----------|
| `kin.js` | `PARTS`（10–11 个子系统，`[key, 中文名]`）、`PART_NOTES`、`READOUTS`、`SEGS`（导览节点与时长）、`VIEWS` / `VIEW_KEYS`（6 个视角）、`CUTS`、`stateAt()` 里的可动机构（舵面、舱门、起落架、喷口、弹射器…）、`TITLE` / `SUBTITLE` |
| `airframe.js` | 按新装备外形重建几何：机身 / 舰体、翼面 / 甲板、动力、舱室；用 `ExtrudeGeometry` / `LatheGeometry` / `Shape` 组合，每个部件挂到对应 `PARTS` 分组 |
| `console.js` | 中文标注、子系统名称、读数单位与范围、滑块标签（拆解程度 + 1 个装备专属滑块） |
| `main.js` | 导览节奏、标题、页脚说明；保持 `window.SIM` 接口不变 |
| `style.css` | 一般不改 |

### 子系统拆解思路

- **战斗机 / 轰炸机**：机身与外形、主翼与边条、尾翼 / 垂尾、发动机与喷口、进气道、座舱与航电、弹舱 / 弹射座椅、起落架、雷达与传感器、总体拆解
- **运输机**：机身与货舱、机翼与增升装置（襟翼）、四发与短舱、T 形尾翼、起落架（多轮小车）、装卸坡道 / 货桥、燃油系统、航电、总体拆解
- **航空母舰**：舰体与飞行甲板、舰岛、弹射器 / 滑跃甲板、升降机、阻拦装置、机库与弹药升降机、动力（核堆 / 燃油锅炉）、雷达与电子设备、近防武器、总体拆解
- **驱逐舰**：隐身舰体与上层建筑、一体化桅杆、垂直发射系统、主炮、近防炮、雷达阵面、烟囱与动力、机库与飞行甲板、拖曳声呐，总体拆解

品类差异与文案口径见 `equipment-catalog.md`。涉密或未公开的内部构造不画：只示意公开外形与通用机构。

## 构建与审片

```bash
cd <repo>/<id>-site                              # 产物按 cwd 落盘
node ~/.workbuddy/skills/teardown/sims/build.mjs ./<id>-sim
# → teardown-out/dist/<id>-sim.html（约 750–800 KB）

node <skill>/scripts/verify_sim.mjs teardown-out/dist/<id>-sim.html
# → teardown-out/check/00..09.png（导览分镜）、i0-auto / i1-part / i2-xray / i3-view / i4-explode.png
```

`verify_sim.mjs` 用 `--times=a,b,c` 覆盖分镜时间点（默认按 F-22 的 45 秒导览取 10 帧；`DURATION` 改了就同步改）。它从 `TEARDOWN_HOME`（默认 `~/.workbuddy/skills/teardown`）解析 playwright，从 `CHROME` 环境变量取浏览器路径。

交互截图用的是通用选择器：`.pbtn[1]` 选第二个子系统、`.mbtn[1]` 切透视、`.vbtn[3]` 切第四个视角、`.track[0]` 拖拆解滑块到 80%。若新 sim 的按钮顺序不同，按需改下标或按钮文字。

审片通过标准：

- `JS 错误: none`；打印的 GPU 是硬件加速（非 `SwiftShader`）
- 10 张分镜覆盖全部导览节点，无黑帧、无 NaN 黑块、无穿模
- 交互截图里子系统高亮、透视材质、视角切换、拆解分离都正确
- 与公开照片并排比对，比例和识别特征（翼形、舰岛位置、垂尾数等）可辨认

## 落地到站点

| 源 | 目标 | 处理 |
|----|------|------|
| `dist/<id>-sim.html` | `<site>/teardown.html` | 由 `fuse.py` 生成独立入口（加中文 title、返回链接） |
| 同上 | `<site>/index.html` 01 区 | `fuse.py` 融合成无 iframe 单文件 |
| `check/00.png` | `images/teardown-preview.png` | 复制 |
| `check/` 其他帧 | `images/struct-*.png` | 按 `stage.cuts` 的 5 项命名复制 |

## 融合适配（fuse.py 已实现）

直接把控制台粘贴进 `index.html` 会冲突，`fuse.py` 用 `<template>` + Shadow DOM 隔离，并对模块脚本做模式匹配替换：

| 冲突 | 处理 |
|------|------|
| `:root` 定义 `--bg` / `--line` / `--panel` | `:root` → `:host`，变量锁在 shadow host 内 |
| `html,body{overflow:hidden}` | Shadow DOM 内无 html / body，规则自动失效 |
| 运行时注入 `<style>` 到 head / body | `document.head/body.appendChild` → `__shadow.appendChild` |
| 横屏提示等元素挂到 body | 同上 |
| 缩放基准 `innerWidth/innerHeight` | → `__host.clientWidth/clientHeight`，加 `ResizeObserver` |
| 全局 `keydown` 抢主页空格 / 方向键 | 加守卫：仅全屏、悬停或焦点在控制台内时响应 |
| `document.getElementById('app')` | → `__shadow.getElementById('app')` |

打包产物被压缩、变量名每次构建都可能变，所以适配全部匹配**模式**而非变量名，并打印每项替换次数。关键项为 0 时 `fuse.py` 直接报错，此时先检查 teardown 版本是否升级，不要带病继续。

**不要直接编辑 `index.html` 里融合后的内联模块**，那是构建产物；改模型一律回到 `<id>-sim/` 源码 → build → 审片 → 重新 fuse。

## three.js 常见坑（上游 SKILL.md 摘录）

- `smoothstep(a,b,x)` 在 `a>b` 时 Windows ANGLE / D3D 返回 0，写成 `1.0 - smoothstep(b,a,x)`。
- 贴地 `ShadowMaterial` / decal 在 post render target 里会丢深度测试，给 `polygonOffset`。
- 映射到地面的 quad 可能被当背面剔除，用 `DoubleSide`。
- 一个 NaN 像素会经 bloom 黑掉整帧，shader 里 clamp 所有 `pow()` 底数。
- 剖切模型开 GTAO 时，`gtao.normalMaterial` 要用同一批 clipping planes，否则切半边变苍白幽灵。

## 本站未使用的上游能力

`-film` 逐帧录制、`capture.mjs` 生成 mp4、`sfx/` 程序化配乐、`wave.mjs` 波形校验、`teardown-kit/runtime.js` 的 `runSim()`（sim 内自建了等价实现）。只取可交互的 `-live` 形态即可。
