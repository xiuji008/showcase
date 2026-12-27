# 苏-57 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**本版以真实实拍照片为主**：01 区为实拍精选台，02 区图集收录 34 张公开实拍照片，不含 AI 生成图与 3D 控制台。

## 目录

```
su57-site/
├── index.html              最终交付：亮色主题 6 板块，可离线双击打开
├── su57.json               内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json          配置副本（脚手架生成）
├── README.md               本说明
├── images/                 36 张真实实拍照片（34 图集 + 首屏 Hero + 01 区主图）+ README.md 来源清单
│   └── _candidates/        Commons 候选原图（选图底稿，约 130 张）
└── _work/                  图片收集与模板派生脚本、候选拼图、构建日志
    ├── enumerate.py         Commons 分类 BFS 枚举（20 个分类 / 169 个文件）
    ├── collect.py          API 取 1280px 缩略图 → 并发下载 → 生成拼图
    ├── fetch_missing.py    首轮漏下图片的代理补抓
    ├── make_template.py    从技能模板派生「实拍精选台」自定义模板
    ├── publish_images.py   选图落地为语义文件名 + 生成图片清单
    ├── site-template.html  派生模板（01 区改为实拍精选台）
    ├── cat_files.json      分类→文件名枚举结果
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
| 01 | 实拍精选台 | 1 张公开高清实拍主图（可全屏，与首屏 Hero 为不同照片）+ 5 张精选缩略预览，点击放大 |
| 02 | 多角度图集 | **34 张真实实拍照片**：T-50 原型机、量产 Su-57、Su-57E 出口型，飞行、编队、起飞、盘旋、跨音速凝结云、航展、静态展示、座舱、矢量尾喷、弹舱、涂装与地勤等观察位 |
| 03 | 性能参数 | 6 张参数卡：基本尺寸 / 飞行性能 / 动力装置 / 武器挂载 / 身份档案 / 隐身航电；官方未公布数值标注「公开资料未披露」或注明为公开汇编口径 |
| 04 | 公开型号谱系 | 量产型 / 出口型 Su-57E /「新技术构型」改进批次 / Su-57D 双座型 |
| 05 | 公开任务表现 | 2018 叙利亚测试、2022 年后特别军事行动公开节点、珠海与迪拜航展公开信息 |
| 06 | 发展历程 | 2001 PAK FA 立项 → 2010 首飞 → 2019 76 架合同 → 2020 量产交付 → 2026 双座型首飞 |

## 图片来源与口径

36 张照片均为真实实拍，来自 **Wikimedia Commons** 收录的公开影像（俄国防部与 UAC 发布照片、莫斯科 / 迪拜 / 珠海等航展现场摄影、茹科夫斯基试飞场与库宾卡基地公开拍摄），多为 CC BY-SA / CC BY 授权或公有领域，逐张的原始文件名与来源文件页见 `images/README.md`。图片经 Wikimedia 缩略图服务统一缩放为 1280px 宽，未做内容修改（仅 JPEG 重编码）。版权归原作者与原发布机构所有。

参数与节点按**俄技集团 / UAC、俄国防部与塔斯社公开通报，以及新华社、中国军网 / 解放军报、参考消息等权威媒体**整理，核对日期 2026-12-27。俄方官方从未发布完整参数表：官方稿件只反复给出「约 2,600 km/h、亚音速实用航程 5,500 km、最大战斗载荷 10 t」等概括性表述；机长、翼展、机高、升限等为公开汇编数值且口径不一，页面已逐项标注。RCS、累计交付架数、超音速巡航量化指标等未公布项不作推测；网络流传的空战击落战果无官方确认，不予采信。

## 重建

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python _work/make_template.py                       # 派生自定义模板
python "$SKILL/scripts/scaffold.py" --config su57.json --out . --template _work/site-template.html --force
python _work/publish_images.py                        # scaffold 会覆盖 README，须在其后执行
python "$SKILL/scripts/verify.py" --site . --no-browser
```

换图：`python _work/enumerate.py` / `python _work/collect.py` 抓候选 → 看 `_work/contact*.jpg` 选图 → 改 `_work/publish_images.py` 的 `MAP` / `FEATURE` / `STAGE` → `python _work/publish_images.py`。

## 免责声明

照片版权归原作者与原发布机构所有，非 AI 生成，仅供军事科普与爱好者交流参考；参数、型号与历程信息整理自公开官方资料与权威媒体，俄方未公布的数值已标注；本页不代表任何官方立场。
