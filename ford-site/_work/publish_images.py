"""Publish selected real Ford-class photos into images/ under semantic names,
update ford.json gallery items, and build the image source inventory.
"""
import json
import shutil
from pathlib import Path

BASE = Path("D:/xj/codeup/showcase/ford-site")
IMG = BASE / "images"
CAND = IMG / "_candidates"
WORK = BASE / "_work"

# (semantic filename, cap, sub, alt, size, candidate id)
ITEMS = [
    ("overview-aerial.jpg", "正前方全甲板", "BOW ON · 甲板与舰员列队", "福特号正前方全甲板实拍照片", "wide", "c010"),
    ("top-deck.jpg", "双航母并排航拍", "DUAL CARRIER · 与 CVN-75 同框", "福特号与哈里·S·杜鲁门号双航母并排航拍实拍照片", "tall", "c182"),
    ("deck-overhead.jpg", "全甲板航拍", "OVERHEAD · 斜角甲板与舰岛", "福特号全甲板航拍实拍照片", "tall", "c034"),
    ("side-profile.jpg", "舷侧全舰", "SIDE PROFILE · 海上航行", "福特号航母舷侧全舰实拍照片", "wide", "c004"),
    ("bow-quarter.jpg", "舰艏前侧", "BOW QUARTER · 外飘甲板", "福特号舰艏前侧实拍照片", "wide", "c005"),
    ("front-view.jpg", "正面舰艏", "HEAD ON · 舰岛与甲板", "福特号正面舰艏实拍照片", "wide", "c007"),
    ("starboard-view.jpg", "右舷全景", "STARBOARD · 甲板停放舰载机", "福特号右舷全景实拍照片", "wide", "c008"),
    ("bow-deck.jpg", "舰艏甲板俯视", "BOW DECK · 弹射轨道区", "福特号舰艏飞行甲板俯视实拍照片", "tall", "c051"),
    ("deck-sunset.jpg", "甲板日落", "SUNSET · 甲板中线剪影", "福特号飞行甲板日落实拍照片", "wide", "c003"),
    ("island-close.jpg", "舰岛近景", "ISLAND · 一体化上层建筑", "福特号舰岛近景实拍照片", "tall", "c040"),
    ("island-78.jpg", "舷号 78 与舰岛", "CVN-78 · 舰岛与载机", "福特号舷号 78 与舰岛实拍照片", "wide", "c025"),
    ("emals-test.jpg", "EMALS 建造期测试", "EMALS · 弹射系统陆上/舰上测试", "福特号 EMALS 弹射系统测试实拍照片", "wide", "c076"),
    ("flight-ops.jpg", "甲板航空作业", "FLIGHT OPS · E-2D 与地勤", "福特号甲板航空作业实拍照片", "wide", "c015"),
    ("catapult-crew.jpg", "弹射站位", "CATAPULT · 起飞助理与载机", "福特号弹射站位地勤实拍照片", "tall", "c044"),
    ("e2d-deck.jpg", "E-2D 预警机", "E-2D HAWKEYE · 甲板停放", "福特号甲板 E-2D 预警机实拍照片", "wide", "c180"),
    ("hornet-approach.jpg", "超级大黄蜂进场", "F/A-18F · 俯视通场", "F/A-18F 俯视进场实拍照片", "wide", "c048"),
    ("hornet-land.jpg", "着舰瞬间", "TRAP · 正面着舰", "F/A-18F 着舰瞬间实拍照片", "tall", "c080"),
    ("hornet-vapor.jpg", "跨音速水汽锥", "VAPOR CONE · 低空掠过", "F/A-18F 低空水汽锥实拍照片", "wide", "c079"),
    ("hornet-ship.jpg", "掠过舰艏", "LOW PASS · 舰体与载机", "F/A-18F 掠过福特号舰艏实拍照片", "tall", "c078"),
    ("ea18g-sunset.jpg", "EA-18G 日落", "GROWLER · 逆光剪影", "EA-18G 日落逆光实拍照片", "wide", "c075"),
    ("night-ops.jpg", "夜间甲板作业", "NIGHT OPS · 灯光与调度", "福特号夜间甲板作业实拍照片", "wide", "c072"),
    ("night-drill.jpg", "夜间甲板演练", "NIGHT DRILL · 载机维护", "福特号夜间甲板演练实拍照片", "tall", "c081"),
    ("helo-ops.jpg", "直升机吊运", "MH-60S · 悬停吊挂", "MH-60S 直升机吊运实拍照片", "wide", "c109"),
    ("deck-helo.jpg", "甲板与直升机", "FLIGHT DECK · 直升机与舰岛", "福特号甲板直升机与舰岛实拍照片", "wide", "c165"),
    ("replenishment.jpg", "海上补给航拍", "RAS · 与补给舰并排", "福特号与补给舰并排航行实拍照片", "wide", "c067"),
    ("strike-group.jpg", "打击群编队", "CSG · 编队航拍", "福特号航母打击群编队实拍照片", "wide", "c037"),
    ("launch-day.jpg", "建造期移泊", "NEWPORT NEWS · 出坞与移泊", "福特号建造期移泊实拍照片", "wide", "c183"),
    ("arrival-split.jpg", "海外港口靠泊", "SPLIT · 港口靠泊", "福特号靠泊斯普利特实拍照片", "tall", "c103"),
    ("night-crew.jpg", "夜间地勤", "NIGHT CREW · 甲板灯光", "福特号夜间甲板地勤实拍照片", "wide", "c120"),
    ("deck-washdown.jpg", "甲板洗消演练", "WASH DOWN · 洗消作业", "福特号甲板洗消演练实拍照片", "wide", "c062"),
    ("island-flyby.jpg", "舰岛与低空掠过", "FLYBY · 舰岛 78 与载机", "舰岛与低空掠过舰载机实拍照片", "wide", "c308"),
    ("deck-sunset-crew.jpg", "甲板日落起飞助理", "SUNSET LAUNCH · 起飞助理剪影", "甲板日落起飞助理实拍照片", "wide", "c317"),
    ("deck-packed.jpg", "舰艏停放区俯视", "DECK FULL · 甲板载机停放", "舰艏甲板停满载机俯视实拍照片", "wide", "c269"),
    ("hornet-lowpass.jpg", "超级大黄蜂掠海", "LOW PASS · 掠海飞行", "F/A-18 掠海飞行实拍照片", "wide", "c270"),
    ("hornet-deck.jpg", "甲板停放超级大黄蜂", "DECK PARK · 载机与地勤", "甲板停放 F/A-18 与地勤实拍照片", "wide", "c307"),
    ("hornet-folded.jpg", "折叠翼甲板", "FOLDED WINGS · 着舰后停放", "F/A-18 折叠翼停放实拍照片", "wide", "c272"),
    ("cmv22b.jpg", "CMV-22B 倾转旋翼机", "CMV-22B · 甲板作业", "CMV-22B 倾转旋翼机甲板作业实拍照片", "tall", "c459"),
    ("hangar-bay.jpg", "机库内部", "HANGAR DECK · 机库维护", "福特号机库甲板内部实拍照片", "wide", "c370"),
]
FEATURE = "c029"  # 首屏 Hero：全舰前侧俯视 + 甲板载机（深蓝海面，文字对比度好）

