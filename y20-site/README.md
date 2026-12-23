# 运-20 鲲鹏 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。亮色主题、6 大板块，内嵌可拆解的 3D 结构透视控制台。
**图集为官方公开发布的实拍照片**（非 AI 生成），来源为中国军网 / 新华社 / 解放军报 / 央视，含第十六届中国航展现场图。

**本目录为自包含项目目录**：配置源、3D 源码、构建产物与成品站点全部收纳在此，移动整个 `y20-site/` 即可完整迁移。

## 目录

```
├── index.html                  站点页面（单文件融合版，Shadow DOM 内嵌 3D，无 iframe，可双击离线打开）
├── index.iframe.backup.html    融合前的 iframe 版备份
├── equipment.json              内容配置副本（改 y20.json 后重跑 scaffold.py → fuse.py 刷新页面）
├── y20.json                    原始内容配置源（含全部板块文案与图片清单）
├── teardown.html               3D 控制台独立入口（自包含离线页）
├── README.md                   本说明
├── TEARDOWN.md                 3D 模型来源与复现说明（十节完整版）
├── y20-sim/                    3D 控制台源码（kin / airframe / stage / console / main / style / verify）
├── teardown-out/               构建与审片产物
│   ├── dist/y20-sim.html       构建产物（约 734 KB，自包含）
│   └── check/*.png             导览分镜 00..09 + 交互状态 i0..i5
└── images/                     图片素材，清单见 images/README.md
    ├── hero.jpg                Hero 大图（第十二届中国航展静态展示）
    ├── *.jpg                   9 张官方公开实拍照片
    └── teardown-preview.png / struct-*.png   5 张 3D 结构静帧
```

## 六大板块

| 序号 | id | 内容 |
|------|----|------|
| 01 | `stage-sec` | 3D 结构透视台（10 个公开子系统、拆解程度 + 尾门/装载姿态双滑块、实体/透视/剖面、6 视角、自动导览） |
| 02 | `gallery-sec` | 多角度图集（9 张官方实拍，灯箱放大） |
| 03 | `spec-sec` | 性能参数（6 张卡：基本尺寸 / 载荷与货舱 / 飞行性能 / 动力装置 / 航电与装载构型 / 身份档案） |
| 04 | `variant-sec` | 公开型号谱系（运-20A / 运油-20 / 运-20B / 运-20F-100） |
| 05 | `combat-sec` | **任务与运用表现**（按 transport 品类调整标题；先给「无公开实战交战记录」结论） |
| 06 | `timeline-sec` | 发展历程（立项 / 首飞 / 亮相 / 列装 / 运油-20 / 运-20B 受阅 / 首次参展） |

> 模板对 `transport` 品类做了两处文案微调：05 区标题「任务与运用表现」、导航「任务运用」。
> 若重跑 `scaffold.py --force`，需同步重新应用这两处修改（板块 id 与顺序不变）。

## 运行

单文件融合版 `index.html` 可直接双击离线打开。也可用 HTTP 服务预览：

```bash
python -m http.server 8080
# 访问 http://localhost:8080
```

改内容：编辑 `y20.json` → 重跑 `scaffold.py --force` → 重跑 `fuse.py`。**不要直接编辑融合后的 `index.html`**（787 KB 构建产物，会被覆盖）。脚本以当前目录为输入/输出基准，运行时请 `cd` 到本目录。

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python "$SKILL/scripts/scaffold.py" --config y20.json --out . --force
python "$SKILL/scripts/fuse.py" --site . --model teardown-out/dist/y20-sim.html --title "运-20 3D 结构透视台" --force
python "$SKILL/scripts/verify.py" --site .
```

## 3D 模型来源

3D 控制台由 `teardown` kit（[elvarofficial/teardown](https://github.com/elvarofficial/teardown)，MIT）自建，源码在本目录 `y20-sim/`。
复现命令、几何说明、融合适配与许可见 [TEARDOWN.md](./TEARDOWN.md)。

## 资料口径

参数与事件只采信官方公开发布与权威媒体报道（航空工业集团、国防部、新华社 / 新华网、人民日报、解放军报、中国军网、央视、中国科技馆展板，截至 2026 年 12 月）。
官方公开口径为机长 47 m、翼展 45 m、机高 15 m、最大起飞重量 220 吨级、载重超 66 t、航程大于 7,800 km、实用升限 13,000 m、最大时速 ≥800 km/h；
首飞 2013-01-26、列装 2016-07-06。**货舱精确尺寸、巡航速度、发动机具体型号、运-20B 产量等一律标注「公开资料未披露」**，媒体估算与外媒转引数值不作为性能数据。
无公开实战交战记录即如实说明，不以演训或救援任务替代战果；塞尔维亚任务所运物资种类、海外撤侨等无中方官方确认的说法不予收录。
3D 只呈现公开外形与通用机构，不含未公开内部构造。

## 免责声明

图集为官方公开发布的实拍照片（中国军网 / 新华社 / 解放军报 / 央视，含第十六届中国航展现场图），版权归原作者与原发布机构所有；
3D 结构透视模型为公开外形与通用机构的科普示意，不代表工程图纸；参数与型号信息整理自公开资料，仅供爱好者交流参考。
