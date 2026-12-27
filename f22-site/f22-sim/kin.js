// F-22 猛禽 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 尺寸按公开口径（机长 18.92 m / 翼展 13.56 m / 机高 5.08 m）等比放大 2.5 倍作展示尺度，
// 为科普示意，非工程图纸；只呈现公开外形与通用机构，不含未公开内部构造。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。单位：展示尺度米。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，nozzle 二元矢量喷口偏转，part/mode 显示。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 20, d: 96,  tgt: [0, 8, 0],    ex: 0,   nozzle: 0,   part: 'all',      mode: 'solid'},
  {t: 5,  az: 8,   el: 72, d: 94,  tgt: [0, 8, 0],    ex: 0,   nozzle: 0,   part: 'wing',     mode: 'solid'},
  {t: 10, az: 0,   el: 12, d: 82,  tgt: [8, 8, 0],    ex: 0,   nozzle: 0,   part: 'intake',   mode: 'solid'},
  {t: 15, az: 168, el: 16, d: 84,  tgt: [-12, 8, 0],  ex: 0,   nozzle: 0.9, part: 'engines',  mode: 'solid'},
  {t: 20, az: 150, el: 24, d: 88,  tgt: [-2, 7, 0],   ex: 0.3, nozzle: 0,   part: 'bay',      mode: 'xray'},
  {t: 25, az: 55,  el: 30, d: 104, tgt: [0, 8, 0],    ex: 0.8, nozzle: 0,   part: 'all',      mode: 'solid'},
  {t: 30, az: 92,  el: 12, d: 98,  tgt: [0, 8, 0],    ex: 0,   nozzle: 0,   part: 'all',      mode: 'section'},
  {t: 35, az: 58,  el: 34, d: 84,  tgt: [4, 9, 7],    ex: 0.4, nozzle: 0,   part: 'gear',     mode: 'xray'},
  {t: 41, az: 38,  el: 20, d: 96,  tgt: [0, 8, 0],    ex: 0,   nozzle: 0,   part: 'all',      mode: 'solid'},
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
    nozzle: lerp(a.nozzle, b.nozzle, u),
    part: a.part,
    mode: a.mode,
  };
};

// 手动视角
export const VIEWS = {
  overview: {az: 38,  el: 20, d: 96, tgt: [0, 8, 0]},
  top:      {az: 8,   el: 72, d: 94, tgt: [0, 8, 0]},
  side:     {az: 90,  el: 10, d: 96, tgt: [0, 8, 0]},
  front:    {az: 0,   el: 12, d: 82, tgt: [8, 8, 0]},
  rear:     {az: 168, el: 16, d: 84, tgt: [-12, 8, 0]},
  belly:    {az: 58,  el: -4, d: 88, tgt: [0, 8, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['rear', '尾喷'], ['belly', '机腹'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '机身与隐身外形'], ['wing', '菱形主翼与边条'],
  ['tail', '外倾双垂尾与平尾'], ['engines', '双发 F119 与二元喷口'], ['intake', '加莱特进气道'],
  ['cockpit', '座舱与航电'], ['bay', '内置主 / 侧弹舱'],
  ['gear', '前三点起落架'], ['radar', 'APG-77 与传感器'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造',
  fuselage: '翼身融合与棱线连续的低可探测外形，机长 18.92 m、翼展 13.56 m、机高 5.08 m（公开口径）',
  wing: '梯形菱形主翼，前缘后掠约 42°、后缘前掠，配合机身边条形成 F-22 典型的俯视轮廓',
  tail: '双垂尾向外倾斜约 27°、全动平尾与机翼后缘共形，是隐身与机动布局的显著特征',
  engines: '2 台 F119-PW-100 涡扇，二元俯仰推力矢量喷口可上下偏转，是无尾力矩之外的俯仰控制手段',
  intake: '加莱特（Caret）斜切进气口与 S 形管道为公开的隐身进气设计特征，遮挡发动机正面',
  cockpit: '单座气泡座舱盖与玻璃化座舱，配 AN/APG-77 有源相控阵雷达与综合航电；具体架构未公开',
  bay: '机腹主弹舱与两侧侧弹舱全部内置挂载，典型为 6 枚 AIM-120 与 2 枚 AIM-9，维持隐身构型',
  gear: '前三点式起落架，前起落架双轮、主起落架单轮，收入机身与翼根轮舱',
  radar: 'AN/APG-77 AESA 雷达阵面与分布式孔径的通用布置示意，具体性能参数公开资料未披露',
};

export const READOUTS = [
  ['机长 / 翼展', '18.92 m / 13.56 m'],
  ['最大速度', 'Ma 2.25 级'],
  ['超音速巡航', 'Ma 1.5 以上'],
  ['发动机', '2 × F119-PW-100'],
  ['首飞', '1997.09.07'],
  ['量产架数', '187 架'],
];

export const TITLE = 'F-22 猛禽 · 3D 结构透视台';
export const SUBTITLE = 'LOCKHEED MARTIN F-22A RAPTOR · 科普示意 · 公开外形与通用机构';
