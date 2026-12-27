"""Build su35.json, publish selected real photos, and write the image inventory.

SHOTS: (semantic filename, caption, sub, alt, size, candidate id)
FEATURE: candidate id for the hero / stage main image.
"""
import json
import re
import shutil
from pathlib import Path

from shots import SHOTS, FEATURE, CUTS, GALLERY_DESC, STAGE_DESC

BASE = Path("D:/xj/codeup/showcase/su35-site")
IMG = BASE / "images"
CAND = IMG / "_candidates"
WORK = BASE / "_work"

CFG = {
    "_note": "苏-35 侧卫-E 展示台配置。参数与节点按 UAC / 苏霍伊、俄罗斯国防部与俄技集团公开口径及权威媒体整理，官方未公布的数值一律标注「公开资料未披露」。图集 24 张均为 Wikimedia Commons 收录的真实实拍照片，非 AI 生成。资料核对日期：2026-12-26。",
    "id": "su35",
    "title": "苏-35 侧卫-E · 展示台",
    "navMark": "SU35",
    "navLabel": "侧卫-E 展示台",
    "heroImage": "feature.jpg",
    "hero": {
        "tag": "SUKHOI Su-35S · FLANKER-E",
        "name": "苏-35",
        "en": "侧 卫 - E · 超 机 动 多 用 途 战 斗 机",
        "sub": "由苏霍伊设计局在苏-27 家族基础上深度改进的单座双发超机动多用途战斗机，UAC 将其定位为采用部分第五代技术的「4++ 代」机型。俄军量产型号为 Su-35S，出口构型称 Su-35E / Su-35SK。2008 年 2 月首飞，2014 年 2 月起交付俄空军并持续量产至今。",
        "stats": [
            {"v": "21.9m", "k": "机长"},
            {"v": "14.7m", "k": "翼展"},
            {"v": "Ma 2.25", "k": "最大速度（高空）"},
            {"v": "34.5t", "k": "最大起飞重量"},
            {"v": "2008", "k": "首飞年份"}
        ]
    },
    "stage": {
        "title": "苏-35 实拍精选台",
        "desc": STAGE_DESC,
        "cuts": []
    },
    "gallery": {
        "desc": GALLERY_DESC,
        "items": []
    },
    "specs": {
        "desc": "以下数值以 UAC / 苏霍伊公开产品口径为主，不同来源在翼展、机高、最大速度（马赫数与公里/时）上存在口径差异，已按官方口径照录；未公布的精确数值不做推测。",
        "cards": [
            {"title": "基本尺寸", "rows": [
                {"k": "机长", "v": "21.9 m<em>部分一手资料 21.95 m</em>"},
                {"k": "翼展", "v": "14.7 m<em>含翼尖挂架常引 15.3 m</em>"},
                {"k": "机高", "v": "5.9 m"},
                {"k": "翼面积", "v": "62.2 m²"}
            ]},
            {"title": "飞行性能", "rows": [
                {"k": "最大速度", "v": "Ma 2.25<em>高空 · 低空 1,400 km/h</em>"},
                {"k": "航程", "v": "3,600 km<em>高空无副油箱 / 带副油箱 4,500 km</em>"},
                {"k": "实用升限", "v": "18,000 m"},
                {"k": "最大过载", "v": "+9 G"},
                {"k": "爬升率", "v": "16,800 m/min<em>约 280 m/s</em>"}
            ]},
            {"title": "动力与重量", "rows": [
                {"k": "发动机", "v": "2 × 117S (AL-41F1S)<em>三维推力矢量涡扇</em>"},
                {"k": "单台推力", "v": "14,500 kgf 加力<em>军推 8,800 kgf</em>"},
                {"k": "最大起飞重量", "v": "34,500 kg"},
                {"k": "正常起飞重量", "v": "25,300 kg"},
                {"k": "内部载油", "v": "11,500 kg"}
            ]},
            {"title": "武器与挂载", "rows": [
                {"k": "最大载弹量", "v": "8,000 kg"},
                {"k": "外挂点", "v": "12 个<em>多用挂架可增至 14 个</em>"},
                {"k": "内置机炮", "v": "GSh-30-1 30mm<em>备弹 150 发</em>"},
                {"k": "典型空空导弹", "v": "R-73E / RVV-AE / R-27 系列"},
                {"k": "典型对面武器", "v": "Kh-31P/A · Kh-29 · Kh-59MK"}
            ]},
            {"title": "身份档案", "rows": [
                {"k": "正式名称", "v": "Su-35 / Su-35S<em>S 为俄军构型</em>"},
                {"k": "北约代号", "v": "Flanker-E<em>侧卫-E / 超侧卫</em>"},
                {"k": "设计单位", "v": "苏霍伊设计局"},
                {"k": "生产厂", "v": "共青城加加林飞机制造厂"},
                {"k": "代际口径", "v": "4++ 代<em>UAC 官方表述</em>"},
                {"k": "乘员", "v": "1 人"}
            ]},
            {"title": "航电与机动", "rows": [
                {"k": "火控雷达", "v": "N035 雪豹-E<em>无源相控阵</em>"},
                {"k": "光电系统", "v": "OLS-35 IRST"},
                {"k": "电子战", "v": "希比内-M<em>自卫套件</em>"},
                {"k": "超机动", "v": "三维推力矢量"},
                {"k": "超音速巡航", "v": "约 Ma 1.1—1.2<em>公开资料口径</em>"}
            ]}
        ]
    },
    "variants": {
        "desc": "「苏-35」一名曾用于两个不同阶段：1980 年代的 Su-27M（T-10M）验证机，以及 2008 年首飞的现行 Su-35S 系列；以下按公开资料区分量产、出口与验证阶段。",
        "cards": [
            {"tag": "4++ · 2008 首飞", "alt": True, "title": "Su-35S 俄军量产型", "desc": "现行 Su-35 系列的俄空天军构型，源自 Su-35BM / T-10BM 原型。换装 117S 矢量推力发动机、雪豹-E 雷达与数字信息管理系统，取消早期 Su-27M 的鸭翼三翼面布局。2009 年 8 月俄国防部签订 48 架采购合同，2014 年 2 月起批量交付，至今仍由共青城厂持续生产。", "meta": ["俄军构型", "持续量产"]},
            {"tag": "EXPORT · 2015 合同", "alt": False, "title": "Su-35E / Su-35SK 出口型", "desc": "面向国外客户的出口构型，航电、通信、敌我识别与武器配置可按客户需求调整。2015 年 11 月与中国签订 24 架合同，2016 年交付首批 4 架、2017 与 2018 年各 10 架，2018 年 4 月中国国防部正式确认列装；2025 年起阿尔及利亚接收 Su-35SE。", "meta": ["客户化配置", "24 架对华交付"]},
            {"tag": "PROTOTYPE · 验证阶段", "alt": False, "title": "Su-35BM / 901 号原型机", "desc": "2008 年 2 月 19 日首飞的原型阶段代号（T-10BM），由试飞员谢尔盖·博格丹完成首飞，同年 10 月第二架原型加入试飞；901 号原型后存放于格罗莫夫试飞院。MAKS-2007 首次公开展示、MAKS-2009 / 2011 / 2013 多次进行飞行表演，是量产 Su-35S 的技术验证基础。", "meta": ["T-10BM", "901 号原型"]},
            {"tag": "1988 · 早期同名阶段", "alt": False, "title": "Su-27M (T-10M) 早期验证机", "desc": "1988 年 6 月首飞、1992 年范堡罗航展以「苏-35」名义对外展示的早期 Su-27 深度改进验证机，采用三翼面布局与尾锥雷达。与 2008 年首飞的现行 Su-35S 分属不同发展阶段，公开图片中常以 701 号等原型机出现，阅读资料时需注意区分。", "meta": ["三翼面布局", "与 Su-35S 不同阶段"]}
        ]
    },
    "combat": {
        "desc": "本区只整理 UAC / 俄罗斯国防部 / 俄技集团 / 中国国防部等官方公开发布与权威媒体报道的服役、交付、部署与航展节点，不推测未公开的作战细节与效能。",
        "main": [
            "<b>首批列装。</b>2014 年 2 月 12 日，俄空军在阿穆尔河畔共青城接收按 2009 年 8 月合同生产的首批 12 架 Su-35S，编入第 23 歼击航空兵团等部队；2014 年内又分三批交付，全年合计 24 架。",
            "<b>首次境外部署公开通报。</b>2016 年 2 月，俄罗斯国防部通报 4 架 Su-35S 部署至叙利亚赫梅米姆空军基地，为该型首次公开的境外部署节点；官方同期发布过相关影像资料。",
            "<b>对华交付与列装。</b>2015 年 11 月签订 24 架 Su-35 出口合同，2016 年底首批 4 架、2017 与 2018 年各 10 架交付完毕；2018 年 4 月 26 日中国国防部正式确认已列装中国军队，同年 2 月空军苏-35 赴南海参加联合战斗巡航（官方公开报道）。",
            "<b>航展与飞行表演。</b>2013 年 6 月巴黎航展完成国际首秀；UAC / 苏霍伊多次在 MAKS 航展进行 Su-35 飞行展示；2024 年 11 月俄罗斯「勇士」飞行表演队携 6 架 Su-35S 与 1 架 Su-30SM 亮相第十五届中国航展。",
            "<b>持续量产交付。</b>UAC 公布 2025 年 3 月 29 日至 12 月 25 日分 7 批向俄空天军交付 Su-35S，具体架数未公布（公开媒体按发布照片估算全年约 17—20 架，属媒体测算口径）。",
            "<b>其他公开用户。</b>2025 年起阿尔及利亚开始接收 Su-35SE；2026 年 10 月埃塞俄比亚宣布接收首批 12 架（Rosoboronexport 确认交付）。伊朗采购说法尚未获俄方正式证实，本页不作为已确认节点收录。"
        ],
        "alert": "口径说明：以上仅为官方公开发布与权威媒体报道的公开节点；未公布的批次架数、未证实的采购传闻与作战细节不做推测；本页不代表任何官方立场。",
        "items": [
            {"year": "2013.06", "title": "巴黎航展国际首秀", "desc": "Su-35 首次面向国际市场公开展示与飞行表演。"},
            {"year": "2014.02", "title": "首批 12 架交付俄空军", "desc": "2 月 12 日在共青城交付，年内累计 24 架。"},
            {"year": "2015.11", "title": "对华 24 架出口合同", "desc": "签订 Su-35 出口合同，2016—2018 年分批交付。"},
            {"year": "2016.02", "title": "首次境外部署通报", "desc": "俄国防部通报 Su-35S 部署至赫梅米姆基地。"},
            {"year": "2018.04", "title": "中国国防部确认列装", "desc": "4 月 26 日官方确认苏-35 已列装中国军队。"},
            {"year": "2024.11", "title": "勇士表演队亮相中国航展", "desc": "6 架 Su-35S 参加第十五届中国航展。"},
            {"year": "2025.12", "title": "年度第 7 批交付收官", "desc": "UAC 全年 7 批交付 Su-35S，架数未公布。"}
        ]
    },
    "timeline": {
        "desc": "依 UAC 官方发展史、俄罗斯国防部与俄技集团公告、权威媒体公开节点整理；1988 年节点属早期同名验证机阶段，与现行 Su-35S 系列分开标注。",
        "items": [
            {"year": "1988.06", "title": "早期同名阶段首飞", "desc": "Su-27M（T-10M）验证机首飞，1992 年范堡罗航展曾以「苏-35」名义对外展示。"},
            {"year": "2007.08", "title": "MAKS-2007 静态展示", "desc": "新苏-35 原型由 An-124 运抵茹科夫斯基试飞院，在航展亮相后完成首飞前地面测试。"},
            {"year": "2008.02.19", "title": "现行 Su-35 首飞", "desc": "T-10BM 原型由试飞员谢尔盖·博格丹完成首飞，UAC 官方确认该日期；同年 10 月第二架原型加入试飞。"},
            {"year": "2009.08", "title": "首个批量采购合同", "desc": "俄罗斯国防部签订 48 架 Su-35S 供应合同。"},
            {"year": "2013.06", "title": "巴黎航展国际首秀", "desc": "首次在国际航展公开飞行展示，面向出口市场。"},
            {"year": "2014.02.12", "title": "正式列装俄空军", "desc": "首批 12 架 Su-35S 交付，全年累计 24 架，进入批量服役阶段。"},
            {"year": "2015.11", "title": "签订首个出口合同", "desc": "与中国签订 24 架 Su-35 出口合同，2016—2018 年分批完成交付。"},
            {"year": "2016.02", "title": "首次境外部署公开通报", "desc": "俄国防部通报 4 架 Su-35S 部署至叙利亚赫梅米姆基地。"},
            {"year": "2024.11", "title": "勇士表演队换装亮相", "desc": "「勇士」飞行表演队携 6 架 Su-35S 参加第十五届中国航展。"},
            {"year": "2025", "title": "全年 7 批持续交付", "desc": "UAC 分 7 批交付 Su-35S；公开媒体估算机队规模约 155 架（非官方口径）。"}
        ]
    },
    "footerLeft": "苏-35 侧卫-E 展示台 · 军事爱好者系列",
    "footerNote": "* 图集与首图均为 Wikimedia Commons 收录的真实实拍照片（俄罗斯国防部 / 苏霍伊 / UAC 官方影像与各国航展摄影，多为 CC 授权或公有领域），版权归原作者与原发布机构所有，非 AI 生成；参数、型号与历程信息整理自 UAC / 苏霍伊、俄罗斯国防部、俄技集团与中国国防部等公开资料，官方未公布的数值已标注；仅供爱好者交流参考，不代表任何官方立场"
}


