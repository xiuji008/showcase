# 登记进聚合页

仓库根目录的 `index.html` 是全部展示台的聚合页，`README.md` 是项目说明。新建站点后必须同步登记下面每一处，否则聚合页看不到新装备。

## 1. 缩略图

```bash
python <skill>/scripts/thumb.py --site ./f22-site
# → assets/thumbs/f22.webp（720×450，从站点 index.html 的第一张背景图裁切）
python <skill>/thumb.py --site ./f22-site --image images/hero.jpg --focus 0.5,0.4   # 指定图片与裁切重心
```

`assets/thumbs/` 不在 Git 历史里时误删无法恢复，生成后尽快提交。

## 2. `index.html`

按顺序改 5 处：

1. **`SITES` 数组**（`<script>` 内）追加一条，放在**同一 `cat` 的最后一条之后**。字段：

   ```js
   { id: "f22", cat: "fighter", origin: "美国", name: "F-22", en: "LOCKHEED MARTIN F-22A · RAPTOR",
     nickname: "猛禽", td: true, shots: 25,
     stats: [["18.92m","机长"],["Ma 2.25","最大速度"],["1997","首飞"]],
     desc: "一句话简介（约 80 字，取自 equipment.json 的 hero.sub 改写）。" },
   ```

   - `cat` 只能是 `fighter` / `bomber` / `carrier` / `ship`（对应 `CATS`）
   - `origin` 只能是 `中国` / `美国` / `俄罗斯`（对应 `ORIGINS`）；新增国家要同时加进 `ORIGINS`
   - `td` 表示是否有 3D 结构透视台（站点里有 `teardown.html` 即为 `true`）
   - `shots` 为图库张数（`equipment.json` 里 `gallery.items` 的长度）

2. **Hero 副标题**：`<h1>` 里的 `<span class="en">17 STATIONS · …` 改成新的站点总数。

3. **项目概况表**（`#about` 区的 `.facts`）：
   - `展示台数量`：「17 个，分属 4 个装备类别」→ 新总数（新增类别时同步改类别数）
   - `覆盖国家`：「中国 9 · 美国 4 · 俄罗斯 4」→ 按 `origin` 重新计数
   - `3D 结构透视台`：「16 个展示台内嵌…」→ `td: true` 的数量
   - `实拍图集`：「合计 330 余张…」→ 所有 `shots` 之和

4. **链接一览表**（`#quick` 区的静态 `<table>`）：在对应类别分组下加一行，类别标题里的数量（如「战斗机 · 9 个展示台」）加一；新增类别时整组新增（含 `<tr class="cat-row">` 标题行）。

   ```html
   <tr><td>F-22</td><td>F-22 猛禽<span class="pill no">美国</span></td><td>一句话看点</td><td><a href="f22-site/index.html">进入展示台</a></td></tr>
   ```

5. **链接一览的说明文字**：「全部 17 个展示台的直达链接」→ 新总数。

Hero 下方的统计条（展示台 / 类别 / 3D / 国家）由脚本从 `SITES` 自动计算，不用改。

## 3. `README.md`

1. 开头段落「为 17 个经典装备各建一个独立展示台」→ 新总数。
2. 「展示台一览」表格加一行：`| 类别 | 名称 | [目录](./f22-site/) | 有 / 无 3D |`，放在同类别末尾。
3. 若站点目录结构与「目录结构」一节描述不同（例如没有 `teardown.html`），在该节补一句说明。

## 4. GitHub Pages

`.github/workflows/pages.yml` 用 `*-site` 通配符发布，新目录只要满足 `<id>-site/index.html` + `images/` 即自动带上，不用改工作流。

## 5. 核对

- 用浏览器打开根目录 `index.html`：新卡片出现在对应类别、筛选计数正确、「链接一览」里有新行
- 点卡片能进入新站点，卡片缩略图正常显示
- `python <skill>/scripts/thumb.py --site ./<id>-site` 不再输出 `[WARN]`
