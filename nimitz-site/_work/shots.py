# -*- coding: utf-8 -*-
"""Visual selection: (filename, caption, sub, alt, size, candidate id).

30 real Commons photographs = 6 groups of (2 wide + 3 tall), filling the
6-column gallery grid without gaps. All are US Navy / public-domain real photos.
"""
FEATURE = "c108"   # 双航母打击群 + 舰载机编队，蓝色海面，首屏 Hero 背景
STAGE = "c115"     # 罗斯福号亮蓝海全甲板俯视，01 区实拍精选台主图

CUTS = [
    "three-carriers.jpg", "roosevelt-deck.jpg", "eisenhower-turn.jpg",
    "eisenhower-bow.jpg", "arabian-sunset.jpg",
]

STAGE_DESC = (
    "本台以真实照片为主：精选一张公开高清实拍作为主视觉，下方 5 张精选缩略预览，"
    "另在「多角度图集」区完整收录 30 张公开实拍照片，覆盖 10 艘同级舰的全舰航行、"
    "俯视全甲板、舰岛与舷号、弹射起飞、舰载机编队、双航母打击群、海上补给、港口靠泊与落日剪影等观察位。"
    "全部图片可点击放大，不使用 AI 生成示意图、不以 3D 渲染图冒充实拍。"
)

GALLERY_DESC = (
    "共 30 个观察位，全部为真实实拍照片：来源为 Wikimedia Commons 收录的美国海军官方影像"
    "（U.S. Navy photo，公有领域）及少量公开摄影作品，涵盖 CVN-68 至 CVN-77 全部 10 艘同级舰，"
    "包括 2017 年三航母西太平洋同框、2020 年罗斯福号太平洋航行、艾森豪威尔号历史航拍与 2019 年大转弯、"
    "林肯号舰岛与舾装码头、尼米兹号弹射起飞与珍珠港靠泊、斯坦尼斯号阿拉伯海落日、"
    "里根号舰艉升降机、杜鲁门号与布什号的海上补给及多国编队等场景。"
    "版权归原作者与原发布机构所有，仅供爱好者交流参考；点击图片可查看大图。"
)

