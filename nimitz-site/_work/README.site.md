# 尼米兹级 · 展示台

军事爱好者系列展示台之一，纯静态单页站点，亮色主题 + 六大板块。**01 区为「实拍精选台」（主视觉大图 + 5 张精选缩略），02 区图集收录 30 张公开真实实拍照片**，首屏 Hero 背景亦为真实实拍；摄影类图片不含 AI 生成图、不含 3D 渲染图。

## 目录

```
nimitz-site/
├── index.html              最终交付：亮色主题 6 板块单页（双击即可离线浏览）
├── nimitz.json             内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json          配置副本（脚手架生成）
├── README.md               本说明
├── images/                 30 张图集实拍 + feature.jpg + stage.jpg + README.md 逐张来源清单
└── _work/                  图片采集脚本、候选缩略图、拼图、模板与构建脚本
    ├── enumerate.py        Commons 分类枚举 + 打分精选（curl 通道）
    ├── collect.py          1280px 缩略图下载 + 拼图
    ├── shots.py            视觉选片结果（语义文件名 ↔ 候选编号）
    ├── content.py          页面文案与参数配置
    ├── build_site.py       生成 nimitz.json / 发布图片 / 生成来源清单
    ├── make_template.py    从技能模板派生「实拍精选台」模板
    └── site-template.html  派生模板
```

## 运行

直接双击 `index.html` 即可离线查看；也可起本地服务：

```bash
python -m http.server 8080 --directory .
# 访问 http://localhost:8080
```

任意图片点击可灯箱放大；01 区主图支持「⛶ 全屏查看大图」与 ESC 退出。

## 板块

| 序号 | 板块 | 内容 |
|------|------|------|
| 01 | 实拍精选台 | 1 张高清实拍主视觉 + 5 张精选缩略预览，全部可放大；主图另有一张独立实拍 |
| 02 | 多角度图集 | **30 张真实实拍照片**：10 艘同级舰的航行、编队、俯视全甲板、舰岛、飞行甲板作业、弹射起飞与着舰、海上补给、港口与阅兵等观察位 |
| 03 | 性能参数 | 6 张参数卡：舰体尺度 / 排水量与航速 / 核动力装置 / 航空作业设施 / 舰载机与编制 / 舰电与自卫武备；分歧口径逐项标注 |
| 04 | 公开批次划分 | 早期批次（CVN-68~70）/ 中期批次（CVN-71~75）/ 后期批次（CVN-76~77）/ 福特级接替（CVN-78/79）；注明官方不作子级区分 |
| 05 | 公开任务表现 | 1980 鹰爪行动、1991 沙漠风暴、2001 持久自由、2003 伊拉克自由、2020 全球部署、2025 最后一次部署等节点 |
| 06 | 发展历程 | 1968 开工 → 1972 下水 → 1975 首舰服役 → 1998 首次 RCOH → 2009 末舰服役 → 2017 福特级入列 → 2026 最后航渡 → 2027 停用规划 |

## 图片与资料口径

30 张图集照片、首屏 Hero 背景与 01 区主图均为**真实实拍**：来源为 Wikimedia Commons 收录的美国海军官方照片（U.S. Navy photo，公有领域）为主，另有少量港口 / 航展公开摄影作品，多为公有领域或 CC 授权，逐张原始文件名与来源文件页见 `images/README.md`。版权归原作者与原发布机构所有。

参数与节点按公开资料汇编（美国海军官方发布 / NHHC / Naval Vessel Register / HII 纽波特纽斯 / USNI News / 维基百科等，核对至 2026-12）；满载排水量、最大航速、舰载机联队规模、自卫武器数量、弹射器与拦阻索型号分界等存在批次与口径差异，页面逐项标注，官方未公布的数值不做推测。

## 重建

只改文字 / 图片 → 改 `nimitz.json`（或 `content.py` + `shots.py`）后重跑脚手架，最后还原 README：

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python "$SKILL/scripts/scaffold.py" --config nimitz.json --out . \
  --template _work/site-template.html --force
python _work/build_site.py          # 还原 README.md 并刷新图片清单
python "$SKILL/scripts/verify.py" --site . --no-browser
```

完整图片采集链路：

```bash
python -u _work/enumerate.py   # 分类枚举 + 打分精选 + imageinfo
python -u _work/collect.py     # 下载 1280px 缩略图 + 拼图
# 目视拼图后写 _work/shots.py
python _work/build_site.py     # 生成配置、发布图片、生成来源清单
```

## 免责声明

图集与首图均为公开发布的真实实拍照片（经 Wikimedia Commons 等公开渠道收录，多为美国海军官方公有领域影像），非 AI 生成；参数、批次与历程信息整理自公开资料，官方未公布或口径分歧的数值已标注。仅供爱好者交流参考，不代表任何官方立场。
