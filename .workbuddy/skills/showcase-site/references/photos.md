# 实拍图集规范（Wikimedia Commons）

图库只放**真实实拍照片**：不放 AI 生成图，不放 3D 渲染冒充实拍。照片来自 Wikimedia Commons 等公开渠道，逐张登记来源，版权归原摄影者与原发布机构。

## 1. 找图

- 在 <https://commons.wikimedia.org> 按英文型号搜索（如 `F-22 Raptor`、`J-20`、`Type 055`），进入分类页（`Category:…`）浏览更全。
- 优先级：军方官方公开照片（多为公有领域，如 U.S. Air Force / U.S. Navy photo）> 航展与航空摄影（CC BY / CC BY-SA）> 其他。
- 覆盖这些观察位，每个观察位至少 1 张：整体侧前 / 正面 / 顶部或俯视、飞行或航行状态、地面 / 码头状态、细节（座舱、弹舱、舰岛、垂发）、编队 / 同级舰、航展 / 特殊视角。
- 记录 Commons 文件名时**必须与页面标题逐字一致**（含标点、括号、大小写），否则缩略图地址会 404。

## 2. 下载

把文件名写进 `<site>/_work/titles.txt`（每行一个，`#` 开头为注释），然后：

```bash
python <skill>/scripts/collect.py --site ./f22-site --titles ./f22-site/_work/titles.txt
```

脚本行为：

- 按 MediaWiki 的 md5 规则拼出 `upload.wikimedia.org` 缩略图地址，宽度 960（失败自动降到 500）
- 保存为 `images/real/r01.jpg …`（JPEG q88），原始下载不进图库
- 每张成功后即写入 `_work/photos.json`（`id` / `title` / `url` / `page` / `size` / `bytes`），**可随时中断再续传**，已下载的自动跳过
- 结束时生成联系表 `_work/contact.jpg`（5 列，带编号与尺寸）

网络不通或被限流（429）时降低频率、分批加 `--limit 20`；不要换到来路不明的图床。

## 3. 挑选与重命名

1. 打开 `_work/contact.jpg` 目视筛选：剔除模糊、主体过小、带水印、重复构图、无法确认型号的图。
2. 选中的图从 `images/real/` 复制到 `images/`，按**语义**重命名：`front-quarter.jpg`、`side-profile.jpg`、`formation.jpg`、`airshow.jpg`、`cockpit.jpg`、`deck-top.jpg`…；不要保留 `r07.jpg` 这类编号名，也不要用 Commons 长文件名。
3. Hero 另选一张主体偏上、底部留白的图，命名为 `hero.jpg`（或沿用 `feature.jpg` / `formation.png`）。
4. 图库数量按素材质量定（现有站点 6–38 张），宁可少而精。

## 4. 登记到配置

在 `<id>.json` 的 `gallery.items` 中每张一条：

```json
{"file": "front-quarter.jpg", "cap": "经典侧前方视角", "sub": "FRONT-QUARTER VIEW",
 "alt": "F-22 巡航中的经典侧前方俯视实拍", "size": "wide",
 "full": "F-22 巡航中的经典侧前方视角，可见菱形机翼、进气道与双垂尾布局。维基共享资源收录的常用主图。 · Wikimedia Commons · F-22 Raptor edit1.jpg"}
```

- `cap` 中文标题，`sub` 英文副标（可带年份），`alt` 无障碍描述，`size` 为 `wide`（16:9）或 `tall`（4:3）
- `full` 是灯箱大图说明：拍摄背景 + 「· Wikimedia Commons · 原始文件名」，原始文件名必须与 `_work/photos.json` 一致
- `gallery.desc` 写清来源与版权说明

## 5. 来源清单

更新 `images/README.md`（`scaffold.py` 生成的骨架后手动补充），格式参考 `f22-site/images/README.md`：

| 文件名 | 中文标题 | 布局 | Commons 原始文件名 |
| --- | --- | --- | --- |

文首说明两类图片（实拍照片 / 3D 审片静帧）的数量与来源，并注明「全站无 AI 生成图」；实拍图版权归原摄影者与原发布机构。

## 6. 检查点

- `python <skill>/scripts/verify.py --site <站点> --no-browser` → 图片缺失 0 张
- 每张图库图的 `full` 都含 Commons 原始文件名，且能在 `_work/photos.json` 中找到
- `images/real/` 与 `_work/photos.json` 一并提交，作为来源凭证
- `grep -rn "AI 生成\|AI 生成示意" <站点>` 不得命中页脚、README、图库说明

## 7. 老站点迁移：AI 示意图 → 真实实拍

早期站点（如 `j10-site` 迁移前）的 Hero 与图库用的是 AI 生成 `.png`。迁移时按下面顺序做，不要跳步：

1. **盘点**：列出 `images/*.png` 中除 `struct-*.png`、`teardown-preview.png` 之外的文件，这些全部是待替换对象；对照 `equipment.json` 的 `heroImage` 与 `gallery.items`。
2. **找图下载**：按第 1–2 节补齐 `_work/titles.txt`，跑 `collect.py`，用 `_work/contact.jpg` 挑图。目标是每个原有观察位（侧 / 正 / 顶 / 飞行 / 细节 / 编队）都有对应的实拍；找不到的角度直接去掉该条目，不保留 AI 图。
3. **替换文件**：选中的图复制到 `images/` 并按语义重命名为 `.jpg`（`side-profile.jpg`、`front-view.jpg`、`in-flight.jpg` …）；**删除旧的 AI `.png`**，不要留在仓库里。
4. **改配置**：`equipment.json` 的 `heroImage`、`gallery.items`（每条补 `full`）、`footerNote` 同步；`gallery.desc` 改为「图集为公开渠道收录的真实实拍照片，版权归原摄影者与原发布机构」。
5. **改页面**：融合版站点直接改 `index.html` 与 `index.iframe.backup.html` 两处，或改 backup 后 `unfuse.py` → `fuse.py` 重新融合。图库条目的 `data-full` / 说明文字要与 JSON 一致。
6. **改文档**：`images/README.md` 改为逐张来源表并写明「全站无 AI 生成图」；站点 `README.md` 免责声明去掉「AI 生成」。
7. **重跑缩略图与验收**：Hero 换了图必须重跑 `thumb.py`，否则聚合页卡片仍是旧 AI 图；然后 `verify.py --no-browser`，再用浏览器目视确认 Hero 与图库。
8. **登记**：聚合页 `SITES` 里该站点的 `shots` 数量按新图库更新。