SHOTS = [
    # group 1 · 全级经典视角
    ("three-carriers.jpg", "三航母西太同框", "THREE CARRIERS · 2017 WESTPAC",
     "尼米兹号、罗斯福号与里根号三艘尼米兹级航母在西太平洋并排航行的俯视实拍", "wide", "c027"),
    ("eisenhower-aerial-port.jpg", "艾森豪威尔号左舷鸟瞰", "CVN-69 · AERIAL PORT BOW",
     "艾森豪威尔号核动力航母左舷舰艏鸟瞰，飞行甲板列阵清晰的历史航拍", "wide", "c006"),
    ("eisenhower-aerial-starboard.jpg", "艾森豪威尔号右舷鸟瞰", "CVN-69 · STARBOARD VIEW",
     "艾森豪威尔号右舷全舰鸟瞰的公开历史照片", "tall", "c025"),
    ("eisenhower-bow.jpg", "舰艏正面破浪", "CVN-69 · BOW VIEW",
     "艾森豪威尔号舰艏正面破浪航行的实拍照片", "tall", "c088"),
    ("stennis-transit-yukon.jpg", "斯坦尼斯号与补给舰并行", "CVN-74 · ALONGSIDE USNS YUKON",
     "斯坦尼斯号横渡太平洋时与 USNS Yukon 并行，甲板标线与舰岛清晰", "tall", "c091"),

    # group 2 · 飞行甲板俯视与舰岛
    ("roosevelt-deck.jpg", "罗斯福号全甲板俯视", "CVN-71 · FLIGHT DECK 2020",
     "罗斯福号 2020 年 1 月横渡太平洋的俯视实拍，飞行甲板与舰载机列阵完整入镜", "wide", "c115"),
    ("roosevelt-deck-angle.jpg", "罗斯福号另一视角", "CVN-71 · SECOND ANGLE",
     "罗斯福号同次太平洋航行的另一俯视角度，舰岛与斜角甲板清晰", "wide", "c149"),
    ("lincoln-port.jpg", "林肯号左舷全舰", "CVN-72 · PORT VIEW",
     "林肯号在弗吉尼亚角外海航行的左舷全舰历史照片", "tall", "c110"),
    ("lincoln-fitting-out.jpg", "林肯号舾装码头", "CVN-72 · NEWPORT NEWS",
     "林肯号停靠纽波特纽斯造船厂舾装码头的实拍照片", "tall", "c143"),
    ("lincoln-island-72.jpg", "舰岛与 72 舷号", "CVN-72 · ISLAND STRUCTURE",
     "林肯号舰岛左舷特写，72 舷号与桅杆天线清晰可见", "tall", "c160"),

    # group 3 · 航空作业
    ("hornet-catapult.jpg", "F/A-18C 弹射起飞", "CATAPULT LAUNCH · CVN-68",
     "海军陆战队 VMFA-323 的 F/A-18C 从尼米兹号弹射起飞，甲板蒸汽与拦阻装置入镜", "wide", "c074"),
    ("battle-group-charlie.jpg", "战斗群编队俯视", "BATTLE GROUP CHARLIE · CVN-70",
     "以卡尔·文森号为核心的战斗群编队航行俯视，多舰尾迹构成阵型", "wide", "c001"),
    ("x47b-deck-test.jpg", "X-47B 甲板测试", "X-47B · CVN-77",
     "X-47B 无人作战飞机在布什号飞行甲板进行测试的公开实拍", "tall", "c129"),
    ("missing-man.jpg", "缺员编队通场", "MISSING MAN FORMATION",
     "舰载机以缺员编队队形从航母上空通场，甲板天线与信号旗入镜", "tall", "c154"),
    ("sea-sparrow-launch.jpg", "海麻雀发射瞬间", "MK 29 · CVN-72",
     "林肯号右舷舰艏 Mk 29 北约海麻雀发射装置发射训练弹的实拍", "tall", "c158"),

    # group 4 · 打击群与多国编队
    ("bush-strike-group.jpg", "布什号打击群", "CVN-77 · STRIKE GROUP",
     "布什号航母打击群在大西洋海况中编队航行，护航舰艇同框", "wide", "c083"),
    ("two-strike-groups.jpg", "两打击群编队", "CVN-70 / CVN-73 · FORMATION",
     "华盛顿号与卡尔·文森号两个航母打击群舰艇编队航行的俯视实拍", "wide", "c020"),
    ("rok-us-formation.jpg", "美韩舰艇编队", "CVN-73 · ROK-US EXERCISE",
     "华盛顿号居中与美韩海军舰艇在韩国近海组成编队", "tall", "c021"),
    ("us-canada-formation.jpg", "美加舰艇环航", "CVN-74 · MULTINATIONAL",
     "美加舰艇围绕斯坦尼斯号进入编队阵位，海面尾迹清晰", "tall", "c026"),
    ("stennis-rss-formation.jpg", "斯坦尼斯号与新加坡舰艇", "CVN-74 · RSS FORMIDABLE",
     "斯坦尼斯号与新加坡海军可畏号、坚信号护卫舰编队航行", "tall", "c157"),

    # group 5 · 海上补给与港口
    ("truman-replenishment.jpg", "杜鲁门号海上补给", "RAS · USNS ARCTIC",
     "快速战斗支援舰 USNS Arctic 向杜鲁门号转运物资，两舰并行甲板入镜", "wide", "c038"),
    ("truman-alongside.jpg", "并航补给近景", "CVN-75 · ALONGSIDE",
     "杜鲁门号与 USNS Arctic 并航补给的近距离视角，舰岛与补给索具清晰", "wide", "c002"),
    ("stennis-pearl-harbor.jpg", "斯坦尼斯号离珍珠港", "CVN-74 · PEARL HARBOR",
     "斯坦尼斯号结束珍珠港靠泊后离港，港内水面与岸边植被入镜", "tall", "c069"),
    ("stennis-hawaii.jpg", "瓦胡岛山景同框", "CVN-74 · HAWAII",
     "斯坦尼斯号驶离珍珠港，背景为瓦胡岛山脊与云层", "tall", "c070"),
    ("nimitz-island-68.jpg", "尼米兹号舰岛 68", "CVN-68 · ISLAND DETAIL",
     "尼米兹号抵达珍珠港时的舰岛特写，68 舷号与信号旗清晰", "tall", "c073"),

    # group 6 · 机动、氛围与甲板细节
    ("eisenhower-turn.jpg", "艾森豪威尔号大转弯", "CVN-69 · HIGH SPEED TURN",
     "艾森豪威尔号 2019 年横渡大西洋时高速转向，舰艉拖出大片白色浪迹", "wide", "c113"),
    ("eisenhower-anchor.jpg", "塞浦路斯锚泊", "CVN-69 · LIMASSOL",
     "艾森豪威尔号在塞浦路斯利马索尔外海锚泊的黄昏侧视实拍", "wide", "c035"),
    ("arabian-sunset.jpg", "阿拉伯海落日剪影", "CVN-74 · SUNSET",
     "斯坦尼斯号在阿拉伯海日落中航行的剪影实拍", "tall", "c114"),
    ("reagan-stern-elevator.jpg", "里根号舰艉升降机", "CVN-76 · STERN ELEVATOR",
     "里根号傍晚出航时的左舷舰艉视角，黄色舷侧升降机清晰", "tall", "c019"),
    ("deck-elevator-crew.jpg", "甲板升降机作业", "CVN-75 · DECK CREW",
     "杜鲁门号飞行甲板上的黄色升降机与弹药搬运作业实拍", "tall", "c032"),
]
