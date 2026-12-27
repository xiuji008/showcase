# 图-160 白天鹅 · 展示台 · 图片素材清单

所有图片放在本目录（`images/`），文件名必须与下表一致。
**摄影类图片（21 张）全部为公开来源的真实照片，非 AI 生成**：Wikimedia Commons 自由授权实拍 18 张 + 公开媒体报道配图 3 张；
结构类图片（5 张）由本地 3D 控制台的审片静帧复制而来，为科普示意图。

## Hero 大图

- `hero.jpg` — 首屏背景：飞行中的图-160，机翼展开、主体居中偏上，底部留给渐变遮罩。
  Commons：`File:Tupolev_Tu-160_in_1997.jpg`（Igor Bubin）。

## 图库（02 区，20 张真实照片）

| 文件 | 内容 | 来源 / 授权 | 布局 |
|------|------|-------------|------|
| `front-taxi.jpg` | 正面滑行 | National Security Journal 公开报道配图 | `wide` |
| `taxi.jpg` | 正面接地 | Commons `File:Tu-160_(12956971034).jpg`（Rob Schleiffert，CC BY-SA 2.0） | `wide` |
| `front.jpg` | 正面全展翼 | Commons `File:Tupolev_Tu-160_in_1993.jpg` | `tall` |
| `front-quarter.jpg` | 前侧视角 | Commons `File:Tupolev_Tu-160_"Vitaliy_Kopylov".jpg`（Dmitry Pichugin） | `tall` |
| `nose.jpg` | 涂装机身 | Commons `File:MAKS-2007-Tu-160.jpg` | `tall` |
| `bank.jpg` | 大角度盘旋 | Commons `File:Tupolev_Tu-160_Pichugin-2.jpg`（Dmitriy Pichugin） | `wide` |
| `formation.jpg` | 编队飞行 | Commons `File:Tupolev_Tu-160_(4712407970).jpg` | `wide` |
| `cruise.jpg` | 空中巡航 | Commons `File:Tupolev_Tu-160_aircraft.jpg`（Dmitry Pichugin） | `tall` |
| `overflight.jpg` | 城市上空 | FAIR 公开报道配图（World's 5 most powerful bombers） | `tall` |
| `overcity.jpg` | 低空通场 | Commons `File:Tupolev_Tu-160_RF-94109.jpg`（Alex Beltyukov，CC BY-SA 3.0） | `tall` |
| `airshow.jpg` | 航展静态展示 | Commons `File:Tupolev_Tu-160_at_the_MAKS-2011_(02).jpg`（Doomych） | `wide` |
| `approach.jpg` | 进场通场 | Commons `File:TU-160_(24843600249).jpg`（Dmitry Terekhov，CC BY-SA 2.0） | `wide` |
| `takeoff.jpg` | 起飞滑跑 | Commons `File:Tu-160_at_MAKS_2007.jpg`（Sergey Krivchikov - Russian AviaPhoto Team） | `tall` |
| `climb.jpg` | 起飞爬升 | Commons `File:Tupolev_Tu-160_Pichugin-1.jpg`（Dmitry Pichugin） | `tall` |
| `static.jpg` | 停机坪列阵 | Commons `File:Tu-160_MAKS_2013.jpg` | `tall` |
| `cockpit.jpg` | 座舱内部 | Commons `File:Tupolev_Tu-160_cockpit_Beltyukov-1.jpg`（Alex Beltyukov，CC BY-SA 3.0） | `wide` |
| `panel.jpg` | 仪表板 | Commons `File:Tu_160_NTW_2_3_94_3.jpg` | `wide` |
| `engels.jpg` | 基地起飞 | Commons `File:2012-10-31_engels-02_tu-160_chkalov.jpg` | `tall` |
| `ground.jpg` | 地面整备 | Commons `File:Tupolev_Tu-160_in_2008.jpg` | `tall` |
| `closeup.jpg` | 座舱正面特写 | HiWars 公开报道配图 | `tall` |

Commons 文件页统一入口：`https://commons.wikimedia.org/wiki/File:<上表文件名>`（文件名中的空格已写为下划线）。
原图下载地址由 Commons 文件名按 MD5 前两位推导：`https://upload.wikimedia.org/wikipedia/commons/<md5[0]>/<md5[0:2]>/<文件名>`；
本地统一重采样为最长边 ≤1600 px、JPEG q88 后按语义命名，便于静态站点离线使用。

## 结构透视台预览（01 区，5 张本地渲染静帧）

| 文件 | 内容 | 来源帧 |
|------|------|--------|
| `teardown-preview.png` | 整体界面 | `teardown-out/check/00.png` |
| `struct-closed.png` | 展开构型（机翼展开 20° · 巡航构型） | `teardown-out/check/02.png` |
| `struct-bay.png` | 全后掠构型（机翼后掠角 65° · 变后掠翼演示） | `teardown-out/check/i5-sweep.png` |
| `struct-section.png` | 剖切检视（剖切模式 · 翼身融合承力结构） | `teardown-out/check/07.png` |
| `struct-orbit.png` | 俯视检视（变后掠翼与四发布局） | `teardown-out/check/01.png` |

## 核对

用 `python scripts/verify.py --site <站点目录>` 检查资源引用是否齐全（当前 26 张引用、缺失 0 张）；
浏览器实测 20 张图库图片 `naturalWidth > 0`、JS 错误 none。
实拍照片版权归原作者与原发布机构所有（Commons 图片按各自 CC BY-SA / Public domain 授权使用）；
3D 结构静帧为公开外形与通用机构的科普示意，不代表工程图纸；README 与页脚均保留免责声明，仅供爱好者交流参考。
