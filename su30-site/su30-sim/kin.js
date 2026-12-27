// 苏-30 侧卫 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 只呈现公开外形与通用机构，不含未公开内部构造；几何为按公开三视图比例搭建的科普示意，非工程图纸。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。
// 展示单位：机长 44 / 翼展 30 / 机高 12.8，与公开口径 21.9 / 14.7 / 6.36 m 同比例放大便于检视。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，aux 鸭翼偏转（伊尔库特产线三翼面构型），part/mode 显示。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 18, d: 96, tgt: [0, 8, 0],    ex: 0,   aux: 0,   part: 'all',      mode: 'solid'},
  {t: 5,  az: 8,   el: 72, d: 94, tgt: [0, 8, 0],    ex: 0,   aux: 0,   part: 'wing',     mode: 'solid'},
  {t: 10, az: 0,   el: 10, d: 84, tgt: [8, 8, 0],    ex: 0,   aux: 0,   part: 'intake',   mode: 'solid'},
  {t: 15, az: 155, el: 16, d: 82, tgt: [-6, 8, 0],   ex: 0,   aux: 0,   part: 'engine',   mode: 'solid'},
  {t: 20, az: 175, el: 22, d: 78, tgt: [-2, 7, 0],   ex: 0,   aux: 0.9, part: 'canard',   mode: 'xray'},
  {t: 25, az: 55,  el: 28, d: 100,tgt: [0, 8, 0],    ex: 0.8, aux: 0,   part: 'all',      mode: 'solid'},
  {t: 30, az: 92,  el: 14, d: 94, tgt: [0, 8, 0],    ex: 0,   aux: 0,   part: 'all',      mode: 'section'},
  {t: 35, az: 60,  el: 32, d: 80, tgt: [4, 8, 6],    ex: 0.4, aux: 0,   part: 'pylon',    mode: 'xray'},
  {t: 41, az: 38,  el: 18, d: 96, tgt: [0, 8, 0],    ex: 0,   aux: 0,   part: 'all',      mode: 'solid'},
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
    aux: lerp(a.aux, b.aux, u),
    part: a.part,
    mode: a.mode,
  };
};

// 手动视角
export const VIEWS = {
  overview: {az: 38,  el: 18, d: 96, tgt: [0, 8, 0]},
  top:      {az: 8,   el: 72, d: 94, tgt: [0, 8, 0]},
  side:     {az: 90,  el: 8,  d: 94, tgt: [0, 8, 0]},
  front:    {az: 0,   el: 10, d: 84, tgt: [8, 8, 0]},
  pylon:    {az: 62,  el: 26, d: 82, tgt: [2, 7, 6]},
  engine:   {az: 150, el: 16, d: 84, tgt: [-10, 8, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['pylon', '挂载'], ['engine', '尾喷'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '升力体翼身融合机身'], ['wing', '梯形主翼与翼根边条'],
  ['tail', '双垂尾与全动平尾'], ['intake', '翼下可调进气道'],
  ['engine', '双 AL-31F 与尾喷'], ['cockpit', '串列双座座舱与 IRST'],
  ['canard', '三翼面鸭翼（伊尔库特产线）'], ['gear', '前三点起落架'],
  ['pylon', '多用途外挂点与武器'], ['sensor', '机头雷达与光电系统'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造；展示尺度按公开三视图比例等比放大',
  fuselage: '由苏-27UB 双座机体发展，机长 21.9 m、机高 6.36 m；翼身之间以大边条平滑过渡形成升力体布局，机腹双发动机短舱分置',
  wing: '梯形中等后掠主翼，翼展 14.7 m，前缘机动襟翼与后缘襟副翼按通用布置示意；翼根大边条在大迎角下提供额外涡升力',
  tail: '两片垂尾与全动平尾构成常规布局；部分产线在垂尾间设置减速/尾锥整流，属公开外形特征',
  intake: '两侧翼下矩形可调进气道，进气口设防异物格栅与附面层隔道；S 形管道与发动机短舱按通用布置示意',
  engine: '两台 AL-31F 加力涡扇；伊尔库特产线（Su-30MKI / SM 等）改配 AL-31FP 并加装推力矢量喷口，共青城产线 MKK / MK2 不装，此处按家族通用外形示意',
  cockpit: '串列双座座舱，前座飞行员、后座武器系统官；风挡右前方 OLS 光电/红外搜索跟踪装置，沿用侧卫家族的座舱布置',
  canard: '仅伊尔库特产线三翼面构型（Su-30MKI / MKI(A) / SM / SM2 等）在翼根前加装小鸭翼，与矢量喷口配合实现超机动；拖动「鸭翼偏转」滑块可查看其偏转示意',
  gear: '前三点起落架：前轮为双轮、主轮各为单轮大直径轮胎，适应简易跑道；收入机身与翼根轮舱',
  pylon: '侧卫家族典型多用途挂载：翼下与机腹多个挂点可挂 R-73 / R-77 空空弹、空地弹与副油箱，此处为通用外形示意，不代表具体挂载清单',
  sensor: '机头 N001 系列雷达（各产线/批次不同）、风挡前 OLS 光电探头与翼尖电子对抗吊舱的窗口布置示意；具体航电内部构造不绘制',
};

export const READOUTS = [
  ['机长 / 翼展', '21.9 / 14.7 m'],
  ['机高', '6.36 m'],
  ['最大速度', 'Ma 2.0 级'],
  ['发动机', '2 × AL-31F'],
  ['最大起飞重量', '约 34.5 t'],
  ['首飞 / 更名', '1989 / 1996'],
];

export const TITLE = '苏-30 侧卫 · 3D 结构透视台';
export const SUBTITLE = 'SUKHOI Su-30 · FLANKER-C · 科普示意 · 公开外形与通用机构';
