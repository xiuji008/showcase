// 运-20 鲲鹏 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 尺寸为官方公开口径（机长 47 m、翼展 45 m、机高 15 m）的科普示意，非工程图纸。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。单位：米。
// 只呈现公开外形与通用机构，不含未公开内部构造。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，ramp 尾门与装载姿态，part/mode 显示。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 18, d: 118, tgt: [0, 7, 0],    ex: 0,   ramp: 0,   part: 'all',      mode: 'solid'},
  {t: 5,  az: 8,   el: 70, d: 115, tgt: [0, 7, 0],    ex: 0,   ramp: 0,   part: 'wing',     mode: 'solid'},
  {t: 10, az: 0,   el: 10, d: 100, tgt: [4, 7, 0],    ex: 0,   ramp: 0,   part: 'engines',  mode: 'solid'},
  {t: 15, az: 175, el: 14, d: 88,  tgt: [-16, 7, 0],  ex: 0,   ramp: 1,   part: 'ramp',     mode: 'solid'},
  {t: 20, az: 150, el: 26, d: 92, tgt: [-6, 6, 0],   ex: 0,   ramp: 1,   part: 'hold',     mode: 'xray'},
  {t: 25, az: 55,  el: 28, d: 120, tgt: [0, 7, 0],    ex: 0.8, ramp: 0,   part: 'all',      mode: 'solid'},
  {t: 30, az: 92,  el: 14, d: 115, tgt: [0, 7, 0],    ex: 0,   ramp: 0,   part: 'all',      mode: 'section'},
  {t: 35, az: 60,  el: 34, d: 95, tgt: [2, 9, 8],    ex: 0.4, ramp: 0,   part: 'gear',     mode: 'xray'},
  {t: 41, az: 38,  el: 18, d: 118, tgt: [0, 7, 0],    ex: 0,   ramp: 0,   part: 'all',      mode: 'solid'},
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
    ramp: lerp(a.ramp, b.ramp, u),
    part: a.part,
    mode: a.mode,
  };
};

// 手动视角
export const VIEWS = {
  overview: {az: 38,  el: 18, d: 118, tgt: [0, 7, 0]},
  top:      {az: 8,   el: 70, d: 115, tgt: [0, 7, 0]},
  side:     {az: 90,  el: 8,  d: 115, tgt: [0, 7, 0]},
  front:    {az: 0,   el: 10, d: 100, tgt: [4, 7, 0]},
  ramp:     {az: 175, el: 14, d: 88,  tgt: [-16, 7, 0]},
  wing:     {az: 60,  el: 34, d: 95, tgt: [2, 9, 8]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['ramp', '尾门'], ['wing', '翼下'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '机身承力结构'], ['wing', '上单翼与翼梁'],
  ['tail', 'T 形尾翼'], ['engines', '四发挂架与短舱'], ['cockpit', '驾驶舱与航电'],
  ['hold', '货舱地板与系留'], ['ramp', '尾门与装卸跳板'],
  ['gear', '多轮主起落架'], ['fuel', '燃油与航电示意'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造',
  fuselage: '宽体机身，机长 47 m、翼展 45 m、机高 15 m（官方公开口径）',
  wing: '悬臂式上单翼、前缘后掠、无翼梢小翼；机翼从机背上方穿过不占货舱空间',
  tail: 'T 形尾翼：高垂尾顶端布置水平尾翼，为大型运输机典型识别特征',
  engines: '4 台大涵道比涡扇，翼下吊挂；运-20B 官方确认换装国产大推力发动机',
  cockpit: '玻璃化座舱与综合航电，具体航电型号公开资料未披露',
  hold: '货舱地板设系留装置与滚轮，可在几十分钟内完成双层 / 单层、伞兵 / 武装人员构型转换（唐长红公开介绍）',
  ramp: '尾部货舱大门与装卸跳板，可容纳主战坦克整车开入；配合装载 / 空投姿态调节',
  gear: '多轮多支柱式起落架与机身两侧整流罩，具备短距与野战机场起降能力',
  fuel: '机翼油箱与中央翼盒的通用布置示意，具体系统参数公开资料未披露',
};

export const READOUTS = [
  ['机长 / 翼展', '47 m / 45 m'],
  ['最大起飞重量', '220 t 级'],
  ['最大载重', '超 66 t'],
  ['最大航程', '> 7,800 km'],
  ['首飞', '2013.01.26'],
  ['正式列装', '2016.07.06'],
];

export const TITLE = '运-20 鲲鹏 · 3D 结构透视台';
export const SUBTITLE = 'XIAN Y-20 KUNPENG · 科普示意 · 公开外形与通用机构';