records = {r["id"]: r for r in json.loads((WORK / "candidates.json").read_text(encoding="utf-8"))}


def main():
    for name, *_rest, cid in ITEMS:
        src = CAND / (cid + ".jpg")
        assert src.exists(), f"missing candidate {cid} for {name}"
        shutil.copyfile(src, IMG / name)
    shutil.copyfile(CAND / (FEATURE + ".jpg"), IMG / "feature.jpg")

    # 更新配置里的图集
    cfg = json.loads((BASE / "ford.json").read_text(encoding="utf-8"))
    cfg["gallery"]["items"] = [
        {"file": name, "cap": cap, "sub": sub, "alt": alt, "size": size}
        for name, cap, sub, alt, size, _cid in ITEMS
    ]
    cfg["gallery"]["desc"] = (
        f"共 {len(ITEMS)} 个观察位，全部为真实实拍照片：来源为 Wikimedia Commons 收录的美国海军官方摄影师公开发布影像"
        "（DVIDS / Navy.mil，多为美国政府作品、公有领域），涵盖全舰航拍与舷侧、俯视全甲板、舰岛与舷号 78、"
        "EMALS 测试与弹射站位、舰载机起降与地勤、夜间甲板作业、直升机与 E-2D、海上补给与打击群编队、"
        "建造期移泊与海外靠泊等场景。版权归原作者与原发布机构所有，仅供爱好者交流参考；点击图片可查看大图。"
    )
    (BASE / "ford.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")

    lines = [
        "# 福特级 · 展示台 · 图片素材清单",
        "",
        "本站点**摄影类图片全部为真实实拍照片**，无 AI 生成图；01 区的 5 张结构类图片是 3D 结构透视控制台的审片静帧（代码几何科普示意，非照片），另列于文末。",
        "素材来自 Wikimedia Commons 收录的美国海军官方摄影师公开发布影像（DVIDS / Navy.mil），",
        "多为美国政府作品（公有领域）或 CC 授权，具体作者与许可以各文件页为准；",
        "版权归原作者与原发布机构所有，仅供爱好者交流参考。",
        "",
        "| 站点文件名 | 说明 | Commons 原始文件名 | 来源文件页 |",
        "|---|---|---|---|",
    ]
    for name, cap, _sub, _alt, _size, cid in ITEMS:
        r = records[cid]
        lines.append(f'| `{name}` | {cap} | {r["title"][5:]} | [文件页]({r["page"]}) |')
    r = records[FEATURE]
    lines.append(f'| `feature.jpg` | 首屏 Hero 大图 | {r["title"][5:]} | [文件页]({r["page"]}) |')
    lines += [
        "",
        "## 说明",
        "",
        f"- 02 区「多角度图集」共 {len(ITEMS)} 张，点击任意图片可灯箱放大；首屏 Hero 大图为另一张实拍照片。",
        "- 原始候选与拼图见 `_work/`（`_candidates/`、`contact*.jpg`、`now*.jpg`、`candidates.json`），可据此替换选图。",
        "- 复现：`python _work/enumerate.py` → `python _work/collect.py` → 选定后运行 `python _work/publish_images.py`。",
        "",
        "## 3D 结构透视台预览（01 区，非照片）",
        "",
        "由 `teardown-out/check/` 审片静帧复制而来，为代码几何 3D 控制台的界面截图，属公开外形与通用机构的科普示意：",
        "",
        "| 站点文件名 | 说明 | 来源帧 |",
        "|---|---|---|",
        "| `teardown-preview.png` | 整体界面 | `check/00.png` |",
        "| `struct-closed.png` | 整体构型 | `check/01.png` |",
        "| `struct-bay.png` | 航空作业（EMALS 聚焦） | `check/i1-part.png` |",
        "| `struct-section.png` | 剖切检视 | `check/07.png` |",
        "| `struct-orbit.png` | 俯视检视 | `check/02.png` |",
        "",
        "## 免责声明",
        "",
        "图集与首图为美国海军官方摄影师公开发布的真实实拍照片（经 Wikimedia Commons 收录，多为公有领域或 CC 授权），",
        "版权归原作者与原发布机构所有，非 AI 生成；3D 结构透视模型与结构静帧为公开外形与通用机构的科普示意，",
        "不代表工程图纸，不含未公开内部构造；仅供爱好者交流参考，不代表任何官方立场。",
    ]
    (IMG / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("published", len(ITEMS), "gallery photos + feature.jpg")
    print("gallery items updated in ford.json; images/README.md written")


if __name__ == "__main__":
    main()
