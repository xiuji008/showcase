# 苏-35 侧卫-E · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**本版以真实实拍照片为主**：01 区为实拍精选台，02 区图集收录 30 张公开实拍照片，不含 AI 生成图与 3D 控制台。

## 目录

```
su35-site/
├── index.html              最终交付：亮色主题 6 板块，可离线双击打开
├── su35.json                内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json           配置副本（脚手架生成）
├── README.md                本说明
├── images/                 30 张真实实拍照片 + 1 张首屏主图 + README.md 来源清单
└── _work/                  图片收集、选图落地与模板派生脚本
    ├── enum_titles.py      Commons 分类树枚举（BFS）→ titles.json
    ├── collect_su35.py     Commons 缩略图批量下载（MD5 拼 thumb URL + weserv 代理）
    ├── fill_api.py         Commons API imageinfo 补齐缺失候选
    ├── make_template.py    从 F-35 实拍模板派生本台模板
    ├── build_site.py       生成 su35.json + 落地语义文件名 + 生成图片清单
    ├── shots.py            选图结果（语义名 ↔ 候选 id）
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
| 01 | 实拍精选台 | 1 张高清实拍主图（可全屏）+ 5 张精选缩略预览，点击放大 |
| 02 | 多角度图集 | **30 张真实实拍照片**：俄军 Su-35S、原型机、航展飞行展示、机动与加力、编队、勇士表演队、座舱与细节、外销机型等观察位 |
| 03 | 性能参数 | 6 张参数卡，尺寸 / 性能 / 动力 / 武器 / 身份 / 航电机动；官方口径差异照录，未公布数值标注 |
| 04 | 公开型号谱系 | Su-35S 俄军量产型、Su-35E / SK 出口型、Su-35BM 901 号原型、早期 Su-27M 同名阶段 |
| 05 | 公开服役与外销记录 | 交付、部署、航展与出口的官方公开节点；只列公开信息，不推测作战细节 |
| 06 | 发展历程 | 1988 早期验证机 → 2008 现行 Su-35 首飞 → 2009 首份合同 → 2014 列装 → 2015 出口 → 2025 持续量产 |

## 图片来源与口径

30 张图集照片 + 1 张首图均为**真实实拍**，来自 **Wikimedia Commons** 收录的俄罗斯国防部 / 苏霍伊 / UAC 官方影像及各国航展摄影师公开发布作品，多数为 CC 授权或公有领域，逐张的原始文件名与来源文件页见 `images/README.md`。图片经 `images.weserv.nl` 统一缩放为 1280px 宽，未做内容修改（仅 JPEG 重编码）。版权归原作者与原发布机构所有。

参数与节点按 **UAC / 苏霍伊官网、俄罗斯国防部与俄技集团公告、中国国防部公开发布及权威媒体**整理，核对日期 2026-12-26。不同来源在翼展、机高、最大速度（马赫数与公里/时）上口径不一的，按 UAC 官方口径照录并在参数卡标注差异；未公布的批次架数、作战细节不做推测。

## 重建

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python _work/make_template.py
python _work/build_site.py                        # 生成 su35.json 并落地图片
python "$SKILL/scripts/scaffold.py" --config su35.json --out . --template _work/site-template.html --force
python _work/build_site.py                        # 覆写 images/README.md 为真实来源清单
python "$SKILL/scripts/verify.py" --site . --no-browser
```

换图：改 `_work/shots.py` 的 `SHOTS` / `FEATURE` / `CUTS` 后重跑 `build_site.py`，再重跑 scaffold 即可。

## 免责声明

照片版权归原作者与原发布机构所有，非 AI 生成，仅供军事科普与爱好者交流参考；参数、型号与历程信息整理自公开官方资料，官方未公布的数值已标注；本页不代表任何官方立场。
