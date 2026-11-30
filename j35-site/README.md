# 歼-35 云龙 · 展示台

军事爱好者系列展示台之一，纯静态单页站点。**已完成融合版**：`index.html` 为单文件，3D 控制台以 Shadow DOM 内联，可离线双击打开；`teardown.html` 是独立入口。

## 目录

```
├── index.html              最终交付：亮色主题 6 板块 + 内联 3D 控制台（单文件融合版）
├── index.iframe.backup.html 融合前的 iframe 版备份（便于重跑 fuse.py）
├── equipment.json          内容配置；改完重跑 scaffold.py + fuse.py 刷新页面
├── teardown.html           3D 结构透视台独立入口（自包含离线页）
├── TEARDOWN.md             3D 模型来源、复现命令与整合链路
├── images/                 5 张官方发布实拍照片（图集）+ Hero AI 示意图 + 13 张 3D 渲染静帧
│   └── README.md           图片清单与说明
```

## 运行

直接双击 `index.html` 即可离线查看。也可起本地服务：

```bash
python -m http.server 8080 --directory .
# 访问 http://localhost:8080
```

## 板块

| 序号 | 板块 | 内容 |
|------|------|------|
| 01 | 3D 结构透视台 | 10 个子系统、折叠翼 / 弹舱 / 起落架 / 拦阻钩 / 尾喷 / 拆解滑块、三种显示模式、自动导览 |
| 02 | 多角度图集 | 5 张官方公开发布实拍照片（空中飞行 / 着陆放伞 / 航展静态展示 / 福建舰甲板 ×2），灯箱放大 |
| 03 | 性能参数 | 6 张参数卡；官方未公布数值写“公开资料未披露” |
| 04 | 公开型号谱系 | 鹘鹰验证机 / 歼-35A / 歼-35 舰载型 |
| 05 | 实战与任务表现 | 先给“无公开实战记录”结论，再列公开亮相、受阅与上舰训练 |
| 06 | 发展历程 | 2014—2026 公开节点 |

## 重建（本机）

3D 控制台的 sim 源码在原制作环境（见 TEARDOWN.md）；本机没有源码时，`teardown.html` 即未适配的原始 dist，可直接作为 fuse.py 的模型输入：

```bash
SKILL="C:/Users/EDY/.workbuddy/skills/mil-equipment-showcase"
cp equipment.json /tmp/j35-cfg.json   # 避免与输出同名
python "$SKILL/scripts/scaffold.py" --config /tmp/j35-cfg.json --out . --force
python "$SKILL/scripts/fuse.py" --site . --model teardown.html --title "歼-35 3D 结构透视台" --force
python "$SKILL/scripts/verify.py" --site .
```

## 资料口径

只采信航空工业官网、新华社、央视新闻 / 央视网等公开资料，核对日期 2026-11-30。没有公开实战战果；未公开的精确尺寸、速度、发动机型号一律标注“公开资料未披露”。专家解读不等于官方性能数据。第十六届中国航展（2026-12-07 至 13）相关内容为开幕前的官方参展安排，均用前瞻口径表述。

## 免责声明

图集为官方公开发布的实拍照片（央视新闻 / 视觉中国 / 新华社发，李唐 摄），版权归原作者与原发布机构所有，仅供爱好者交流参考；首图与部分配图为 AI 生成科普示意图，非官方资料照片；3D 结构透视模型为公开外形与通用机构的科普示意，不代表工程图纸；参数与型号信息整理自公开资料。
