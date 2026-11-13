# 机械机芯 · 擒纵调速

一张可交互的等距机械图解：把「机械手表」画成一台装在钟表匠检验台上的开放式机芯。上紧的发条经四级轮系驱动 15 齿擒纵轮，摆轮与游丝以 4 Hz 摆动，擒纵叉每次摆过中心只放过一枚齿，把连续力矩切成每秒 8 次滴答——物体本身就是解释。

| 浅色版（主） | 深色版 |
| --- | --- |
| ![浅色版桌面截图](shots/light-desktop.png) | ![深色版桌面截图](shots/dark-desktop.png) |

本页由 [Anatomy](https://github.com/wheresryan22/anatomy) 技能生成，技能介绍见 [ANATOMY.md](ANATOMY.md)（含 GitHub 地址 https://github.com/wheresryan22/anatomy、安装与工作流说明）。

## 快速开始

**看成品**：直接用浏览器打开 `watch-light.html`（浅色）或 `watch.html`（深色）。两个页面完全自包含，无网络请求、无外部依赖、无需构建、无需起服务器，双击即可运行。

**改代码后重建**（需要 Node.js 18+）：

```bash
node build.mjs            # 生成 watch-light.html + watch.html
node build.mjs --audit    # 同上，并追加几何自检
```

`build.mjs` 会把 `kit/iso-kit.mjs` 内联进页面，所以修改 `kit/` 里的绘图函数后必须重新构建才会生效。

## 交互

画布可聚焦（鼠标点击或 Tab），支持以下操作：

| 操作 | 效果 |
| --- | --- |
| 悬停左右移动 | 拨快慢针，日差在 −60 ~ +60 s/日 之间连续变化 |
| `←` / `→` | 以 5 s/日 为步长微调快慢针 |
| `↑` / `W` | 表冠上弦（每次 +18% 动力，表冠与发条同步转动） |
| `↓` / `S` | 释放动力 |
| `空格` | 暂停 / 继续走时 |
| `Home` / `End` | 快慢针直接跳到 −60 / +60 端点 |

联动部件：摆轮摆动与游丝收放、擒纵轮逐齿步进、擒纵叉摆动、四级轮系按传动比旋转、秒针、发条螺旋疏密、动力储备尺滑块、调速盘与摆轮夹板上的两处快慢针，以及底部实时读数。

无操作时自动巡演（日差按正弦缓慢摆动）；停止操作约 4.2 秒后恢复巡演。页面离屏时停止动画帧，系统开启「减弱动效」时呈现完整静止姿态。动力耗尽则机芯停摆。

## 真实模型

所有读数、运动和说明文案都从 `build.mjs` 顶部的 `MODEL` 常量推导，构建端与页面运行端共用同一份常量。

| 项 | 值 |
| --- | --- |
| 振频 | 28,800 A/h = 8 滴答/s = 摆轮 4 Hz |
| 擒纵轮 | 15 齿，每滴答放过一齿 → 8 齿/s → 1920 转/小时 |
| 传动比 | 擒纵轮 32 转 = 四番轮（秒轮）1 转 → 秒针 1 转/分 |
| 轮系角比 | 1/1920、1/240、1/32、1（中心轮 / 三番 / 四番 / 擒纵） |
| 摆轮 | θ = 1.9·sin(π·滴答数) rad，每个滴答过零一次 |
| 快慢针 | 摆频 f = 8·(1 + rate/86400) 滴答/s；日差即 `rate` 秒/日 |
| 显示时间 | 滴答数 / 8；偏差 = 显示时间 − 真实时间 |

演示中**只有发条消耗被压缩**（`drainSeconds = 600`），其余均为真实时间与真实比例。

## 项目结构

```
mechanical-watch/
├── README.md              本文件
├── ANATOMY.md             Anatomy 技能介绍（含 GitHub 地址、安装、工作流、本项目落地说明）
├── build.mjs              构建脚本：生成双主题页面 + 几何自检（--audit）
├── kit/
│   └── iso-kit.mjs        等距投影与绘图核心（投影、挤出、线稿、卡片装帧）
├── watch-light.html       浅色成品（自包含，约 270 KB）
├── watch.html             深色成品（自包含，约 270 KB）
└── shots/                 17 张验证截图
    ├── light-desktop.png / dark-desktop.png       桌面全图
    ├── light-detail.png / dark-detail.png         机芯 3× 特写
    ├── light-escapement.png / dark-escapement.png 擒纵机构 5× 特写
    ├── light-corner.png                           表冠 / 秒盘 / 动力尺 3× 特写
    ├── light-phone.png                            390 px 窄屏
    ├── light-hover.png / light-keys.png           悬停态 / 键盘上弦态
    ├── light-times-*.png                          多时刻运动帧
    ├── light-reduced.png                          减弱动效静止态
    └── light-lines.png / dark-lines.png           线端检查标记图
```

## 实现要点

- **单一机制，70+ 零件**：台座 / 主板 / 发条鼓与上弦机构 / 四级轮系与轴承桥 / 杠杆式擒纵 / 摆轮游丝 / 秒盘与调速盘。几何自检口径为 73 件。
- **画家顺序**：按 z 从下到上分层（台座 → 主板 → 轮系 → 擒纵与摆轮 → 桥板夹板 → 外围仪表），同层内按深度排序，保证遮挡关系正确。
- **精确旋转**：旋转件用屏幕仿射矩阵 `M·R(θ)·M⁻¹` 在等距投影平面内转动，每帧只改一个 `transform` 属性；真正重建路径的只有游丝、发条螺旋、快慢针三条，动画开销很低。
- **双主题**：同一份 SVG 由同一循环生成浅色 / 深色两个独立 HTML，深色下高亮件为白色、浅色下为黑色，各有一套线条明度覆盖规则。
- **相机**：azimuth 42°、elevation 36°，viewBox 720×470。

## 验证

```bash
node build.mjs --audit
```

自检覆盖四对齿轮的啮合中心距与齿顶间隙、轴承柱脚是否落在主板内、摆轮↔擒纵叉轴与擒纵轮↔擒纵叉轴间距、零件总数与高亮件数量，当前输出 `audit passed`。

线端检查与截图脚本属于本机 `anatomy` 技能包（[GitHub](https://github.com/wheresryan22/anatomy)，详见 [ANATOMY.md](ANATOMY.md)），**不在本仓库内**（路径因机器而异）：

```bash
SKILL="C:/Users/EDY/.workbuddy/skills/anatomy/scripts"
node "$SKILL/lines.mjs" watch-light.html --out shots/light-lines.png --wait 900
node "$SKILL/capture.mjs" watch-light.html --out shots/light-desktop.png --wait 1200
node "$SKILL/capture.mjs" watch-light.html --out shots/light-escapement.png \
  --zoom 300,250,240,190 --zoom-scale 5 --wait 900
```

已完成的验证结果：几何自检通过；浅色 / 深色线端检查均为 **0 个悬空线端**（约 760 条线）；桌面、390 px 手机、悬停、键盘、多时刻、减弱动效、3× 与 5× 局部共 17 张截图逐张目视确认，浏览器控制台无报错。

## 说明与边界

- 这是**教学图解**，不是机芯仿真器：齿形、桥板轮廓与宝石位置为示意，只有节拍、传动比与计时读数是真实物理。
- 纯等距 SVG，没有管道、线缆或车削件，因此未使用技能包的光线投射审计，改用本图几何的 Node 自检。
- 页面由 [`anatomy`](https://github.com/wheresryan22/anatomy)（等距机械图解助手，MIT，遵循 [Agent Skills](https://agentskills.io) 格式）技能生成，`build.mjs` 头部注释保留了概念映射、真实模型、零件清单、相机与画家顺序的完整设计记录；技能与本项目生成关系的完整说明见 [ANATOMY.md](ANATOMY.md)。
