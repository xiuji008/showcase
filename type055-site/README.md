# 055 型驱逐舰 · 万吨大驱展示台

军事爱好者系列展示台之一，纯静态单页站点。亮色主题、6 大板块，内嵌可拆解的 3D 结构透视控制台。

**本目录为自包含项目目录**：配置源、3D 源码、构建产物与成品站点全部收纳在此，移动整个 `type055-site/` 即可完整迁移。

## 目录

```
├── index.html                  站点页面（单文件融合版，Shadow DOM 内嵌 3D，无 iframe，可双击离线打开）
├── index.iframe.backup.html    融合前的 iframe 版备份（改配置重跑 scaffold 时会重新生成）
├── equipment.json              内容配置（scaffold.py 输出的站点配置，改完重跑 scaffold.py → fuse.py 刷新页面）
├── type055.json                原始内容配置源（scaffold.py 的输入，含板块文案与图片清单）
├── teardown.html               3D 控制台独立入口（可经 HTTP 打开；file:// 下建议使用融合版 index.html）
├── README.md                   本说明
├── TEARDOWN.md                 3D 模型来源与复现说明（十节完整版）
├── type055-sim/                3D 控制台源码（kin / airframe / stage / console / main / style / verify）
├── teardown-out/               构建与审片产物
│   ├── dist/type055-sim.html   构建产物（约 731 KB，自包含）
│   └── check/*.png             导览分镜 00..09 + 交互状态 i0..i4
└── images/                     图片素材，清单见 images/README.md
    ├── formation.png           Hero 编队航行大图
    ├── side.png / front.png    侧面航行 / 正面舰艏
    ├── top.png / vls.png       俯视甲板 / 垂发单元特写
    ├── mast.png                一体化桅杆特写
    └── teardown-preview.png / struct-*.png   5 张 3D 结构静帧
```

## 六大板块

| 序号 | id | 内容 |
|------|----|------|
| 01 | `stage-sec` | 3D 结构透视台（10 个公开子系统、拆解滑块、实体/透视/剖面、6 视角、自动导览） |
| 02 | `gallery-sec` | 多角度图集（灯箱放大） |
| 03 | `spec-sec` | 性能参数（6 张卡：舰体尺度 / 排水量动力 / 主炮近防 / 垂发雷达 / 航空反潜 / 身份档案） |
| 04 | `variant-sec` | 批次与改装（第一批次 8 艘 / 第二批次 / 珠海舰 183 / 口径说明） |
| 05 | `combat-sec` | 演训与任务表现（先说结论：无公开实战战果） |
| 06 | `timeline-sec` | 发展历程（下水 / 阅兵 / 入列 / 家族壮大 / 第二批次 / 公众开放） |

## 运行

单文件融合版 `index.html` 可直接双击离线打开。也可用 HTTP 服务预览：

```bash
python -m http.server 8080
# 访问 http://localhost:8080
```

改内容：编辑 `type055.json` → 重跑 `scaffold.py --force` → 重跑 `fuse.py`。**不要直接编辑融合后的 `index.html`**（781 KB 构建产物，会被覆盖）。注意脚本以当前目录为输入/输出基准，运行时请 `cd` 到本目录。

## 3D 模型来源

3D 控制台由 `teardown` kit（[elvarofficial/teardown](https://github.com/elvarofficial/teardown)，MIT）自建，源码在本目录 `type055-sim/`。
复现命令、几何说明、融合适配与许可见 [TEARDOWN.md](./TEARDOWN.md)。

## 资料口径

参数与事件只采信官方公开发布与权威媒体报道（新华社/新华网、央视、中国军网、人民网、央广网，截至 2026 年 12 月）。
官方仅确认「满载排水量超 1.2 万吨、全长近 180 米、最大宽度超 20 米、112 单元通用垂发」；其余精确数值多为媒体估算，页面已标注。
无公开实战战果即如实说明，不以训练替代战果。中国海军始终称「驱逐舰」，未采用北约「Renhai」或美方「CG 巡洋舰」分类。
3D 只呈现公开外形与通用机构，不含未公开内部构造。

## 免责声明

页面图片为 AI 生成示意图，3D 结构透视模型为公开资料科普示意，参数与型号信息整理自公开资料，仅供爱好者交流参考。
