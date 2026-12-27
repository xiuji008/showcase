# 苏-30 侧卫 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**本版以真实实拍照片为主**：01 区为实拍精选台，02 区图集收录 20 张公开实拍照片，不含 AI 生成图与 3D 控制台。

## 目录

```
su30-site/
├── index.html              最终交付：亮色主题 6 板块，可离线双击打开
├── su30.json               内容配置源（改完重跑 scaffold.py 刷新页面）
├── equipment.json          配置副本（脚手架生成）
├── README.md               本说明
├── images/                 21 张真实实拍照片 + README.md 来源清单
│   ├── feature.jpg          Hero 大图 / 实拍精选台主图
│   └── 01-*.jpg ... 20-*.jpg   02 区 20 张图集照片
├── _work/                  图片收集、模板派生与选图脚本、候选拼图与构建日志
│   ├── make_template.py    从技能模板派生「实拍精选台」自定义模板
│   ├── collect_su30.py     Commons 实拍候选批量下载（MD5 推导原图 / 缩略图 URL）
│   ├── fetch_sina.py       新浪军事公开图集实拍下载 + 拼图
│   ├── publish_images.py   选图落地为语义文件名 + 生成图片清单
│   ├── check_gallery.py    浏览器实测 20 张图 naturalWidth > 0
│   ├── site-template.html  派生模板（01 区改为实拍精选台）
│   ├── candidates.json / sina_records.json   候选图来源记录
│   └── *_contact*.jpg      候选拼图（用于目视选图）
└── _verify/                验收截图与验证页
```

## 运行

直接双击 `index.html` 即可离线查看；也可起本地服务：

```bash
python -m http.server 8080 --directory .
# 访问 http://localhost:8080
```

点击任意图片可灯箱放大（附来源说明）；01 区主图支持全屏查看（ESC 或右上角按钮退出）。

## 板块

| 序号 | 板块 | 内容 |
|------|------|------|
| 01 | 实拍精选台 | 1 张高清实拍主图（可全屏）+ 5 张精选缩略预览，点击放大 |
| 02 | 多角度图集 | **20 张真实实拍照片**：盘旋、编队、加力爬升、机腹与进气道、座舱、地勤整备、航展静展、停机坪列阵等观察位 |
| 03 | 性能参数 | 6 张参数卡：基本尺寸 / 重量与载荷 / 飞行性能 / 动力装置 / 武器与航电 / 身份档案；分歧口径逐项标注 |
| 04 | 公开型号谱系 | Su-30（Su-27PU）基本型 / MKK·MK2 共青城线 / MKI 三翼面家族 / SM2 与出口衍生 |
| 05 | 实战与任务表现 | 叙利亚、2019 印巴空战、中国战备演训、俄乌方向与海外演训，先给结论再列任务记录 |
| 06 | 发展历程 | 苏-27PU 立项 → 1989 首飞 → 1996 更名 → 两条出口产线 → 中国 100 架交付 → SM 首飞 → SM2 升级 |

## 图片来源与口径

21 张照片全部为真实实拍：

- **Wikimedia Commons 自由授权实拍 9 张**：俄制各改型飞行、大角度盘旋、迷彩爬升、MAKS 2007 航展静展、停机坪挂载等，按各自 CC BY-SA / 公有领域授权使用。
- **新浪军事公开图集 12 张**：解放军苏-30MKK 训练、整备与飞行影像（含四机编队、加力爬升、座舱、机腹与进气道、落日编队等）。

逐张原始文件名 / 图片地址与来源页见 `images/README.md`。图片统一重采样到最长边 ≤1600 px、JPEG q88，仅做尺寸与编码转换，未修改内容。版权归原作者与原发布机构所有。

参数与节点按**苏霍伊／共青城厂公开页面、俄罗斯国防部与印度 PIB 官方通报、央视／中国军网／环球网／科普中国、维基百科与权威防务统计**整理，核对日期 2026-12-27。家族改型众多，空重（17,700 / 18,400 kg）、最大起飞重量（34,500 / 38,800 kg）、最大速度（Ma 2.0 / MKI 家族约 Ma 1.75）、实用升限（17,300 / 16,300 m）、雷达探测距离与中国引进数量（76+24 / 73+24）等存在多口径，页面照录差异并标注，不做推测；未获公认的战损与单方面声明不予收录。

## 重建

```bash
SKILL="C:/Users/13740/.workbuddy/skills/mil-equipment-showcase"
python _work/make_template.py                       # 派生自定义模板
python "$SKILL/scripts/scaffold.py" --config su30.json --out . --template _work/site-template.html --force
python _work/publish_images.py                      # 选图落地 + 生成来源清单
python "$SKILL/scripts/verify.py" --site .          # 静态检查 + Chrome 截图 + JS 错误
python _work/check_gallery.py                       # 浏览器实测 20 张图全部渲染
```

换图：`python _work/collect_su30.py` / `python _work/fetch_sina.py` 抓候选 → 看 `_work/*_contact*.jpg` 选图 → 改 `_work/publish_images.py` 的 `MAP` 与 `FEATURE` → `python _work/publish_images.py`。

## 验收结果

- 静态检查：占位符 0、6 板块齐全、21 张图片引用缺失 0。
- 浏览器实测：20 张图库图片 `naturalWidth > 0` 全部显示，JS 错误 none。
- 目视确认：首屏亮色主题无污染、实拍精选台主图与全屏按钮正常、图库 8 行网格无空位。

## 免责声明

照片版权归原作者与原发布机构所有，非 AI 生成，仅供军事科普与爱好者交流参考；参数、型号与历程信息整理自公开资料，官方未公布或存在分歧的数值已标注；本页不代表任何官方立场。
