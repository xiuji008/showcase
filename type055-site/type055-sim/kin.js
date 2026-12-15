// 055 型导弹驱逐舰 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 尺寸为公开外形口径的科普示意（全长近 180 m、最大宽度超 20 m、112 单元通用垂发），非工程图纸。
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
  {t: 0,  az: 38,  el: 20, d: 340, tgt: [0, 10, 0],  ex: 0,   part: 'all',    mode: 'solid'},
  {t: 6,  az: 2,   el: 66, d: 300, tgt: [0, 12, 0],  ex: 0,   part: 'hull',   mode: 'solid'},
  {t: 11, az: 100, el: 14, d: 150, tgt: [58, 16, 0], ex: 0,   part: 'bow',    mode: 'solid'},
  {t: 16, az: 118, el: 16, d: 120, tgt: [34, 20, 0], ex: 0,   part: 'vls',    mode: 'solid'},
  {t: 21, az: 128, el: 20, d: 100, tgt: [24, 30, 0], ex: 0,   part: 'mast',   mode: 'solid'},
  {t: 26, az: 58,  el: 28, d: 330, tgt: [0, 10, 0],  ex: 1,   part: 'all',    mode: 'solid'},
  {t: 31, az: 250, el: 16, d: 280, tgt: [0, 10, 0],  ex: 0,   part: 'all',    mode: 'section'},
  {t: 36, az: 152, el: 24, d: 165, tgt: [-52, 14, 0], ex: 0.6, part: 'hangar', mode: 'xray'},
  {t: 41, az: 38,  el: 20, d: 340, tgt: [0, 10, 0],  ex: 0,   part: 'all',    mode: 'solid'},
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
  overview: {az: 38,  el: 20, d: 340, tgt: [0, 10, 0]},
  top:      {az: 2,   el: 66, d: 300, tgt: [0, 12, 0]},
  bow:      {az: 100, el: 14, d: 150, tgt: [58, 16, 0]},
  vls:      {az: 118, el: 16, d: 120, tgt: [34, 20, 0]},
  mast:     {az: 128, el: 20, d: 100, tgt: [24, 30, 0]},
  side:     {az: 90,  el: 8,  d: 285, tgt: [0, 11, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['bow', '舰艏'],
  ['vls', '垂发'], ['mast', '桅杆'], ['side', '侧视'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['hull', '隐身舰体'], ['bow', '舰艏主炮'], ['vls', '通用垂发'],
  ['mast', '一体化桅杆'], ['ciws', '1130 近防炮'], ['bridge', '舰桥驾驶室'],
  ['hangar', '双直升机库'], ['power', '全燃动力示意'], ['heli', '舰载直升机'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部结构',
  hull: '隐身舰体设计，全长近 180 米、最大宽度超 20 米（官方口径）',
  bow: '单管 130 毫米主炮，对海对陆为主并兼顾一定防空',
  vls: '112 单元通用垂直发射系统，前 64 后 48（官方公开）',
  mast: '一体化集成桅杆，双波段有源相控阵雷达（S + X 波段）',
  ciws: '1130 型 11 管 30 毫米近防炮，俗称「万发炮」',
  bridge: '隐身外形舰桥与驾驶室（公开外形示意）',
  hangar: '双直升机机库，可搭载 2 架直升机（官方公开）',
  power: '全燃联合动力 + 综合电力（科普示意，细节未公开）',
  heli: '可搭载直-20F 反潜直升机等公开型号（外形示意）',
};

export const READOUTS = [
  ['满载排水量', '超 1.2 万吨'],
  ['舰长 / 舰宽', '近 180 m / 超 20 m'],
  ['通用垂直发射', '112 单元'],
  ['主炮', '单管 130 mm'],
  ['雷达', '双波段有源相控阵'],
  ['首舰入列', '2020.01 南昌舰'],
];

export const TITLE = '055 型驱逐舰 · 3D 结构透视台';
export const SUBTITLE = 'TYPE 055 RENHAI-CLASS · 科普示意 · 不含未公开内部结构';
