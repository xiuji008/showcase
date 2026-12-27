// 苏-57 · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 只呈现公开外形与通用机构，不含未公开内部构造；几何为按公开三视图比例搭建的科普示意，非工程图纸。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。
// 展示单位：机长 40 / 翼展 28 / 机高 9.2，与公开口径 20.1 / 14.1 / 4.6 m 同比例放大便于检视。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，aux LEVCON 可动前缘边条偏转，part/mode 显示。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 18, d: 90, tgt: [0, 8, 0],    ex: 0,   aux: 0,   part: 'all',      mode: 'solid'},
  {t: 5,  az: 8,   el: 72, d: 88, tgt: [0, 8, 0],    ex: 0,   aux: 0.8, part: 'wing',     mode: 'solid'},
  {t: 10, az: 0,   el: 10, d: 80, tgt: [8, 8, 0],    ex: 0,   aux: 0,   part: 'intake',   mode: 'solid'},
  {t: 15, az: 155, el: 16, d: 78, tgt: [-6, 8, 0],   ex: 0,   aux: 0,   part: 'engine',   mode: 'solid'},
  {t: 20, az: 175, el: 22, d: 74, tgt: [-2, 7, 0],   ex: 0,   aux: 0,   part: 'bay',      mode: 'xray'},
  {t: 25, az: 55,  el: 28, d: 94, tgt: [0, 8, 0],    ex: 0.8, aux: 0,   part: 'all',      mode: 'solid'},
  {t: 30, az: 92,  el: 14, d: 88, tgt: [0, 8, 0],    ex: 0,   aux: 0,   part: 'all',      mode: 'section'},
  {t: 35, az: 60,  el: 32, d: 76, tgt: [2, 8, 6],    ex: 0.4, aux: 0,   part: 'bay',      mode: 'xray'},
  {t: 41, az: 38,  el: 18, d: 90, tgt: [0, 8, 0],    ex: 0,   aux: 0,   part: 'all',      mode: 'solid'},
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
  overview: {az: 38,  el: 18, d: 90, tgt: [0, 8, 0]},
  top:      {az: 8,   el: 72, d: 88, tgt: [0, 8, 0]},
  side:     {az: 90,  el: 8,  d: 88, tgt: [0, 8, 0]},
  front:    {az: 0,   el: 10, d: 80, tgt: [8, 8, 0]},
  bay:      {az: 175, el: 20, d: 72, tgt: [-2, 7, 0]},
  engine:   {az: 150, el: 16, d: 78, tgt: [-8, 8, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['bay', '弹舱'], ['engine', '尾喷'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '升力体翼身融合机身'], ['wing', '梯形主翼与 LEVCON 边条'],
  ['tail', '外倾双垂尾与全动平尾'], ['intake', '加莱特进气道与 S 形管道'],
  ['engine', '双发与三维矢量喷口'], ['cockpit', '单座座舱与 101KS'],
  ['bay', '内置主弹舱与侧弹舱'], ['gear', '前三点起落架'],
  ['sensor', 'N036 有源相控阵与光电'], ['skin', '隐身边缘与舱门锯齿'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造；展示尺度按公开三视图比例等比放大',
  fuselage: '升力体翼身融合布局，机长 20.1 m、机高 4.6 m；机腹扁平、机背与翼面平滑过渡，为控制雷达散射采用多面体棱线与平行边缘处理',
  wing: '大后掠梯形主翼翼展 14.1 m，翼根前缘设可独立偏转的 LEVCON 可动边条；拖动「LEVCON 边条」滑块可查看其下偏示意，属公开型号级描述',
  tail: '两片外倾 V 形垂尾配全动平尾；垂尾外倾与翼面边缘平行处理是苏-57 低可探测外形的主要特征',
  intake: '机腹两侧加莱特式可调进气道与 S 形管道示意，用于遮蔽发动机迎风面；具体内部构造、附面层处理与雷达屏障不绘制',
  engine: '两台加力涡扇（早期批次 AL-41F1 / 117，后续批次换装「产品 30」）配三维轴对称矢量喷口；此处按公开外形作通用机构示意',
  cockpit: '单座座舱与 101KS 光电系统：座舱盖、风挡前 101KS-V 红外探头与机背光电转塔的窗口布置示意，不涉及航电内部构造',
  bay: '机腹两个串列主弹舱与翼根侧弹舱，隐身构型下武器内置；舱门开启与内置武器为公开图片可见的通用示意，不代表具体挂载清单',
  gear: '前三点起落架收入机身与翼根轮舱；前轮舱在机头下方、主轮舱在进气道与弹舱之间，按通用布置示意',
  sensor: '机头 N036「松鼠」有源相控阵雷达及侧视阵面、101KS 分布式光电/红外与紫外告警窗口的布置示意；参数与内部构造不标注',
  skin: '舱门与口盖的锯齿边缘、翼面平行处理与表面涂层的低可探测外形示意；RCS 数值等未公开参数一律不绘制、不标注',
};

export const READOUTS = [
  ['机长 / 翼展', '20.1 / 14.1 m'],
  ['机高', '4.6 m'],
  ['最大速度', 'Ma 2.0 级'],
  ['发动机', '2 × AL-41F1'],
  ['最大起飞重量', '约 35 t 级'],
  ['首飞 / 交付', '2010 / 2020'],
];

export const TITLE = '苏-57 · 3D 结构透视台';
export const SUBTITLE = 'SUKHOI Su-57 · FELON / PAK FA · 科普示意 · 公开外形与通用机构';
