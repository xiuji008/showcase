# F-35 闪电 II · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**本版以真实实拍照片为主**：01 区为实拍精选台，02 区图集收录 20 张公开实拍照片，不含 AI 生成图与 3D 控制台。

## 目录

```
f35-site/
├── index.html              最终交付：亮色主题 6 板块，可离线双击打开
├── f35.json                内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json          配置副本（脚手架生成）
├── README.md               本说明
├── images/                 21 张真实实拍照片 + README.md 逐张来源清单
└── _work/                  图片收集与模板派生脚本、候选图与拼图、构建日志
    ├── collect_f35.py      Commons 缩略图批量下载（MD5 拼 thumb URL）
    ├── fill_proxy.py       经 images.weserv.nl 代理补齐候选（绕开 429 限流）
    ├── make_template.py    从技能模板派生「实拍精选台」自定义模板
    ├── publish_images.py   选图落地为语义文件名 + 生成图片清单
    ├── site-template.html  派生模板（01 区改为实拍精选台）
    ├── _candidates/        50 张候选实拍缩略图（1280px）
    ├── candidates.json     候选图片的 Commons 原始文件名与来源页
    └── contact*.jpg        候选拼图（5×5，用于目视选图）
```

## 运行

直接双击 `index.html` 即可离线查看；也可起本地服务：

```bash
python -m http.server 8080 --directory .
# 访问 http://localhost:8080
```

点击任意图片可灯箱放大；01 区主图支持全屏查看（ESC 或右上角按钮退出）。

## 板块

| 序号 | 板块 | 内容 |
|------|------|------|
| 01 | 实拍精选台 | 1 张官方高清实拍主图（可全屏）+ 5 张精选缩略预览，点击放大 |
| 02 | 多角度图集 | **20 张真实实拍照片**：全机俯视与侧面轮廓、F-35C 舰载型与航母甲板、四机编队、以色列 F-35I、加力与跨音速水汽锥、夜间任务、空中加油、红旗军演、航展静展、机鼻弹舱与座舱细节、地勤挂载等 |
| 03 | 性能参数 | 6 张参数卡，尺寸 / 性能 / 动力 / 武器 / 身份 / 隐身航电；官方未公布数值标注「公开资料未披露」 |
| 04 | 公开型号谱系 | F-35A CTOL / F-35B STOVL / F-35C CV 三型差异 |
| 05 | 实战与任务表现 | 以色列、美国陆战队 / 空军、英国的公开实战节点与官方 Fast Facts 规模口径 |
| 06 | 发展历程 | 2001 X-35 中标 → 2006 首飞 → 三型 IOC → 2024 全速生产 → 2026 交付 1,400+ 架 |

## 图片来源与口径

20 张图集照片 + 1 张首图均为真实实拍，来自 **Wikimedia Commons** 收录的各国军方 / 官方摄影师公开发布影像（美国空军、海军、海军陆战队，以色列空军，澳大利亚皇家空军等），多数为美国政府作品（公有领域）或 CC BY 授权，逐张的原始文件名与来源文件页见 `images/README.md`。图片统一缩放为 1280px 宽，未做内容修改（仅 JPEG 重编码）。版权归原作者与原发布机构所有。

参数与节点按**洛克希德·马丁官方 F-35 Fast Facts（2026-11）/ A·B·C 产品卡、美国国防部与美军官网、美国国会研究处报告及权威媒体**整理，核对日期 2026-12-26。官方只给「磅级」「大于值」「台架额定推力」的项目照录口径；RCS、推重比等未公布数值不做推测。

## 重建

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python _work/make_template.py                       # 派生自定义模板
python "$SKILL/scripts/scaffold.py" --config f35.json --out . --template _work/site-template.html --force
python "$SKILL/scripts/verify.py" --site . --no-browser
```

> 注意：重跑 scaffold.py 会覆盖 `README.md`，需从本文件内容恢复。

换图：`python _work/collect_f35.py` / `python _work/fill_proxy.py` 抓候选 → 看 `_work/contact*.jpg` 选图 → 改 `_work/publish_images.py` 的 `MAP` 与 `FEATURE` → `python _work/publish_images.py`。

## 免责声明

照片版权归原作者与原发布机构所有，非 AI 生成，仅供军事科普与爱好者交流参考；参数、型号与历程信息整理自公开官方资料，官方未公布的数值已标注；本页不代表任何官方立场。
