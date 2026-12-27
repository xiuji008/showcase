// F-35 闪电 II · 单一状态源。所有几何姿态、面板读数、镜头参数都由 stateAt(t) 推导。
// 只呈现公开外形与通用机构，不含未公开内部构造；几何为按公开三视图比例搭建的科普示意，非工程图纸。
// 坐标系：x 沿机身（机头 +x），y 向上，z 横向（右翼 +z）。
// 展示单位：机长 40 / 翼展 27 / 机高 11，与公开口径 15.7 / 10.7 / 4.4 m 同比例放大便于检视。
// state 字段：az/el/d/tgt 相机，ex 拆解程度，stovl STOVL 构型（0 常规飞行 → 1 垂直起降），part/mode 显示。

export const DURATION = 45;

const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a, b, u) => a + (b - a) * u;

// 导览分镜：每个分段从 t 起把镜头连续过渡到本段目标；part/mode 在段首即刻切换。
export const SEGS = [
  {t: 0,  az: 38,  el: 18, d: 82, tgt: [0, 7, 0],    ex: 0,   stovl: 0,   part: 'all',      mode: 'solid'},
  {t: 5,  az: 8,   el: 72, d: 80, tgt: [0, 7, 0],    ex: 0,   stovl: 0,   part: 'wing',     mode: 'solid'},
  {t: 10, az: 0,   el: 10, d: 72, tgt: [6, 7, 0],    ex: 0,   stovl: 0,   part: 'intake',   mode: 'solid'},
  {t: 15, az: 155, el: 16, d: 70, tgt: [-4, 7, 0],   ex: 0,   stovl: 0,   part: 'engine',   mode: 'solid'},
  {t: 20, az: 175, el: 22, d: 66, tgt: [-2, 6, 0],   ex: 0,   stovl: 0.9, part: 'stovl',    mode: 'xray'},
  {t: 25, az: 55,  el: 28, d: 86, tgt: [0, 7, 0],    ex: 0.8, stovl: 0,   part: 'all',      mode: 'solid'},
  {t: 30, az: 92,  el: 14, d: 80, tgt: [0, 7, 0],    ex: 0,   stovl: 0,   part: 'all',      mode: 'section'},
  {t: 35, az: 60,  el: 32, d: 68, tgt: [2, 7, 6],    ex: 0.4, stovl: 0,   part: 'bay',      mode: 'xray'},
  {t: 41, az: 38,  el: 18, d: 82, tgt: [0, 7, 0],    ex: 0,   stovl: 0,   part: 'all',      mode: 'solid'},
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
    stovl: lerp(a.stovl, b.stovl, u),
    part: a.part,
    mode: a.mode,
  };
};

// 手动视角
export const VIEWS = {
  overview: {az: 38,  el: 18, d: 82, tgt: [0, 7, 0]},
  top:      {az: 8,   el: 72, d: 80, tgt: [0, 7, 0]},
  side:     {az: 90,  el: 8,  d: 80, tgt: [0, 7, 0]},
  front:    {az: 0,   el: 10, d: 72, tgt: [6, 7, 0]},
  bay:      {az: 175, el: 20, d: 64, tgt: [-2, 6, 0]},
  engine:   {az: 150, el: 16, d: 70, tgt: [-8, 7, 0]},
};

export const VIEW_KEYS = [
  ['overview', '全景'], ['top', '俯视'], ['side', '侧视'],
  ['front', '正面'], ['bay', '弹舱'], ['engine', '尾喷'],
];

export const MODE_KEYS = [['solid', '实体'], ['xray', '透视'], ['section', '剖面']];

export const PARTS = [
  ['all', '总体拆解'], ['fuselage', '翼身融合隐身机身'], ['wing', '梯形主翼与襟副翼'],
  ['tail', '外倾双垂尾与平尾'], ['intake', 'DSI 无隔道进气道'],
  ['engine', 'F135 与锯齿尾喷'], ['cockpit', '单座座舱与 HMDS'],
  ['bay', '双内置弹舱与舱门'], ['gear', '前三点起落架'],
  ['sensor', 'EOTS / DAS / APG-81'], ['stovl', 'B 型升力风扇与三轴承喷管'],
];

export const PART_NOTES = {
  all: '科普示意 · 只呈现公开外形与通用机构，不含未公开内部构造；展示尺度按公开三视图比例等比放大',
  fuselage: '翼身融合与多面体棱线构成隐身外形，机长 15.7 m、机高 4.4 m；机身下表面与翼面平滑过渡以控制雷达散射',
  wing: '梯形中等后掠主翼，A/B 型翼展 10.7 m，C 型舰载型加大翼展并设折叠翼；后缘襟副翼与翼尖挂点按通用布置示意',
  tail: '两片外倾 V 形垂尾配全动平尾，是 F-35 最易识别的尾部特征；垂尾外倾与边缘平行处理用于降低侧向雷达反射',
  intake: '无附面层隔道超音速进气道（DSI）：固定三维鼓包压缩气流并排开附面层，取消传统隔道，兼顾隐身与进气效率',
  engine: '单台 F135 加力涡扇（F135-PW-100 等），官方公布最大推力约 43,000 lbf 级；锯齿状尾喷口降低红外与雷达特征',
  cockpit: '单座气泡座舱盖与侧杆操纵；以大尺寸全景触摸屏与 HMDS 头盔显示取代传统平视显示器，属公开型号级描述',
  bay: '机身腹部两个内置弹舱，各设舱门与挂架；隐身构型下武器内置，A 型另设机炮，外挂点仅用于非隐身任务',
  gear: '前三点起落架向内收入机身：前轮舱在机头下方，主轮舱在进气道与弹舱之间；C 型另设拦阻钩与加强结构',
  sensor: '机头 AN/APG-81 有源相控阵雷达、机腹棱形 EOTS 光电瞄准系统，以及 AN/AAQ-37 DAS 分布式孔径系统的窗口布置示意',
  stovl: '仅 F-35B：座舱后升力风扇、三轴承旋转尾喷管与翼根滚转喷口构成短距起飞/垂直降落系统；此机构在 A/C 型上不装，示意单独列出',
};

export const READOUTS = [
  ['机长 / 翼展', '15.7 / 10.7 m'],
  ['机高', '4.4 m'],
  ['最大速度', 'Ma 1.6'],
  ['发动机', '1 × F135'],
  ['最大起飞重量', '70,000 lb'],
  ['首飞 / 全速生产', '2006 / 2024'],
];

export const TITLE = 'F-35 闪电 II · 3D 结构透视台';
export const SUBTITLE = 'LOCKHEED MARTIN F-35 LIGHTNING II · 科普示意 · 公开外形与通用机构';
