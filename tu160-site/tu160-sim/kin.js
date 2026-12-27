// 图-160 白天鹅 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 尺寸为公开口径（机长 54.1 m、展开翼展 55.7 m、机高 13.1 m）的科普示意，非工程图纸。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。单位：米。
// 只呈现公开外形与通用机构，不含未公开内部构造。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，sweep 机翼后掠角（0 → 20°展开，1 → 65°全后掠），part/mode 显示。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 18, d: 119, tgt: [0, 8, 0],    ex: 0,   sweep: 0,   part: 'all',      mode: 'solid'},
  {t: 5,  az: 8,   el: 70, d: 117, tgt: [0, 8, 0],    ex: 0,   sweep: 0,   part: 'wing',     mode: 'solid'},
  {t: 10, az: 0,   el: 10, d: 102, tgt: [6, 8, 0],    ex: 0,   sweep: 0,   part: 'engines',  mode: 'solid'},
  {t: 15, az: 55,  el: 26, d: 110, tgt: [0, 8, 0],    ex: 0,   sweep: 1,   part: 'wing',     mode: 'solid'},
  {t: 20, az: 150, el: 20, d: 102, tgt: [-4, 7, 0],   ex: 0,   sweep: 0,   part: 'bay',      mode: 'xray'},
  {t: 25, az: 55,  el: 28, d: 123, tgt: [0, 8, 0],    ex: 0.8, sweep: 0,   part: 'all',      mode: 'solid'},
  {t: 30, az: 92,  el: 14, d: 117, tgt: [0, 8, 0],    ex: 0,   sweep: 0,   part: 'all',      mode: 'section'},
  {t: 35, az: 60,  el: 34, d: 98, tgt: [2, 9, 10],   ex: 0.4, sweep: 0,   part: 'gear',     mode: 'xray'},
  {t: 41, az: 38,  el: 18, d: 119, tgt: [0, 8, 0],    ex: 0,   sweep: 0,   part: 'all',      mode: 'solid'},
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
    sweep: lerp(a.sweep, b.sweep, u),
    part: a.part,
    mode: a.mode,
  };
};

// 手动视角
export const VIEWS = {
  overview: {az: 38,  el: 18, d: 119, tgt: [0, 8, 0]},
  top:      {az: 8,   el: 70, d: 117, tgt: [0, 8, 0]},
  side:     {az: 90,  el: 8,  d: 117, tgt: [0, 8, 0]},
  front:    {az: 0,   el: 10, d: 102, tgt: [6, 8, 0]},
  bay:      {az: 175, el: 14, d: 92, tgt: [-12, 7, 0]},
  wing:     {az: 60,  el: 34, d: 98, tgt: [2, 9, 10]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['bay', '弹舱'], ['wing', '翼下'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '翼身融合机身'], ['wing', '可变后掠翼与转轴'],
  ['tail', '十字形尾翼'], ['engines', '四发 NK-32 短舱'], ['cockpit', '四人制驾驶舱'],
  ['bay', '双弹舱与旋转挂架'], ['gear', '多轮主起落架'],
  ['fuel', '燃油与受油管示意'], ['avion', '航电与自卫系统示意'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造',
  fuselage: '细长翼身融合机身，机长 54.1 m、机高 13.1 m；白色哑光抗闪光涂层是「白天鹅」昵称的由来',
  wing: '外侧可动翼后掠角 20°—65°：展开翼展 55.70 m，全后掠 35.60 m；内侧固定段大后掠并与机身融合',
  tail: '十字形尾翼：垂尾与平尾交叉布置，平尾位于垂尾根部而非顶端（区别于 T 形尾翼）',
  engines: '4 台库兹涅佐夫 NK-32 加力涡扇，成对吊挂于两侧翼根固定段下方；单台加力推力约 245 kN',
  cockpit: '四人制机组（正副驾驶、领航员、武器系统操作员），由前起落架舱进入；Tu-160M 改为玻璃化座舱',
  bay: '前后两个内置弹舱，各设旋转式挂架；内置最大载弹 40 t，典型挂载 12 枚 Kh-55 / Kh-101 系列巡航导弹',
  gear: '前三点起落架，主起落架为六轮小车式，向后收入翼根；起飞滑跑约 2,200 m（275 t 条件）',
  fuel: '机翼与中央油箱通用布置示意，最大燃油量约 160 t；机头左侧设可伸缩空中加油受油管',
  avion: '电传操纵与综合航电的通用布置示意；Tu-160M 公开换装诺维拉 NV1.70 雷达、喜马拉雅电子战与雷杜特-70M 自卫系统',
};

export const READOUTS = [
  ['机长 / 翼展', '54.1 / 55.7 m'],
  ['最大起飞重量', '275 t'],
  ['内置最大载弹', '40 t'],
  ['最大速度', 'Ma 2.05'],
  ['发动机', '4 × NK-32'],
  ['首飞 / 服役', '1981 / 1987'],
];

export const TITLE = '图-160 白天鹅 · 3D 结构透视台';
export const SUBTITLE = 'TUPOLEV Tu-160 BLACKJACK · 科普示意 · 公开外形与通用机构';
