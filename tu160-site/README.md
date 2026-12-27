# 图-160 白天鹅 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。亮色主题、6 大板块，内嵌可拆解的 3D 结构透视控制台。
**摄影类图片为公开来源的真实照片**（非 AI 生成）：Wikimedia Commons 自由授权实拍 18 张 + 公开媒体报道图片 3 张，共 21 张；
图库 02 区一次展示 20 张，覆盖正面、前侧、空中巡航、大角度盘旋、编队、起飞爬升、航展静态展示、座舱与仪表板等观察位。

**本目录为自包含项目目录**：配置源、3D 源码、构建/审片产物与成品站点全部收纳在此，移动整个 `tu160-site/` 即可完整迁移。

## 目录

```
├── index.html                  站点页面（单文件融合版，Shadow DOM 内嵌 3D，无 iframe，可双击离线打开）
├── index.iframe.backup.html    融合前的 iframe 版备份
├── equipment.json              内容配置副本（改 tu160.json 后重跑 scaffold.py → fuse.py 刷新页面）
├── tu160.json                  原始内容配置源（含全部板块文案与 21 张照片清单）
├── teardown.html               3D 控制台独立入口（自包含离线页）
├── README.md                   本说明
├── TEARDOWN.md                 3D 模型来源与复现说明（十节完整版）
├── tu160-sim/                  3D 控制台源码（kin / airframe / stage / console / main / style / verify）
├── teardown-out/               构建与审片产物
│   ├── dist/tu160-sim.html      构建产物（约 735 KB，自包含）
│   └── check/*.png              导览分镜 00..09 + 交互状态 i0..i6
└── images/                     图片素材，清单见 images/README.md
    ├── hero.jpg                Hero 大图（真实照片，飞行中展开翼）
    ├── *.jpg                   20 张图库真实照片
    └── teardown-preview.png / struct-*.png   5 张 3D 结构静帧
```

## 六大板块

| 序号 | id | 内容 |
|------|----|------|
| 01 | `stage-sec` | 3D 结构透视台（10 个公开子系统、拆解程度 + 机翼后掠角双滑块、实体/透视/剖面、6 视角、自动导览） |
| 02 | `gallery-sec` | 多角度图集（**20 张真实照片**，灯箱放大并附来源说明） |
| 03 | `spec-sec` | 性能参数（6 张卡：基本尺寸 / 重量与载荷 / 飞行性能 / 动力装置 / 武器与航电 / 身份档案） |
| 04 | `variant-sec` | 公开型号谱系（Tu-160 基本型 / Tu-160M 深度现代化 / 全新制造 Tu-160M / Tu-160SK 与 M2 称谓） |
| 05 | `combat-sec` | 实战与任务表现（先给 2015 叙利亚首次实战、2022 年后防区外发射的结论） |
| 06 | `timeline-sec` | 发展历程（1970s 立项 / 首飞 / 量产 / 服役 / 苏联解体与移交 / 复产与交付） |

## 运行

单文件融合版 `index.html` 可直接双击离线打开。也可用 HTTP 服务预览：

```bash
python -m http.server 8080
# 访问 http://localhost:8080
```

改内容：编辑 `tu160.json` → 重跑 `scaffold.py --force` → 重跑 `fuse.py`。**不要直接编辑融合后的 `index.html`**（795 KB 构建产物，会被覆盖）。脚本以当前目录为输入/输出基准，运行时请 `cd` 到本目录。

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python "$SKILL/scripts/scaffold.py" --config tu160.json --out . --force
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/tu160-sim.html --title "图-160 3D 结构透视台" --force
python "$SKILL/scripts/verify.py" --site .
```

## 3D 模型来源

3D 控制台由 `teardown` kit（[elvarofficial/teardown](https://github.com/elvarofficial/teardown)，MIT）自建，源码在本目录 `tu160-sim/`。
10 个子系统与「机翼后掠角」滑块为本次新增：外翼绕枢轴连续旋转，示意 20° 展开 → 65° 全后掠。
复现命令、几何说明、融合适配与许可见 [TEARDOWN.md](./TEARDOWN.md)。

## 资料口径

参数与事件只采信俄方公开通报与权威公开资料（新华社、中国军网、科普中国、参考消息、人民网、ISW 每日战况评估、俄国防部与塔斯社公开通报，截至 2026 年 12 月）。
官方公开口径为机长 54.1 m、展开翼展 55.70 m（20°）/ 全后掠 35.60 m（65°）、机高 13.1 m、最大起飞重量 275 t、内置最大载弹 40 t、最大速度 Ma 2.05、4 × NK-32 发动机；
首飞 1981-12-18（部分资料记 19 日）、1987 年 4 月入役。**航程与实用升限等因剖面 / 来源不同存在多个数值，页面标注差异而不作推测**；产量、在役架数与战果均采用保守表述。
「Tu-160M2」属 2017—2018 年过渡称谓，现官方与主流报道统一称 Tu-160M，不作为独立型号收录。
3D 只呈现公开外形与通用机构，不含未公开内部构造。

## 免责声明

摄影类图片为公开来源的真实照片（Wikimedia Commons 自由授权实拍与公开媒体报道图片，版权归原作者与原发布机构所有），非 AI 生成；
3D 结构透视模型为公开外形与通用机构的科普示意，不代表工程图纸；参数与型号信息整理自公开资料，仅供爱好者交流参考。