def main():
    cj = WORK / "candidates.json"
    if cj.exists():
        recs = {r["id"]: r for r in json.loads(cj.read_text(encoding="utf-8"))}
    else:
        # candidates.json not written yet (collection interrupted): derive from titles.json
        td = json.loads((WORK / "titles.json").read_text(encoding="utf-8"))
        import hashlib
        import urllib.parse
        def score2(t):
            s = t.lower(); v = 0
            for k in ("su-35", "su35", "suchoi 35", "sukhoi su-35", "su-35s", "su-35bm"):
                if k in s: v += 10
            for k in ("901", "knights", "falcons", "flanker", "maks", "aviamix"):
                if k in s: v += 3
            for k in ("mig-", "mikoyan", "mi-12", "su-27", "su-30", "su-34", "ssj-", "tupolev", "il-", "yak-", "stamp"):
                if k in s and "su-35" not in s.replace(" ", "-") and "su35" not in s: v -= 12
            return v
        ranked = sorted([t[5:] for t in td["titles"]], key=lambda t: (-score2(t), t))[:160]
        recs = {}
        for i, t in enumerate(ranked, 1):
            cid = f"c{i:03d}"
            if (CAND / (cid + ".jpg")).exists():
                name = t.replace(" ", "_")
                h = hashlib.md5(name.encode()).hexdigest()
                q = urllib.parse.quote(name, safe="(),-.'!_")
                recs[cid] = {
                    "id": cid, "title": t,
                    "url": f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/1280px-{q}",
                    "page": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(name),
                }

    items = []
    for name, cap, sub, alt, size, cid in SHOTS:
        assert cid in recs, f"candidate {cid} not in candidates.json"
        assert (CAND / (cid + ".jpg")).exists(), f"missing candidate file {cid}"
        items.append({"file": name, "cap": cap, "sub": sub, "alt": alt, "size": size})
    CFG["gallery"]["items"] = items
    CFG["stage"]["cuts"] = [
        {"file": name, "cap": cap, "desc": alt}
        for name, cap, sub, alt, size, cid in SHOTS if name in CUTS
    ][:5]

    (BASE / "su35.json").write_text(json.dumps(CFG, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # publish photos under semantic names
    for name, cap, sub, alt, size, cid in SHOTS:
        shutil.copyfile(CAND / (cid + ".jpg"), IMG / name)
    assert FEATURE in recs
    shutil.copyfile(CAND / (FEATURE + ".jpg"), IMG / "feature.jpg")

    caps = {i["file"]: i["cap"] for i in items}
    lines = [
        "# 苏-35 侧卫-E · 展示台 · 图片素材清单",
        "",
        "本站点**全部图片均为真实实拍照片**，无 AI 生成图、无 3D 渲染图。",
        "素材来自 Wikimedia Commons 收录的俄罗斯国防部 / 苏霍伊 / UAC 官方影像及各国航展摄影师作品，",
        "多数为 CC BY / CC BY-SA 授权或公有领域，具体作者与许可以各文件页为准；",
        "版权归原作者与原发布机构所有，仅供爱好者交流参考。",
        "",
        f"共 {len(SHOTS)} 张图集照片 + 1 张首屏主图；01 区「实拍精选台」的 5 张精选预览复用图集文件。",
        "",
        "| 站点文件名 | 说明 | Commons 原始文件名 | 来源文件页 |",
        "|---|---|---|---|",
    ]
    for name, cap, sub, alt, size, cid in SHOTS:
        r = recs[cid]
        lines.append(f'| `{name}` | {caps[name]} | {r["title"]} | [文件页]({r["page"]}) |')
    r = recs[FEATURE]
    lines.append(f'| `feature.jpg` | 首屏 / 实拍精选台主图 | {r["title"]} | [文件页]({r["page"]}) |')
    lines += [
        "",
        "## 说明",
        "",
        "- 02 区「多角度图集」共 30 张，点击任意图片可灯箱放大；01 区主图支持全屏查看（ESC 退出）。",
        "- 原始候选与拼图见 `_work/`（`_candidates/`、`contact*.jpg`、`candidates.json`），可据此替换选图。",
        "- 图片经 `images.weserv.nl` 统一缩放为 1280px 宽，仅做 JPEG 重编码，未做内容修改。",
        "",
        "## 免责声明",
        "",
        "照片版权归原作者与原发布机构所有；本页面仅作军事科普与爱好者交流使用，不代表任何官方立场。",
    ]
    (IMG / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    index = BASE / "index.html"
    if index.exists():
        html = index.read_text(encoding="utf-8")
        refs = sorted(set(re.findall(r"images/([A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp))", html)))
        missing = [r for r in refs if not (IMG / r).is_file()]
        print("published", len(SHOTS), "+ feature | html refs", len(refs), "| missing", missing)
        assert not missing
    else:
        print("published", len(SHOTS), "+ feature | index.html not built yet")

    readme = WORK / "README.site.md"
    if readme.exists():
        shutil.copyfile(readme, BASE / "README.md")
        print("restored project README.md")


if __name__ == "__main__":
    main()
