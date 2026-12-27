// 苏-35 侧卫-E · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 只呈现公开外形与通用机构，不含未公开内部构造；几何为按公开三视图比例搭建的科普示意，非工程图纸。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。
// 展示单位：机长 44 / 翼展 31 / 机高 12，与公开口径 21.9 / 15.3 / 5.9 m 同比例放大便于检视。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，aux 三维矢量喷口偏转，part/mode 显示。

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
  {t: 10, az: 0,   el: 10, d: 84, tgt: [8, 8, 0],    ex: 0,   aux: 0,   part: 'sensor',   mode: 'solid'},
  {t: 15, az: 155, el: 16, d: 80, tgt: [-8, 8, 0],   ex: 0,   aux: 0.9, part: 'engine',   mode: 'xray'},
  {t: 20, az: 175, el: 22, d: 76, tgt: [-4, 7, 0],   ex: 0,   aux: 0.6, part: 'engine',   mode: 'solid'},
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
  engine:   {az: 150, el: 16, d: 80, tgt: [-10, 8, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['pylon', '挂载'], ['engine', '尾喷'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '升力体翼身融合机身'], ['wing', '梯形主翼与翼根边条'],
  ['tail', '双垂尾与差动平尾'], ['intake', '翼下可调进气道'],
  ['engine', 'AL-41F1S 与三维矢量喷口'], ['cockpit', '单座座舱与 K-36D-5'],
  ['gear', '前三点起落架'], ['pylon', '外挂点与武器'],
  ['sensor', '雪豹-E 与 OLS-35'], ['defense', '电子对抗与干扰弹'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造；展示尺度按公开三视图比例等比放大',
  fuselage: '在苏-27 家族基础上深度改进，机长 21.9 m、机高 5.9 m；加强机体结构、取消机背减速板，以差动平尾配合矢量喷口实现超机动',
  wing: '梯形主翼翼展 15.3 m，前缘机动襟翼与后缘襟副翼按通用布置示意；翼根大边条与升力体机身平滑融合',
  tail: '两片垂尾配全动平尾；取消苏-27 的机背大型减速板，改由差动平尾与方向舵联合完成减速与姿态控制',
  intake: '两侧翼下矩形可调进气道配可动斜板与防异物格栅；S 形管道与发动机短舱按通用布置示意',
  engine: '两台 AL-41F1S（117S）加力涡扇，配可俯仰/偏航的三维轴对称矢量喷口；拖动「三维矢量喷口」滑块可查看偏转示意，通用机构不含内部构造',
  cockpit: '单座座舱配 K-36D-5 弹射座椅；以大尺寸多功能显示器与平视显示器构成座舱，属公开型号级描述',
  gear: '加强型前三点起落架：前轮双轮、主轮单轮大直径轮胎，收入机身与翼根轮舱',
  pylon: '公开资料常见 12 个外挂点，可挂 R-73 / R-77 / R-27 空空弹与空地精确制导弹药；此处为通用外形示意，不代表具体挂载清单',
  sensor: '机头 N035「雪豹-E」无源相控阵雷达、风挡右前 OLS-35 红外搜索跟踪装置，以及机翼/尾锥天线窗口的布置示意；航电内部构造不绘制',
  defense: '翼尖电子对抗吊舱与机背红外干扰弹发射器的公开外形示意，用于描述自卫系统布置，不涉及具体型号参数',
};

export const READOUTS = [
  ['机长 / 翼展', '21.9 / 15.3 m'],
  ['机高', '5.9 m'],
  ['最大速度', 'Ma 2.25 级'],
  ['发动机', '2 × AL-41F1S'],
  ['最大起飞重量', '约 34.5 t'],
  ['首飞 / 服役', '2008 / 2014'],
];

export const TITLE = '苏-35 侧卫-E · 3D 结构透视台';
export const SUBTITLE = 'SUKHOI Su-35S · FLANKER-E · 科普示意 · 公开外形与通用机构';
