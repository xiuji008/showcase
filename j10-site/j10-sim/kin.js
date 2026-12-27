// 歼-10 猛龙 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 尺寸按公开口径（机长 16.9 m / 翼展 9.8 m / 最大速度 Ma 2.0）等比放大 2.5 倍作展示尺度，
// 为科普示意，非工程图纸；只呈现公开外形与通用机构，不含未公开内部构造。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。单位：展示尺度米。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，canard 鸭翼偏转，part/mode 显示。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 20, d: 92,  tgt: [0, 8, 0],    ex: 0,   canard: 0,   part: 'all',       mode: 'solid'},
  {t: 5,  az: 8,   el: 72, d: 90,  tgt: [0, 8, 0],    ex: 0,   canard: 0,   part: 'wing',      mode: 'solid'},
  {t: 10, az: 22,  el: 6,  d: 74,  tgt: [9, 6, 0],    ex: 0,   canard: 0,   part: 'intake',    mode: 'solid'},
  {t: 15, az: 165, el: 14, d: 80,  tgt: [-12, 8, 0],  ex: 0,   canard: 0,   part: 'engines',   mode: 'solid'},
  {t: 20, az: 150, el: 26, d: 88,  tgt: [-2, 8, 0],   ex: 0.3, canard: 0,   part: 'structure', mode: 'xray'},
  {t: 25, az: 55,  el: 30, d: 100, tgt: [0, 8, 0],    ex: 0.8, canard: 0,   part: 'all',       mode: 'solid'},
  {t: 30, az: 92,  el: 10, d: 94,  tgt: [0, 8, 0],    ex: 0,   canard: 0,   part: 'all',       mode: 'section'},
  {t: 35, az: 62,  el: 22, d: 66,  tgt: [10, 8, 0],   ex: 0,   canard: 0.8, part: 'canard',    mode: 'solid'},
  {t: 41, az: 38,  el: 20, d: 92,  tgt: [0, 8, 0],    ex: 0,   canard: 0,   part: 'all',       mode: 'solid'},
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
    canard: lerp(a.canard, b.canard, u),
    part: a.part,
    mode: a.mode,
  };
};

// 手动视角
export const VIEWS = {
  overview: {az: 38,  el: 20, d: 92, tgt: [0, 8, 0]},
  top:      {az: 8,   el: 72, d: 90, tgt: [0, 8, 0]},
  side:     {az: 90,  el: 10, d: 94, tgt: [0, 8, 0]},
  front:    {az: 0,   el: 12, d: 76, tgt: [10, 8, 0]},
  rear:     {az: 165, el: 14, d: 80, tgt: [-12, 8, 0]},
  belly:    {az: 58,  el: -4, d: 86, tgt: [0, 8, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['rear', '尾喷'], ['belly', '机腹'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '机身与外形'], ['structure', '机体结构'],
  ['canopy', '座舱罩'], ['canard', '近距耦合鸭翼'], ['wing', '三角主翼'],
  ['tail', '单垂尾与腹鳍'], ['intake', '腹部进气道'], ['engines', '单发与喷管'],
  ['gear', '前三点起落架'], ['stores', '外挂武器'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造',
  fuselage: '细长机身、大后掠三角翼与近距耦合鸭翼构成「鸭式三角翼」布局；机长 16.9 m、翼展 9.8 m（公开口径）',
  structure: '机体框架、翼梁与承力框的通用布置示意，仅在透视 / 剖面模式下可辨；具体结构未公开',
  canopy: '单座气泡式座舱罩位于前机身，座舱后方的背脊整流一直延伸到垂尾根部',
  canard: '位于座舱下方两侧的小面积后掠鸭翼，与主翼近距耦合，兼顾配平与涡升力；可随滑块偏转',
  wing: '大后掠切角三角主翼，带前缘机动襟翼与后缘襟副翼，翼下设外挂点',
  tail: '单垂尾根部带背脊整流，后机身下方一对腹鳍；无水平尾翼，俯仰由鸭翼与襟副翼共同控制',
  intake: '机腹进气道位于座舱下方、机翼之前，进气口带 DSI 附面层鼓包的公开外形示意',
  engines: '单台 AL-31FN 涡扇发动机位于后机身，收敛-扩张式喷管位于机身末端',
  gear: '前三点式起落架，前起落架位于进气道下方并带挡泥板，主起落架向内收入机身',
  stores: '翼下与机腹外挂点示意：中距空空导弹、近距空空导弹与副油箱；具体挂载构型以公开报道为准',
};

export const READOUTS = [
  ['机长 / 翼展', '16.9 m / 9.8 m'],
  ['最大速度', 'Ma 2.0'],
  ['最大升限', '18,000 m'],
  ['发动机', '1 × AL-31FN'],
  ['首飞', '1998.03.23'],
  ['气动布局', '鸭式三角翼'],
];

export const TITLE = '歼-10 猛龙 · 3D 结构透视台';
export const SUBTITLE = 'CHENGDU J-10 · VIGOROUS DRAGON · 科普示意 · 公开外形与通用机构';
