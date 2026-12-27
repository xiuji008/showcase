"""Visual selection result: (filename, caption, sub, alt, size, candidate id).

30 shots = 6 groups of (2 wide + 3 tall), which fills the 6-column gallery grid
without gaps. Every photo is a real Commons photograph, not AI-generated.
"""

FEATURE = "c159"          # 901 号原型机蓝天机动（首屏 / 实拍精选台主图）

CUTS = [
    "su35s-flight.jpg", "su35s-side.jpg", "prototype-901-aerobatics.jpg",
    "maks2011.jpg", "formation.jpg",
]

STAGE_DESC = ("本台以真实照片为主：精选一张公开高清实拍作为主视觉，下方 5 张精选缩略预览，"
              "另在「多角度图集」区完整收录 30 张公开实拍照片，覆盖俄军 Su-35S、901/902 号原型、"
              "MAKS 航展飞行展示、机动与加力、编队、红外干扰弹、座舱细节与早期验证机。"
              "全部图片可点击放大，不使用 AI 生成示意图。")

GALLERY_DESC = ("共 30 个观察位，全部为真实实拍照片：来源为 Wikimedia Commons 收录的俄罗斯国防部 / 苏霍伊 / UAC "
                "官方影像及各国航展摄影师公开发布作品（多为 CC 授权或公有领域），涵盖 Su-35S 量产型、Su-35BM / 901 号原型、"
                "早期 Su-27M 验证机与空中飞行、机动、加力、编队、干扰弹、航展静展、地勤与座舱细节等场景。"
                "版权归原作者与原发布机构所有，仅供爱好者交流参考；点击图片可查看大图。")

SHOTS = [
    # group 1
    ("su35s-flight.jpg", "52 号 Su-35S 空中飞行", "IN FLIGHT · 俄空天军", "俄军 52 号 Su-35S 战斗机蓝天飞行实拍照片", "wide", "c019"),
    ("su35s-side.jpg", "29 号侧面轮廓", "SIDE PROFILE · 翼下挂载", "俄军 29 号 Su-35S 侧面轮廓与导弹挂载实拍照片", "wide", "c025"),
    ("vertical-climb.jpg", "垂直爬升拉烟", "MAKS-2009 · VERTICAL CLIMB", "苏-35 在 MAKS-2009 航展垂直爬升拉烟实拍照片", "tall", "c007"),
    ("flares.jpg", "红外干扰弹轨迹", "FLARES · MAKS 飞行展示", "苏-35 释放红外干扰弹的实拍照片", "tall", "c133"),
    ("prototype-901-climb.jpg", "901 号原型机动", "T-10BM · PROTOTYPE 901", "901 号 Su-35BM 原型机机动飞行实拍照片", "tall", "c090"),

    # group 2
    ("moon-flight.jpg", "夜月前飞行", "BLUE SKY · MOON", "苏-35S 在月亮背景前飞行实拍照片", "wide", "c178"),
    ("prototype-901-aerobatics.jpg", "901 号原型蓝天机动", "PROTOTYPE 901 · AEROBATICS", "901 号 Su-35BM 原型机蓝天机动实拍照片", "wide", "c060"),
    ("sky-smoke-climb.jpg", "蓝天垂直拉烟", "VERTICAL · SMOKE TRAIL", "苏-35 垂直爬升拉烟实拍照片", "tall", "c267"),
    ("nose-front.jpg", "机鼻与座舱正面", "NOSE & CANOPY · FRONT VIEW", "苏-35 机鼻与座舱正面实拍照片", "tall", "c141"),
    ("nose-detail.jpg", "机鼻细节", "NOSE DETAIL · 地面展示", "苏-35 机鼻与座舱细节实拍照片", "tall", "c152"),

    # group 3
    ("maks2011.jpg", "MAKS-2011 飞行展示", "MAKS-2011 · 902 号机", "苏-35 在 MAKS-2011 航展飞行展示实拍照片", "wide", "c081"),
    ("formation.jpg", "四机编队", "FORMATION · 协同飞行", "苏-35 四机编队飞行实拍照片", "wide", "c136"),
    ("prototype-901-topview.jpg", "901 号原型俯视机动", "PROTOTYPE 901 · TOP VIEW", "901 号原型机俯视机动实拍照片", "tall", "c179"),
    ("museum-701.jpg", "701 号早期验证机", "Su-27M · 中央空军博物馆", "早期苏-35 / Su-27M 701 号验证机博物馆实拍照片", "tall", "c154"),
    ("early-701-blue.jpg", "早期蓝色 701 号机", "T-10M · 早期同名阶段", "早期苏-35 蓝色 701 号验证机实拍照片", "tall", "c084"),

    # group 4
    ("blue-climb.jpg", "蓝天爬升拉烟", "CLIMB · SMOKE TRAIL", "苏-35 蓝天爬升拉烟实拍照片", "wide", "c260"),
    ("afterburner.jpg", "加力起飞", "AFTERBURNER · MAKS-2013", "苏-35 加力起飞实拍照片", "wide", "c016"),
    ("knights-livery.jpg", "表演涂装与减速伞", "DISPLAY LIVERY · BRAKE CHUTE", "苏-35 红蓝表演涂装与减速伞实拍照片", "tall", "c128"),
    ("black-01.jpg", "01 号黑色涂装原型", "01 BLACK · PROTOTYPE", "01 号黑色涂装苏-35 原型机地面实拍照片", "tall", "c005"),
    ("black-01-rear.jpg", "01 号机背视角", "01 BLACK · REAR VIEW", "01 号黑色涂装苏-35 原型机机背视角实拍照片", "tall", "c004"),

    # group 5
    ("snow-takeoff.jpg", "雪地起飞", "WINTER OPS · TAKEOFF", "俄空军 Su-35S 雪地机场起飞实拍照片", "wide", "c118"),
    ("maks2009-static.jpg", "MAKS-2009 静态展示", "MAKS-2009 · STATIC", "苏-35 在 MAKS-2009 航展静态展示实拍照片", "wide", "c082"),
    ("engine-start.jpg", "地勤与发动机启动", "GROUND CREW · ENGINE START", "苏-35 地勤与发动机启动作业实拍照片", "tall", "c034"),
    ("static-display.jpg", "地面静态展示", "STATIC DISPLAY · 观展人群", "苏-35 地面静态展示实拍照片", "tall", "c026"),
    ("su35bm-landing.jpg", "Su-35BM 着陆", "LANDING · PROTOTYPE", "Su-35BM 原型机着陆实拍照片", "tall", "c032"),

    # group 6
    ("display-livery.jpg", "红白表演涂装", "DISPLAY LIVERY · GROUND", "苏-35 红白表演涂装地面实拍照片", "wide", "c177"),
    ("pair-aerobatics.jpg", "双机对头机动", "PAIR AEROBATICS · 百年庆典", "苏-35 双机对头机动实拍照片", "wide", "c247"),
    ("tail-detail.jpg", "尾喷与垂尾特写", "TAIL & NOZZLE · DETAIL", "苏-35 尾喷与垂尾细节实拍照片", "tall", "c011"),
    ("sky-aerobatics.jpg", "蓝天垂直机动", "AEROBATICS · VERTICAL", "苏-35 蓝天垂直机动实拍照片", "tall", "c258"),
    ("black-01-flight.jpg", "01 号原型空中飞行", "01 BLACK · IN FLIGHT", "01 号黑色涂装苏-35 原型机空中飞行实拍照片", "tall", "c162"),
]
