// 福特级核动力航空母舰 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 尺寸为公开外形口径的科普示意（全长 1,092 ft / 约 333 m、甲板宽 256 ft / 78 m），非工程图纸。
// 坐标系：x 沿舰长（舰艏 +x），y 向上，z 横向。单位：米。
// 只呈现公开外形与通用机构，不含未公开内部构造。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 22, d: 620, tgt: [0, 22, 0],    ex: 0,   part: 'all',      mode: 'solid'},
  {t: 6,  az: 4,   el: 72, d: 560, tgt: [0, 20, 0],    ex: 0,   part: 'deck',     mode: 'solid'},
  {t: 11, az: 105, el: 16, d: 260, tgt: [100, 26, 0],  ex: 0,   part: 'catapult', mode: 'solid'},
  {t: 16, az: 240, el: 20, d: 300, tgt: [-70, 26, 0],  ex: 0,   part: 'arrest',   mode: 'solid'},
  {t: 21, az: 128, el: 26, d: 200, tgt: [-40, 42, 20], ex: 0,   part: 'island',   mode: 'solid'},
  {t: 26, az: 52,  el: 30, d: 600, tgt: [0, 22, 0],    ex: 1,   part: 'all',      mode: 'solid'},
  {t: 31, az: 250, el: 18, d: 520, tgt: [0, 22, 0],    ex: 0,   part: 'all',      mode: 'section'},
  {t: 36, az: 155, el: 26, d: 300, tgt: [-35, 24, 0],  ex: 0.6, part: 'hangar',   mode: 'xray'},
  {t: 41, az: 38,  el: 22, d: 620, tgt: [0, 22, 0],    ex: 0,   part: 'all',      mode: 'solid'},
];

export const stateAt = (t) => {
  t = ((t % DURATION) + DURATION) % DURATION;
  let i = 0;
  for (let k = 0; k < SEGS.length; k++) if (SEGS[k].t <= t) i = k;
  const a = SEGS[i];
  const b = SEGS[(i + 1) % SEGS.length];
  const span = (i + 1 < SEGS.length ? b.t : a.t + (DURATION - a.t)) - a.t;
  const u = span > 0 ? smoother((t - a.t) / span) : 1;
  return {
    az: lerp(a.az, b.az, u),
    el: lerp(a.el, b.el, u),
    d: lerp(a.d, b.d, u),
    tgt: [lerp(a.tgt[0], b.tgt[0], u), lerp(a.tgt[1], b.tgt[1], u), lerp(a.tgt[2], b.tgt[2], u)],
    ex: lerp(a.ex, b.ex, u),
    part: a.part,
    mode: a.mode,
  };
};

// 手动视角
export const VIEWS = {
  overview: {az: 38,  el: 22, d: 620, tgt: [0, 22, 0]},
  top:      {az: 4,   el: 72, d: 560, tgt: [0, 20, 0]},
  bow:      {az: 105, el: 16, d: 260, tgt: [100, 26, 0]},
  deck:     {az: 200, el: 32, d: 330, tgt: [0, 26, 0]},
  island:   {az: 128, el: 26, d: 200, tgt: [-40, 42, 20]},
  side:     {az: 90,  el: 10, d: 540, tgt: [0, 22, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['bow', '舰艏'],
  ['deck', '甲板'], ['island', '舰岛'], ['side', '侧视'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['hull', '舰体分段'], ['deck', '直通飞行甲板'],
  ['catapult', 'EMALS 弹射轨道'], ['arrest', 'AAG 阻拦区'], ['island', '后移式舰岛'],
  ['elevator', '飞机升降机'], ['hangar', '机库甲板'], ['weapons', '先进武器升降机'],
  ['power', 'A1B 核动力示意'], ['airwing', '舰载机联队'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部结构',
  hull: '舰体全长 1,092 ft（约 333 m）、水线宽 134 ft（40.8 m），满载约 10 万长吨',
  deck: '平直直通甲板，宽 256 ft（78 m）；重新布置加油挂弹站位以提升出动率',
  catapult: '4 部 EMALS 电磁弹射器（舰艏 2 + 斜角甲板 2），取代蒸汽弹射',
  arrest: 'AAG 先进阻拦装置，全电控取代 Mk-7 液压拦阻索（工作状态示意）',
  island: '舰岛较尼米兹级后移、缩小，集成 DBR 双波段雷达阵面（CVN-78）',
  elevator: '3 部舷侧飞机升降机；甲板边缘开口与平台为公开外形示意',
  hangar: '机库甲板与航空维护空间（通用舱室示意，不含未公开内部构造）',
  weapons: '11 部先进武器升降机 AWE，取消蒸汽管路的弹药转运路径示意',
  power: '2 × A1B 压水堆、四轴推进，30+ 节；发电量约为尼米兹级 3 倍',
  airwing: '约 75 架舰载机（CVW-8 典型机型外形示意），F-35C 需回厂改装',
};

export const READOUTS = [
  ['排水量', '约 10 万长吨'],
  ['舰长/甲板宽', '333 / 78 m'],
  ['动力/航速', '2×A1B · 30+节'],
  ['弹射/阻拦', '4 EMALS · AAG'],
  ['舰载机', '75+ 架'],
  ['首舰服役', '2017.07'],
];

export const TITLE = '福特级 · 3D 结构透视台';
export const SUBTITLE = 'GERALD R. FORD CLASS CVN-78 · 科普示意 · 不含未公开内部结构';
