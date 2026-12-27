# -*- coding: utf-8 -*-
import json
p='D:/xj/codeup/showcase/su30-site/su30.json'
d=json.load(open(p,encoding='utf-8'))
G=[
 ('01-banking.jpg','大角度盘旋','BANKING · 机腹与双垂尾','蓝红涂装苏-30 大角度盘旋，机腹、双发短舱与双垂尾清晰','wide','蓝红涂装苏-30 空中大角度盘旋，机腹挂点、两台发动机短舱与双垂尾同时入镜。Wikimedia Commons：File:Sukhoi Su-30 inflight.jpg。'),
 ('02-formation.jpg','四机编队','FORMATION · 海面上空','四架苏-30 编队飞越海面上空','wide','四架苏-30 密集编队飞越海面上空，云层与海面为背景。图片来源：新浪军事「跟拍空军王牌飞行员驾苏-30MKK 战机训练全程」公开图集。'),
 ('03-underside.jpg','机腹与进气道','UNDERSIDE · 双发短舱','苏-30 正面偏低视角，两侧进气道与双发短舱','tall','苏-30 正面偏低视角特写，两侧矩形进气道、中央机身与机腹挂点布局清晰。图片来源：新浪军事公开图集。'),
 ('04-climb.jpg','大仰角爬升','CLIMB · 迷彩涂装','迷彩涂装苏-30 大仰角爬升，露出机腹','tall','灰绿迷彩涂装苏-30 大仰角爬升，机腹、边条与双垂尾完整可见。Wikimedia Commons：File:Sukhoi Su 30.jpg。'),
 ('05-topview.jpg','机腹俯视','TOP VIEW · 几何迷彩','蓝天背景下浅色几何迷彩苏-30 机腹视角','tall','蓝天背景下的苏-30 机腹俯视，浅色几何迷彩涂装、机翼与平尾平面形状清晰。Wikimedia Commons：File:SU-30 (3826383261).jpg。'),
 ('06-two-ship.jpg','双机编队','TWO-SHIP · 近距编队','两架苏-30 近距编队飞行','wide','两架苏-30 在云层背景中近距编队飞行，双座座舱与双垂尾轮廓清楚。图片来源：新浪军事公开图集。'),
 ('07-afterburner.jpg','加力爬升','AFTERBURNER · 尾焰','苏-30 加力爬升，尾喷口拖出明亮尾焰','wide','苏-30 加力爬升瞬间，双发尾喷口拖出明亮尾焰，机体呈大迎角姿态。图片来源：新浪军事公开图集。'),
 ('08-hangar.jpg','机库正面','HANGAR · 正面视角','机库前的苏-30 正面视角','tall','机库前的苏-30 正面视角，双垂尾、进气道与前起落架对称布局一目了然。图片来源：新浪军事公开图集。'),
 ('09-taxi.jpg','正面滑行','FRONT TAXI · 起落架','苏-30 在跑道上正面滑行','tall','苏-30 在跑道上正面滑行，前起落架、着陆灯与两侧进气道清晰。图片来源：新浪军事公开图集。'),
 ('10-static.jpg','航展静态展示','MAKS 2007 · 公众开放','MAKS 2007 航展停机坪上的苏-30','tall','莫斯科航展 MAKS 2007 静态展示区的苏-30，白色与蓝色涂装、翼下挂点可见。Wikimedia Commons：File:Sukhoi Su-30 at MAKS 2007.jpg。'),
 ('11-sunset.jpg','落日编队','SUNSET · 剪影通场','夕阳中苏-30 编队剪影通场','wide','夕阳背景下的苏-30 编队剪影通场，机翼与双垂尾轮廓分明。图片来源：新浪军事公开图集。'),
 ('12-four-ship.jpg','四机密集编队','FOUR-SHIP · 密集队形','四架苏-30 密集编队飞行','wide','四架苏-30 蓝天密集编队飞行，机背与机翼挂载清晰。图片来源：新浪军事公开图集。'),
 ('13-maintenance.jpg','机腹整备','GROUND CREW · 进气道特写','地勤在苏-30 进气道下方作业','tall','地勤人员在苏-30 进气道与机腹下方进行整备作业，可见大型矩形进气口与挂架细节。图片来源：新浪军事公开图集。'),
 ('14-cockpit.jpg','座舱内','COCKPIT · 飞行员视角','苏-30 座舱内飞行员与风挡框','tall','苏-30 座舱内景，飞行员头盔、风挡框与弹射座椅清晰，双座串列布局的典型前舱。图片来源：新浪军事公开图集。'),
 ('15-front.jpg','正面全机','FRONT VIEW · 白色涂装','白色涂装苏-30 正面全机','tall','白色涂装苏-30 正面全机视角，起落架放下，双垂尾与翼展比例清楚。Wikimedia Commons：File:Sukhoi Su-30 at MAKS 2007 2.jpg。'),
 ('16-payload.jpg','停机坪挂载','PAYLOAD · 弹药与地勤','灰绿涂装苏-30 停机坪侧视，翼下弹药','wide','灰绿涂装苏-30 停机坪侧视，机腹与翼下挂载、地面弹药和整备设备同时入镜。Wikimedia Commons：File:Russian Air Force Su-30.jpg。'),
 ('17-belly-flight.jpg','机腹飞行','BELLY · 空中挂载','苏-30 空中机腹视角，挂载清晰','wide','苏-30 空中机腹视角，翼下与机身中线挂点、双发尾喷口清晰。图片来源：新浪军事公开图集。'),
 ('18-airshow.jpg','航展停机坪','AIR SHOW · 蓝色垂尾','航展停机坪上蓝色垂尾涂装的苏-30','tall','国际航展停机坪上的苏-30，蓝色垂尾涂装与围观围栏构成现场感。Wikimedia Commons：File:Gromov Flight Research Institute, 597, Su-30 (21256892220).jpg。'),
 ('19-front-gear.jpg','正面接地','NOSE GEAR · 减速伞','苏-30 正面接地，起落架与减速伞','tall','苏-30 正面接地视角，前起落架、着陆灯与地面减速伞收纳装置可见。Wikimedia Commons：File:Sukhoi Su-30 at MAKS 2007 3.jpg。'),
 ('20-lineup.jpg','停机坪列阵','FLIGHT LINE · 多机同框','停机坪上多架苏-30 列阵','tall','停机坪上多架苏-30 与保障车辆同框，呈现部队日常出动规模。图片来源：新浪军事公开图集。'),
]
d['gallery']['desc']='图集为公开来源的真实实拍照片：Wikimedia Commons 自由授权实拍（俄制各改型、航展与飞行）＋ 新浪军事公开图集（中国空军苏-30MKK 训练与整备影像），共 20 个观察位，覆盖空中飞行、盘旋、编队、加力爬升、机腹与进气道、座舱、地勤整备、航展静展与停机坪列阵。点击图片查看大图与来源说明。'
d['gallery']['items']=[dict(file=f,cap=c,sub=s,alt=a,size=z,full=full) for f,c,s,a,z,full in G]
d['stage']['desc']='本台以真实照片为主：精选一张公开发布的高清实拍作为主视觉，下方 5 张精选缩略预览，另在「多角度图集」区完整收录 20 张公开实拍照片，覆盖盘旋、编队、加力爬升、机腹与进气道、座舱、地勤整备、航展静展与停机坪列阵等观察位。全部图片可点击放大，不使用 AI 生成示意图。'
d['stage']['cuts']=[
 {'file':'01-banking.jpg','cap':'大角度盘旋','desc':'苏-30 空中盘旋实拍 · 机腹与双垂尾'},
 {'file':'02-formation.jpg','cap':'四机编队','desc':'苏-30 四机编队飞行实拍'},
 {'file':'04-climb.jpg','cap':'大仰角爬升','desc':'迷彩涂装苏-30 爬升实拍'},
 {'file':'07-afterburner.jpg','cap':'加力爬升','desc':'苏-30 加力尾焰实拍'},
 {'file':'13-maintenance.jpg','cap':'机腹整备','desc':'苏-30 进气道与地勤整备实拍'},
]
d['footerNote']='* 图集与首图均为公开发布的真实实拍照片（Wikimedia Commons 自由授权实拍与新浪军事公开图集，版权归原作者与原发布机构所有），非 AI 生成；参数、型号与历程信息整理自苏霍伊／共青城厂公开页面、各国官方通报与权威公开资料，存在分歧的口径已标注；仅供爱好者交流参考。'
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print('gallery',len(d['gallery']['items']),'sizes',[i['size'] for i in d['gallery']['items']])
