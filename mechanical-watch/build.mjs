/*
 * Fig 1 — 机械机芯 · 擒纵调速（等距机械图解 / Figure 档，40–80 零件）
 * ===========================================================================
 *
 * 1. 概念 / 物体本身就是解释
 *    一句话：上紧的发条经四级轮系把连续力矩送到一个 15 齿擒纵轮；摆轮与游丝
 *    以 4 Hz 摆动，擒纵叉每次摆过中心只放过一个齿，连续的力被切成每秒 8 次
 *    滴答；固定的 32:1 传动比把这些滴答折算成秒针的走动。快慢针改变游丝的
 *    有效长度，摆频随之微调，日差就是它的读数。
 *    物体：一台装在钟表匠检验台上的开放式机芯（skeleton movement），带脚的
 *    底板、抬高的圆形主板、镂空轴承桥、发条鼓、表冠上弦机构、独立的秒盘、
 *    动力储备尺和调速盘。读者看到的是一台能拆能装的真机器，不是方块和箭头。
 *
 * 2. 真实模型（所有读数、运动和 caption 都从这一组数推导）
 *    振频          28,800 A/h = 8 滴答/秒 = 摆轮 4 Hz（半振动 / 全振动 = 2）
 *    擒纵轮        15 齿；每一滴答放过一齿 → 8 齿/秒 → 1920 转/小时
 *    传动比        擒纵轮 32 转 = 四番轮（秒轮）1 转 → 秒轮 60 转/小时
 *    秒针          1 转/分；显示秒数 = 滴答数 / 8
 *    轮系          中心轮 1 转/小时、三番轮 8、四番轮 60、擒纵轮 1920
 *                  （相对擒纵轮的角度比 1/1920、1/240、1/32、1）
 *    快慢针        摆频 f = 8·(1 + rate/86400) 滴答/秒；日差即 rate 秒/日
 *    摆轮          θ = 1.9·sin(π·滴答数) rad（每个滴答过零一次）
 *    擒纵轮        θ = (⌊滴答数⌋ + ease(小数部分))·2π/15，逐齿步进
 *    发条          百分比读数；演示中缓慢消耗，表冠上弦补充
 *    演示器为便于观察把发条消耗压缩，其余全部是真实时间与真实比例。
 *
 * 3. 零件清单（按技能分组，约 78 件；每个零件都坐在另一个零件上）
 *    A 台座   底板、4 只脚（法兰+脚柱）、内嵌凹槽、4 角螺钉、铭牌+2 螺钉
 *             +3 条刻线+"CAL.01"、动力尺、tick 行、动力滑块、4 个机芯支座
 *    B 主板   圆形主板、外圈刻度（120 格）、内圈刻线、4 个固定凸台+螺钉
 *    C 储能   发条鼓身、鼓盖、齿圈（28 齿）、中心方孔、发条螺旋、外桩、
 *             棘轮圈、棘爪、上弦柄轴、表冠支座、滚花表冠、表冠指针、回位弹簧
 *    D 传动   中心轮(22)、三番轮(18)、四番轮(16)：每件 = 轮体+齿片+内圈+
 *             外圈+辐条+偏心点+小齿轮+宝石；4 根轴承桥柱+4 条桥臂+4 个
 *             上轴承盖+4 颗宝石
 *    E 擒纵   15 齿擒纵轮（钩齿）、擒纵叉（3 臂+2 叉瓦+叉头）、叉轴、
 *             圆盘钉、叉夹板
 *    F 调速   摆轮（镂空环+3 辐条+12 颗调节螺钉）、摆轴、游丝、内桩、外桩、
 *             摆轮夹板柱、摆轮夹板、快慢针刻度弧、快慢针
 *    G 读数   秒盘、60 格刻度、秒针、中心宝石、3 颗螺钉、滴答脉冲点、
 *             调速盘+刻度弧+指针
 *
 * 4. 相机 / 布局
 *    azimuth 42°、elevation 36°（略高于 30°，看得进开放的机芯）；
 *    viewBox 720×470，pad 38。世界单位 ≈ 1 px，x/y 在地面、z 向上。
 *    底板 {x:-168,y:-138,w:336,d:276}；主板圆心 (0,0)、r=102、顶面 z=15；
 *    齿轮顶 z=20，轴承桥 z=24，摆轮顶 z=24、游丝 z=25，摆轮夹板 z=28。
 *
 * 5. 画家顺序
 *    从下到上按 z 分层：台座 → 主板 → 轮系（同层内按 depthOf 排序）→
 *    擒纵/摆轮/游丝 → 轴承桥与夹板 → 外围仪表。旋转件按同一 z 平面投影，
 *    用精确的屏幕仿射矩阵旋转（M·R(θ)·M⁻¹），每帧只改一个 transform。
 *    形状真的会变的只有游丝、发条螺旋、快慢针三条路径。
 *
 * 运行： node build.mjs            生成浅色 + 深色两个独立页面
 *        node build.mjs --audit    几何自检（啮合、支撑、层数、零件数）
 */
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";

/* 裸函数名：注入 live 的函数体在页面里只能看到 kit 内联后的全局，不能依赖 k. */
const {
  iso, onTop, lineOnTop, ring, radialTicks, topTicks, sideArc, knurl, coil,
  cylinder, slabOf, extrude, solidSvg, lineSvg, dotsSvg, faceTextSvg, topMatrix,
  pathOf, depthOf, corners, insetPlan, planOutline, haloOf, boxCorners, dotGrid,
  fitProjection, translateAlong, figureSvg, plateHtml, pageHtml,
} = k;

const HERE = dirname(fileURLToPath(import.meta.url));
const TAU = Math.PI * 2;
const WIDTH = 720;
const HEIGHT = 470;
const AZIMUTH = 42;
const ELEVATION = 36;

/* ---------- 真实模型（build 与 live 共用同一份常量） ---------- */
const MODEL = {
  ah: 28800,
  beatHz: 8,
  oscHz: 4,
  escapeTeeth: 15,
  gearing: 32,
  amplitude: 1.9,
  powerStart: 0.86,
  drainSeconds: 600,
};

/* ---------- 布局 ---------- */
const PLATE = { x: -168, y: -138, w: 336, d: 276, r: 18 };
const PLATE_H = 16;
const FOOT_H = 6;
const MAIN_R = 102;
const MAIN_Z = 7;
const MAIN_TOP = 15;
const GEAR_H = 5;
const GEAR_TOP = MAIN_TOP + GEAR_H;
const BX = -28, BY = 48;                 // 摆轮
const FX = 16, FY = 48;                  // 擒纵叉轴（与摆轮同轴高）
const BARREL = [-54, -30];
const CROWN = [126, -30];
const SUBDIAL = [126, 76];
const REGDIAL = [-132, -88];
const RULER = { x: -118, y: 110, w: 180, d: 8, r: 1 };
const NAMEPLATE = { x: -152, y: 96, w: 44, d: 22, r: 2 };

const WHEELS = [
  { id: "barrel", cx: BARREL[0], cy: BARREL[1], r: 28, teeth: 28, spokes: 6, z: MAIN_TOP, h: GEAR_H, ratio: 1 / 11520, tone: "hi" },
  { id: "centre", cx: 0, cy: -30, r: 22, teeth: 22, spokes: 4, z: MAIN_TOP, h: GEAR_H, ratio: -1 / 1920 },
  { id: "third", cx: 44, cy: -20, r: 18, teeth: 18, spokes: 5, z: MAIN_TOP, h: GEAR_H, ratio: 1 / 240 },
  { id: "fourth", cx: 58, cy: 14, r: 15, teeth: 16, spokes: 4, z: MAIN_TOP, h: GEAR_H, ratio: -1 / 32 },
  { id: "escape", cx: 42, cy: 40, r: 12, teeth: 15, spokes: 5, z: MAIN_TOP, h: GEAR_H, ratio: 1, hook: true },
];

/* 上轴承：柱子立在主板边缘，短臂伸到轮轴上方，末端圆盖里嵌一颗宝石 */
const BEARINGS = [
  { id: "centre", at: [0, -30], post: [0, -60], cap: 7 },
  { id: "third", at: [44, -20], post: [70, -44], cap: 6.5 },
  { id: "fourth", at: [58, 14], post: [88, 0], cap: 6 },
  { id: "escape", at: [42, 40], post: [66, 64], cap: 5.5 },
  { id: "fork", at: [FX, FY], post: [4, 74], cap: 5 },
];

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [0, 0, 34],
    [MAIN_R, 0, MAIN_TOP], [-MAIN_R, 0, MAIN_TOP],
    [0, MAIN_R, MAIN_TOP], [0, -MAIN_R, MAIN_TOP],
    [CROWN[0] + 20, CROWN[1] + 20, 16],
    [SUBDIAL[0] + 28, SUBDIAL[1] + 28, 12],
  ],
  WIDTH,
  HEIGHT,
  { pad: 38, azimuth: AZIMUTH, elevation: ELEVATION },
);

/* ---------- 小工具（故意用 kit 的裸函数名，方便把函数原样注入 live） ---------- */
const at = (p) => iso(p, P);
const S = (paths, style) => solidSvg(paths, style);
const L = (d, style) => lineSvg(d, style);
const D = (pts, style) => dotsSvg(pts, style);
const disc = (cx, cy, r, z, h, tone = "mid", steps = 32, bevel = 0) =>
  S(cylinder(cx, cy, r, z, h, P, steps, bevel), { tone, crease: tone === "hi" ? "lo" : "faint" });
const box = (plan, z, h, tone = "mid", steps = 4, bevel = 0.5) =>
  S(slabOf(plan, z, h, P, steps, bevel), { tone, crease: tone === "hi" ? "lo" : "faint" });
const ringLine = (cx, cy, r, z, tone = "lo", steps = 48) => L(ring(cx, cy, r, z, P, steps), { tone });
const byDepth = (pts) => [...pts].sort((a, b) => depthOf([a[0], a[1], a[2] ?? 0], P) - depthOf([b[0], b[1], b[2] ?? 0], P));

/* 一片薄零件：同一 z 平面上的闭合多边形，能随屏幕仿射矩阵精确旋转 */
function shape2d(pts, z, tone = "hi", lit = false) {
  const d = onTop(pts, z, P, true);
  return `<g class="iso-solid"${lit ? ' data-lit=""' : ""}><path class="iso-top" d="${d}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${d}"/></g>`;
}

/* 星形齿轮轮廓：每齿四点（齿根—齿顶—齿顶—齿根） */
function gearPolygon(cx, cy, rootR, tipR, teeth, phase = 0, hook = false) {
  const pts = [];
  const step = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = phase + i * step;
    const w = step * (hook ? 0.18 : 0.27);
    pts.push([cx + rootR * Math.cos(a - step * 0.5), cy + rootR * Math.sin(a - step * 0.5)]);
    if (hook) {
      /* 擒纵轮的钩齿：一个前倾的尖，锁面朝回转方向 */
      pts.push([cx + tipR * Math.cos(a - w), cy + tipR * Math.sin(a - w)]);
      pts.push([cx + (tipR + 1.2) * Math.cos(a + w * 0.15), cy + (tipR + 1.2) * Math.sin(a + w * 0.15)]);
      pts.push([cx + (rootR + 0.8) * Math.cos(a + w), cy + (rootR + 0.8) * Math.sin(a + w)]);
    } else {
      pts.push([cx + tipR * Math.cos(a - w), cy + tipR * Math.sin(a - w)]);
      pts.push([cx + tipR * Math.cos(a + w), cy + tipR * Math.sin(a + w)]);
    }
    pts.push([cx + rootR * Math.cos(a + step * 0.5), cy + rootR * Math.sin(a + step * 0.5)]);
  }
  return pts;
}

function spokesPath(cx, cy, rin, rout, count, z, phase = 0) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * TAU;
    d += lineOnTop([cx + rin * Math.cos(a), cy + rin * Math.sin(a)],
                   [cx + rout * Math.cos(a), cy + rout * Math.sin(a)], z, P);
  }
  return d;
}

/* 带一条细径向缝的圆环：单个简单多边形，能挤出有孔的实体 */
function annulusPolygon(cx, cy, ro, ri, steps = 44) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * TAU;
    pts.push([cx + ro * Math.cos(a), cy + ro * Math.sin(a)]);
  }
  for (let i = steps; i >= 0; i--) {
    const a = (i / steps) * TAU;
    pts.push([cx + ri * Math.cos(a), cy + ri * Math.sin(a)]);
  }
  return pts;
}

/* 从 from 到 to 的一条有体积的细臂（轴承桥） */
function armBand(from, to, width, z, h, tone = "mid") {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * width / 2, ny = (dx / len) * width / 2;
  const quad = [
    [from[0] + nx, from[1] + ny], [to[0] + nx, to[1] + ny],
    [to[0] - nx, to[1] - ny], [from[0] - nx, from[1] - ny],
  ];
  return S(extrude(quad, z, h, P, { convex: true, bevel: 0.4 }), { tone, crease: "faint" });
}

/* 绕 z 轴旋转，在等距投影里精确等价于屏幕上的仿射变换。
   A = M·R(θ)·M⁻¹，旋转中心取 (cx,cy,z) 的屏幕像。 */
function spinMatrix(cx, cy, z, theta) {
  const a = P.azimuth * Math.PI / 180, e = P.elevation * Math.PI / 180;
  const M = [[Math.sin(a), -Math.cos(a)], [Math.cos(a) * Math.sin(e), Math.sin(a) * Math.sin(e)]];
  const c = Math.cos(theta), s = Math.sin(theta);
  const R = [[c, -s], [s, c]];
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const inv = [[M[1][1] / det, -M[0][1] / det], [-M[1][0] / det, M[0][0] / det]];
  const MR = [
    [M[0][0] * R[0][0] + M[0][1] * R[1][0], M[0][0] * R[0][1] + M[0][1] * R[1][1]],
    [M[1][0] * R[0][0] + M[1][1] * R[1][0], M[1][0] * R[0][1] + M[1][1] * R[1][1]],
  ];
  const A = [
    [MR[0][0] * inv[0][0] + MR[0][1] * inv[1][0], MR[0][0] * inv[0][1] + MR[0][1] * inv[1][1]],
    [MR[1][0] * inv[0][0] + MR[1][1] * inv[1][0], MR[1][0] * inv[0][1] + MR[1][1] * inv[1][1]],
  ];
  const o = iso([cx, cy, z], P);
  const tx = o[0] - (A[0][0] * o[0] + A[0][1] * o[1]);
  const ty = o[1] - (A[1][0] * o[0] + A[1][1] * o[1]);
  return "matrix(" + A[0][0].toFixed(6) + " " + A[1][0].toFixed(6) + " " +
         A[0][1].toFixed(6) + " " + A[1][1].toFixed(6) + " " +
         tx.toFixed(3) + " " + ty.toFixed(3) + ")";
}

/* ---------- 逐帧重建的三条路径（同样会注入 live） ---------- */
function hairspringD(theta) {
  const pts = [];
  const steps = 150, turns = 3.25;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = 0.9 + t * 22.6;
    const a = 0.6 + t * turns * Math.PI * 2 + theta * (1 - t) * 0.9;
    pts.push([BX + r * Math.cos(a), BY + r * Math.sin(a)]);
  }
  return onTop(pts, 25.2, P);
}

function mainspringD(power) {
  const pts = [];
  const steps = 165, turns = 2.1 + power * 2.8;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = 0.2 + t * 22.3;
    const a = 0.5 + t * turns * Math.PI * 2;
    pts.push([BARREL[0] + r * Math.cos(a), BARREL[1] + r * Math.sin(a)]);
  }
  return onTop(pts, 22.7, P);
}

function regulatorD(rate) {
  const a = -0.8 + ((rate + 60) / 120) * 1.6;
  return lineOnTop([BX, BY], [BX + Math.sin(a) * 12, BY - Math.cos(a) * 12], 31.4, P);
}

const HAIR_OUT = (() => {
  const a = 0.6 + 3.25 * TAU;
  return [BX + 23.5 * Math.cos(a), BY + 23.5 * Math.sin(a)];
})();

/* ---------- 第 1 层：台座 ---------- */
function baseLayer() {
  const out = [`<path class="iso-halo" d="${haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(corners(PLATE, 22))) {
    out.push(disc(x, y, 7, -PLATE_H - FOOT_H, 1.6, "lo", 24));
    out.push(disc(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, "mid", 24));
  }
  out.push(S(slabOf(PLATE, -PLATE_H, PLATE_H, P, 10, 1.6), { tone: "hi", crease: "faint" }));
  out.push(L(planOutline(insetPlan(PLATE, 6), 0, P, 10), { tone: "lo" }));
  const screws = corners(PLATE, 12);
  out.push(L(screws.map(([x, y]) => ring(x, y, 2.3, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5, tone: "mid" }));

  /* 铭牌：三条代表印刷文字的刻线允许 free，一颗 tiny engraved label */
  out.push(box(NAMEPLATE, 0, 0.9, "lo", 4, 0));
  out.push(L(planOutline(insetPlan(NAMEPLATE, 2), 0.9, P, 4), { tone: "faint" }));
  for (const [i, len] of [30, 24, 18].entries()) {
    out.push(L(lineOnTop([NAMEPLATE.x + 4, NAMEPLATE.y + 6 + i * 4.2],
                         [NAMEPLATE.x + 4 + len, NAMEPLATE.y + 6 + i * 4.2], 0.9, P),
               { tone: "lo", free: true }));
  }
  out.push(D([[NAMEPLATE.x + 3, NAMEPLATE.y + 2, 0.9], [NAMEPLATE.x + NAMEPLATE.w - 3, NAMEPLATE.y + 2, 0.9]].map(([x, y, z]) => at([x, y, z])), { size: 0.45 }));
  out.push(faceTextSvg(topMatrix([NAMEPLATE.x + 5, NAMEPLATE.y + 19], 0.9, P, "x"), "CAL. 01", { size: 2.5, tone: "mid" }));

  /* 动力储备尺 + 刻度 + 滑块 */
  out.push(box(RULER, 0, 0.8, "lo", 3, 0));
  const ticks = topTicks(RULER.x + 4, RULER.x + RULER.w - 4, 4, 5, RULER.y + 0.8, 0.8, [1.7, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([RULER.x + 2, RULER.y + 3.8, 0.8]), at([RULER.x + RULER.w - 2, RULER.y + 3.8, 0.8])], { size: 0.45 }));
  const rider = [
    box({ x: -5, y: RULER.y - 2, w: 10, d: 12, r: 1.6 }, 0.8, 3, "hi", 4, 0.5),
    L(lineOnTop([0, RULER.y - 1], [0, RULER.y + RULER.d - 1], 3.8, P), { tone: "hi", free: true }),
    D([at([0, RULER.y + 5.5, 3.8])], { size: 0.5, tone: "hi" }),
  ].join("");
  out.push(`<g data-part="rider" transform="${translateAlong(P, [RULER.x + 4 + MODEL.powerStart * (RULER.w - 8), 0, 0])}">${rider}</g>`);

  /* 四个机芯支座 */
  for (const [x, y] of [[-62, -62], [62, -62], [-62, 62], [62, 62]]) {
    out.push(disc(x, y, 8, 0, 1.6, "lo", 20));
    out.push(disc(x, y, 5.6, 1.6, MAIN_Z - 1.6, "mid", 20));
  }
  return out.join("");
}

/* ---------- 第 2 层：主板 ---------- */
function mainplateLayer() {
  const out = [`<path class="iso-halo" d="${haloOf(insetPlan({ x: -MAIN_R, y: -MAIN_R, w: MAIN_R * 2, d: MAIN_R * 2, r: MAIN_R }, 0), 0, MAIN_Z, P)}" style="filter:blur(7px)"/>`];
  out.push(disc(0, 0, MAIN_R, MAIN_Z, MAIN_TOP - MAIN_Z, "hi", 72, 1.2));
  out.push(L(sideArc(0, 0, MAIN_R, MAIN_Z + 3, P, 48), { tone: "faint" }));
  out.push(ringLine(0, 0, MAIN_R - 3, MAIN_TOP, "lo", 72));
  const rim = radialTicks(0, 0, MAIN_R - 3, 120, 10, MAIN_TOP, [1.3, 3.2], P);
  out.push(L(rim.minor, { tone: "lo" }), L(rim.major, { tone: "mid" }));
  out.push(ringLine(0, 0, 88, MAIN_TOP, "faint", 64));
  for (const [x, y] of [[-66, -66], [66, -66], [-66, 66], [66, 66]]) {
    out.push(disc(x, y, 5.6, MAIN_TOP, 3.4, "mid", 20, 0.5));
    out.push(ringLine(x, y, 3.2, MAIN_TOP + 3.4, "lo", 16));
    out.push(D([at([x, y, MAIN_TOP + 3.4])], { size: 0.55, tone: "hi" }));
  }
  /* 主板工艺：定位钻孔、一条铣槽、一片珍珠纹，让 4× 的空白处也是真零件 */
  for (const [x, y] of [[-78, 6], [14, 76], [8, -72], [82, -34]]) {
    out.push(ringLine(x, y, 2.6, MAIN_TOP, "lo", 16));
    out.push(D([at([x, y, MAIN_TOP])], { size: 0.5, tone: "mid" }));
  }
  out.push(L(planOutline({ x: -30, y: -84, w: 30, d: 5, r: 2.4 }, MAIN_TOP, P, 4), { tone: "faint" }));
  out.push(D(dotGrid(-84, 10, 6, 3, 4.4, MAIN_TOP, P), { size: 0.38, tone: "faint" }));
  return out.join("");
}

/* ---------- 第 3 层：发条鼓与四级轮系 ---------- */
function wheelStatic(w) {
  const out = [];
  out.push(disc(w.cx, w.cy, w.r - 0.35, w.z, w.h, w.tone || "mid", 48, 0.5));
  out.push(L(sideArc(w.cx, w.cy, w.r - 0.35, w.z + w.h * 0.55, P, 28), { tone: "faint" }));
  return out.join("");
}

function wheelSpin(w) {
  const z = w.z + w.h;
  const tip = w.r + (w.hook ? 2.6 : 2.2);
  const out = [];
  out.push(shape2d(gearPolygon(w.cx, w.cy, w.r, tip, w.teeth, 0, w.hook), z, w.hook ? "lit" : "hi", !!w.hook));
  out.push(ringLine(w.cx, w.cy, w.r * 0.42, z, "lo", 32));
  out.push(ringLine(w.cx, w.cy, w.r * 0.76, z, "faint", 40));
  out.push(L(spokesPath(w.cx, w.cy, w.r * 0.42, w.r * 0.76, w.spokes, z, 0.25), { tone: "mid" }));
  const a = 0.7;
  out.push(D([at([w.cx + w.r * 0.59 * Math.cos(a), w.cy + w.r * 0.59 * Math.sin(a), z])], { size: 0.55, tone: "hi" }));
  return out.join("");
}

function trainLayer() {
  const out = [];
  const ordered = [...WHEELS].sort((a, b) => depthOf([a.cx, a.cy, a.z], P) - depthOf([b.cx, b.cy, b.z], P));
  for (const w of ordered) {
    out.push(wheelStatic(w));
    out.push(`<g data-part="spin-${w.id}" transform="${spinMatrix(w.cx, w.cy, w.z + w.h, 0)}">${wheelSpin(w)}</g>`);
    /* 同轴小齿轮（旋转对称，静止即等同随转） */
    out.push(disc(w.cx, w.cy, 3.5, w.z + w.h, 2.8, "hi", 16, 0.4));
    out.push(ringLine(w.cx, w.cy, 2.1, w.z + w.h + 2.8, "lo", 16));
    out.push(D([at([w.cx, w.cy, w.z + w.h + 2.8])], { size: 0.5, tone: "hi" }));
  }
  /* 发条鼓盖：盖住齿片内圈，让发条螺旋坐在一块真实金属面上。
     螺旋单独成组，画在鼓盖之上，随鼓同角度旋转；外端落在鼓盖边缘的 ring 上。 */
  out.push(disc(BARREL[0], BARREL[1], 23.6, GEAR_TOP, 2.6, "hi", 48, 0.6));
  out.push(ringLine(BARREL[0], BARREL[1], 21.4, GEAR_TOP + 2.6, "faint", 44));
  out.push(ringLine(BARREL[0], BARREL[1], 22.5, GEAR_TOP + 2.6, "lo", 48));
  out.push(box({ x: BARREL[0] - 2.2, y: BARREL[1] - 2.2, w: 4.4, d: 4.4, r: 0.6 }, GEAR_TOP + 2.6, 1.2, "mid", 3, 0));
  out.push(D([at([BARREL[0], BARREL[1], 22.7])], { size: 0.6, tone: "hi" }));
  const ratchet = radialTicks(BARREL[0], BARREL[1], 21.4, 36, 6, GEAR_TOP + 2.6, [0.9, 1.8], P);
  out.push(L(ratchet.minor, { tone: "lo" }), L(ratchet.major, { tone: "mid" }));
  out.push(`<g data-part="spin-mainspring" transform="${spinMatrix(BARREL[0], BARREL[1], 22.7, 0)}">` +
    `<path data-part="mainspring" class="iso-line" data-tone="mid" d="${mainspringD(MODEL.powerStart)}"/></g>`);
  return out.join("");
}

/* ---------- 第 4 层：擒纵叉与摆轮 ---------- */
function forkParts() {
  /* 三根臂 + 两枚叉瓦 + 叉头两角，全部是同一 z 平面的薄片 */
  const z = 20.7;
  const band = (from, to, half) => {
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * half, ny = (dx / len) * half;
    return [
      [from[0] + nx, from[1] + ny], [to[0] + nx, to[1] + ny],
      [to[0] - nx, to[1] - ny], [from[0] - nx, from[1] - ny],
    ];
  };
  const out = [];
  out.push(disc(FX, FY, 3.2, MAIN_TOP, 5.7, "mid", 20, 0.4));
  /* 长尾伸进摆轮的空腔，两枚叉角夹住冲击盘上的圆盘钉 */
  out.push(shape2d(band([-30, 0], [0, 0], 2.8).map(([x, y]) => [FX + x, FY + y]), z, "lit", true));
  out.push(shape2d(band([0, 0], [13, -6], 2.5).map(([x, y]) => [FX + x, FY + y]), z, "lit", true));
  out.push(shape2d(band([0, 0], [13, 6], 2.5).map(([x, y]) => [FX + x, FY + y]), z, "lit", true));
  /* 叉瓦（锁定擒纵轮齿的两块宝石） */
  for (const [x, y] of [[14.5, -6.6], [14.5, 6.6]]) {
    out.push(shape2d([[FX + x - 2.2, FY + y - 1.8], [FX + x + 2.2, FY + y - 1.8],
                      [FX + x + 2.2, FY + y + 1.8], [FX + x - 2.2, FY + y + 1.8]], z, "lit", true));
  }
  /* 叉头两角，夹住摆轮的圆盘钉 */
  for (const [x, y] of [[-30.5, -3.6], [-30.5, 3.6]]) {
    out.push(shape2d([[FX + x - 1.4, FY + y - 1.5], [FX + x + 2.6, FY + y - 1.5],
                      [FX + x + 2.6, FY + y + 1.5], [FX + x - 1.4, FY + y + 1.5]], z, "lit", true));
  }
  out.push(D([at([FX, FY, z + 0.1])], { size: 0.9, tone: "hi" }));
  return out.join("");
}

/* 冲击盘先画：擒纵叉坐在它上面，叉头两角才不会被圆盘遮住；
   摆轮环后画，正好把穿过它的叉尾挡住（真实机芯里叉就在摆轮下层）。 */
function balanceHubLayer() {
  const out = [];
  out.push(disc(BX, BY, 14, 24, 1.6, "hi", 40, 0.4));
  out.push(ringLine(BX, BY, 12.4, 25.6, "lo", 40));
  out.push(disc(BX, BY, 4.2, MAIN_TOP, 11, "mid", 24, 0.4));
  out.push(D([at([BX, BY, 25.2])], { size: 0.75, tone: "hi" }));
  /* 圆盘钉：摆轮每摆过中心，它就拨动叉头一次 */
  out.push(D([at([BX + 13, BY, 26.3])], { size: 1, tone: "hi" }));
  return out.join("");
}

function balanceLayer() {
  const out = [];
  /* 摆轮本体：带一条细缝的镂空环，静止即等同随转（旋转对称） */
  out.push(S(extrude(annulusPolygon(BX, BY, 31, 25), MAIN_TOP, 9, P, { convex: false, bevel: 0 }), { tone: "hi", crease: "lo" }));
  out.push(ringLine(BX, BY, 29.2, 24, "lo", 56));
  out.push(ringLine(BX, BY, 26.4, 24, "faint", 56));
  const spin = [];
  spin.push(L(spokesPath(BX, BY, 4.5, 25.2, 3, 24, 0.3), { tone: "hi" }));
  const screws = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.12;
    screws.push(at([BX + 30 * Math.cos(a), BY + 30 * Math.sin(a), 24.2]));
  }
  spin.push(D(screws, { size: 0.62, tone: "hi" }));
  spin.push(ringLine(BX, BY, 4.5, 24, "mid", 24));
  out.push(`<g data-part="spin-balance" transform="${spinMatrix(BX, BY, 24, 0)}">${spin.join("")}</g>`);
  /* 游丝：内端固定在摆轴，外端固定在外桩 */
  out.push(`<path data-part="hairspring" class="iso-line" data-tone="hi" d="${hairspringD(0)}"/>`);
  out.push(disc(HAIR_OUT[0], HAIR_OUT[1], 1.8, 24, 2.2, "hi", 12));
  out.push(D([at([HAIR_OUT[0], HAIR_OUT[1], 26.2])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* ---------- 第 5 层：轴承桥、摆轮夹板、快慢针 ---------- */
function bridgesLayer() {
  const out = [];
  for (const b of BEARINGS) {
    out.push(disc(b.post[0], b.post[1], 5.2, MAIN_TOP, 1.6, "lo", 20));
    out.push(disc(b.post[0], b.post[1], 3.4, MAIN_TOP + 1.6, 7.4, "mid", 20));
    out.push(L(sideArc(b.post[0], b.post[1], 3.4, MAIN_TOP + 5, P, 14), { tone: "faint" }));
    out.push(armBand(b.post, b.at, 6, 24, 3, "mid"));
    out.push(disc(b.at[0], b.at[1], b.cap, 24, 3.2, "hi", 24, 0.5));
    out.push(ringLine(b.at[0], b.at[1], b.cap - 2.2, 27.2, "lo", 20));
    out.push(D([at([b.at[0], b.at[1], 27.2])], { size: 0.7, tone: "hi" }));
    out.push(D([at([b.post[0], b.post[1], MAIN_TOP + 9])], { size: 0.5 }));
  }
  /* 摆轮夹板：从边缘立柱伸到摆轴上方，末端圆盖带快慢针刻度 */
  const post = [-4, 80];
  out.push(disc(post[0], post[1], 5.6, MAIN_TOP, 1.8, "lo", 20));
  out.push(disc(post[0], post[1], 3.6, MAIN_TOP + 1.8, 10.2, "mid", 20));
  out.push(armBand(post, [BX, BY], 9, 28, 3.2, "mid"));
  out.push(disc(BX, BY, 11.5, 28, 3.2, "hi", 40, 0.6));
  out.push(ringLine(BX, BY, 9.4, 31.2, "lo", 40));
  const reg = radialTicks(BX, BY, 12.5, 12, 3, 31.4, [1.4, 2.8], P, -0.95, 1.9);
  out.push(ringLine(BX, BY, 12.5, 31.4, "lo", 44));
  out.push(L(reg.minor, { tone: "lo" }), L(reg.major, { tone: "mid" }));
  out.push(`<path data-part="regulator" class="iso-line" data-tone="hi" data-free="" d="${regulatorD(0)}" style="stroke-width:1.1"/>`);
  out.push(D([at([BX, BY, 31.4])], { size: 0.9, tone: "hi" }));
  out.push(D([at([post[0], post[1], MAIN_TOP + 12])], { size: 0.5 }));
  return out.join("");
}

/* ---------- 第 6 层：外围仪表（表冠、秒盘、调速盘） ---------- */
function instrumentsLayer() {
  const out = [];
  /* 表冠：支座 + 滚花鼓 + 顶面指针 + 棘爪 + 回位弹簧 */
  out.push(disc(CROWN[0], CROWN[1], 19, 0, 3, "lo", 36, 0.6));
  out.push(disc(CROWN[0], CROWN[1], 14, 3, 9, "hi", 44, 0.8));
  out.push(L(knurl(CROWN[0], CROWN[1], 14, 4, 12, 44, P, 0.5), { tone: "lo" }));
  out.push(L(sideArc(CROWN[0], CROWN[1], 14, 4, P, 32), { tone: "faint" }));
  out.push(ringLine(CROWN[0], CROWN[1], 11.4, 12, "lo", 44));
  out.push(ringLine(CROWN[0], CROWN[1], 14, 12, "lo", 44));
  const crownTeeth = radialTicks(CROWN[0], CROWN[1], 14, 30, 5, 12, [0.8, 1.7], P);
  out.push(L(crownTeeth.minor, { tone: "lo" }), L(crownTeeth.major, { tone: "mid" }));
  out.push(`<g data-part="spin-crown" transform="${spinMatrix(CROWN[0], CROWN[1], 12, 0)}">` +
    L(lineOnTop([CROWN[0] - 2, CROWN[1]], [CROWN[0] + 10, CROWN[1]], 12, P), { tone: "hi", free: true }) +
    D([at([CROWN[0], CROWN[1], 12])], { size: 0.6, tone: "hi" }) + `</g>`);
  /* 棘爪咬住表冠棘齿：坐在支座的一根销柱上，由底板上的弹簧片压住 */
  out.push(disc(116, -31.5, 2.4, 3, 10, "mid", 14));
  const pawl = [[108, -34], [122, -34], [122, -29], [108, -29]];
  out.push(shape2d(pawl, 13, "mid"));
  out.push(D([at([116, -31.5, 13.1])], { size: 0.5 }));
  out.push(disc(110, -50, 2.4, 0, 8, "mid", 12));
  const spring = coil(-50, -36, [110, 8], 2.4, 4, "y", P);
  out.push(L(spring.back, { tone: "lo", free: true }));
  out.push(L(spring.front, { tone: "mid", free: true }));
  out.push(D([at([110, -50, 8.1]), at([110, -36, 8.1])], { size: 0.45 }));

  /* 秒盘：60 格刻度 + 秒针（与四番轮同轴，1 转/分） */
  out.push(disc(SUBDIAL[0], SUBDIAL[1], 27, 0, 10, "mid", 56, 0.9));
  out.push(ringLine(SUBDIAL[0], SUBDIAL[1], 23.4, 10, "lo", 56));
  const ticks = radialTicks(SUBDIAL[0], SUBDIAL[1], 23.4, 60, 5, 10, [1.2, 3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(ringLine(SUBDIAL[0], SUBDIAL[1], 5, 10, "faint", 24));
  const hand = [[SUBDIAL[0] - 1, SUBDIAL[1] + 5], [SUBDIAL[0] - 1, SUBDIAL[1] - 21],
                [SUBDIAL[0] + 1, SUBDIAL[1] - 21], [SUBDIAL[0] + 1, SUBDIAL[1] + 5]];
  out.push(`<g data-part="spin-second" transform="${spinMatrix(SUBDIAL[0], SUBDIAL[1], 10.2, 0)}">${shape2d(hand, 10.2, "hi")}</g>`);
  out.push(D([at([SUBDIAL[0], SUBDIAL[1], 10.4])], { size: 1, tone: "hi" }));
  out.push(D([[0, 24], [21, -12], [-21, -12]].map(([dx, dy]) => at([SUBDIAL[0] + dx, SUBDIAL[1] + dy, 10])), { size: 0.5 }));
  /* 滴答脉冲灯：独立立在底板上的一根小柱，不与秒盘刻度抢位置 */
  out.push(disc(SUBDIAL[0] + 26, SUBDIAL[1] - 28, 3, 0, 10, "mid", 16));
  out.push(disc(SUBDIAL[0] + 26, SUBDIAL[1] - 28, 3.4, 10, 1.2, "hi", 16, 0.3));
  out.push(ringLine(SUBDIAL[0] + 26, SUBDIAL[1] - 28, 2.1, 11.2, "lo", 16));
  out.push(D([at([SUBDIAL[0] + 26, SUBDIAL[1] - 28, 11.2])], { size: 0.85, tone: "hi", pulse: true }));

  /* 调速盘：与摆轮夹板上的快慢针同步 */
  out.push(disc(REGDIAL[0], REGDIAL[1], 18, 0, 5, "mid", 40, 0.6));
  out.push(ringLine(REGDIAL[0], REGDIAL[1], 14.4, 5, "lo", 40));
  const reg = radialTicks(REGDIAL[0], REGDIAL[1], 14.4, 16, 4, 5, [1.3, 3], P, -0.95, 1.9);
  out.push(L(reg.minor, { tone: "lo" }), L(reg.major, { tone: "mid" }));
  const needle = [[REGDIAL[0] - 0.9, REGDIAL[1] + 3], [REGDIAL[0] - 0.9, REGDIAL[1] - 12],
                  [REGDIAL[0] + 0.9, REGDIAL[1] - 12], [REGDIAL[0] + 0.9, REGDIAL[1] + 3]];
  out.push(`<g data-part="spin-regdial" transform="${spinMatrix(REGDIAL[0], REGDIAL[1], 5.2, 0)}">${shape2d(needle, 5.2, "hi")}</g>`);
  out.push(D([at([REGDIAL[0], REGDIAL[1], 5.4])], { size: 0.8, tone: "hi" }));
  return out.join("");
}

/* ---------- 组装图形 ---------- */
const svg = figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "一台剖开的机械手表机芯，装在带脚的检验台上。发条盒经四级轮系驱动 15 齿擒纵轮，摆轮与游丝以 4 Hz 摆动，擒纵叉每次摆过中心只放过一个齿，把连续的力切成每秒 8 次滴答；快慢针改变日差，表冠上弦，秒盘显示累计时间。",
  body: [
    baseLayer(),
    mainplateLayer(),
    trainLayer(),
    balanceHubLayer(),
    `<g data-part="fork" transform="${spinMatrix(FX, FY, 20.7, 0)}">${forkParts()}</g>`,
    balanceLayer(),
    bridgesLayer(),
    instrumentsLayer(),
  ],
});

/* ---------- 实时脚本 ---------- */
const live = `
const P = ${JSON.stringify(P)};
const MODEL = ${JSON.stringify(MODEL)};
const WHEELS = ${JSON.stringify(WHEELS)};
const BX = ${BX}, BY = ${BY}, FX = ${FX}, FY = ${FY};
const BARREL = ${JSON.stringify(BARREL)}, CROWN = ${JSON.stringify(CROWN)};
const SUBDIAL = ${JSON.stringify(SUBDIAL)}, REGDIAL = ${JSON.stringify(REGDIAL)};
const RULER = ${JSON.stringify(RULER)};
const GEAR_TOP = ${GEAR_TOP};
const spinMatrix = ${spinMatrix.toString()};
const hairspringD = ${hairspringD.toString()};
const mainspringD = ${mainspringD.toString()};
const regulatorD = ${regulatorD.toString()};

const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const el = (name) => svg.querySelector('[data-part="' + name + '"]');
const spins = {};
for (const w of WHEELS) spins[w.id] = el("spin-" + w.id);
spins.balance = el("spin-balance");
spins.crown = el("spin-crown");
spins.second = el("spin-second");
spins.regdial = el("spin-regdial");
spins.mainspring = el("spin-mainspring");
const fork = el("fork"), hair = el("hairspring"), spring = el("mainspring");
const regulator = el("regulator"), rider = el("rider");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

let clock = 0, beats = 0, power = MODEL.powerStart, rate = 0, paused = false;
let winding = 0, target = null, touring = true, visible = false, idleTimer = 0;
let frame = 0, last = 0, tourClock = 0;

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return String(m).padStart(2, "0") + ":" + s.toFixed(1).padStart(4, "0");
}
function readoutText() {
  const drift = (beats / MODEL.beatHz - clock);
  return MODEL.ah.toLocaleString("en-US") + " A/h · " + (MODEL.beatHz * (1 + rate / 86400)).toFixed(2) +
    " 滴答/s · 滴答 " + String(Math.floor(beats)).padStart(4, "0") + " · 发条 " + Math.round(power * 100) + "%" +
    "\\n日差 " + (rate >= 0 ? "+" : "") + rate.toFixed(1) + " s/日 · 显示 " + fmtTime(beats / MODEL.beatHz) +
    " · 偏差 " + (drift >= 0 ? "+" : "") + drift.toFixed(2) + " s";
}

function draw() {
  const running = power > 0 && !paused;
  const beatHz = MODEL.beatHz * (1 + rate / 86400);
  const step = Math.floor(beats);
  const frac = beats - step;
  const escapeAngle = (step + smooth(frac / 0.22)) * (Math.PI * 2 / MODEL.escapeTeeth);
  const theta = still.matches || !running ? 0 : MODEL.amplitude * Math.sin(Math.PI * beats);
  const forkAngle = still.matches || !running ? 0 : 0.17 * Math.tanh(5 * Math.sin(Math.PI * beats));

  for (const w of WHEELS) {
    const angle = escapeAngle * w.ratio;
    spins[w.id].setAttribute("transform", spinMatrix(w.cx, w.cy, w.z + w.h, angle));
  }
  spins.mainspring.setAttribute("transform", spinMatrix(BARREL[0], BARREL[1], 22.7, escapeAngle * WHEELS[0].ratio));
  spins.balance.setAttribute("transform", spinMatrix(BX, BY, 24, theta));
  spins.crown.setAttribute("transform", spinMatrix(CROWN[0], CROWN[1], 12, winding));
  spins.second.setAttribute("transform", spinMatrix(SUBDIAL[0], SUBDIAL[1], 10.2, -escapeAngle / MODEL.gearing));
  spins.regdial.setAttribute("transform", spinMatrix(REGDIAL[0], REGDIAL[1], 5.2, (rate / 60) * 0.9));
  fork.setAttribute("transform", spinMatrix(FX, FY, 20.7, forkAngle));
  hair.setAttribute("d", hairspringD(theta));
  spring.setAttribute("d", mainspringD(power));
  regulator.setAttribute("d", regulatorD(rate));
  rider.setAttribute("transform", translateAlong(P, [RULER.x + 4 + power * (RULER.w - 8), 0, 0]));

  const text = readoutText();
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(rate)));
  stage.setAttribute("aria-valuetext", text);
}

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  if (touring && !calm) {
    tourClock += dt;
    rate = 24 * Math.sin((tourClock / 14) * Math.PI * 2);
  } else if (target !== null) {
    rate += (target - rate) * (1 - Math.exp(-dt / 0.16));
    if (Math.abs(target - rate) < 0.02) { rate = target; target = null; }
  }
  const running = power > 0 && !paused && !calm;
  if (running) {
    clock += dt;
    beats += dt * MODEL.beatHz * (1 + rate / 86400);
    power = Math.max(0, power - dt / MODEL.drainSeconds);
  }
  draw();
  const settled = calm || (!touring && target === null && !running);
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
function steer(next) {
  touring = false;
  target = clamp(next, -60, 60);
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => { touring = !still.matches; tourClock = 0; target = null; run(); }, 4200);
  run();
}
new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stage);
if (still.matches) touring = false;
stage.addEventListener("pointermove", (event) => {
  const b = svg.getBoundingClientRect();
  const share = clamp(((event.clientX - b.left) / b.width - 0.25) / 0.5, 0, 1);
  steer(-60 + share * 120);
});
stage.addEventListener("pointerleave", () => { if (target !== null) steer(target); });
stage.addEventListener("keydown", (event) => {
  let handled = true;
  if (event.key === "ArrowRight") steer(clamp((target ?? rate) + 5, -60, 60));
  else if (event.key === "ArrowLeft") steer(clamp((target ?? rate) - 5, -60, 60));
  else if (event.key === "ArrowUp" || event.key === "w") { power = clamp(power + 0.18, 0, 1); winding += 1.4; run(); }
  else if (event.key === "ArrowDown" || event.key === "s") { power = clamp(power - 0.18, 0, 1); run(); }
  else if (event.key === " ") { paused = !paused; run(); }
  else if (event.key === "Home") steer(-60);
  else if (event.key === "End") steer(60);
  else handled = false;
  if (handled) event.preventDefault();
});
draw();
`;

const cornerStyle = `<style>
.iso-plate-corner[data-corner="readout"]{white-space:pre-line;text-align:right;line-height:1.45;max-width:60%}
.iso-plate-corner[data-corner="hint"]{max-width:36%;white-space:normal}
.iso-solid[data-lit]>.iso-edge{stroke-width:1.15px}
.iso-stage:focus{outline:none}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-mid);outline-offset:8px}
body[data-theme="dark"] .iso-line[data-tone="lo"]{stroke:#5a5a5a}
body[data-theme="dark"] .iso-line[data-tone="mid"]{stroke:#8d8d8d}
@media (max-width:560px){
  .iso-plate{padding-bottom:104px}
  .iso-plate-corner[data-corner="hint"]{max-width:100%;bottom:54px;font-size:9.5px;white-space:nowrap}
  .iso-plate-corner[data-corner="readout"]{max-width:100%;font-size:9.5px;line-height:1.4}
}
</style>`;

const body = cornerStyle + plateHtml({
  fig: "Fig 1",
  title: "机械机芯 · 擒纵调速",
  hint: "悬停调快慢针 · ↑↓ 上弦 · 空格停走",
  readout: "28,800 A/h · 8.00 滴答/s · 滴答 0000 · 发条 86%\n日差 +0.0 s/日 · 显示 00:00.0 · 偏差 +0.00 s",
  keys: [
    { mark: "lit", label: "擒纵叉与 15 齿擒纵轮：每次滴答只放过一个齿" },
    { mark: "raised", label: "摆轮与游丝：4 Hz 摆动决定节拍" },
    { mark: "flat", label: "发条盒与四级轮系：储能与 32:1 传动" },
  ],
  caption:
    "一台剖开的杠杆式擒纵机芯，装在检验台上。发条盒经四级轮系驱动 15 齿擒纵轮（擒纵轮 32 转 = 秒轮 1 转）；摆轮与游丝以 4 Hz 摆动，擒纵叉每次摆过中心只放过一个齿，把连续力矩切成每秒 8 次滴答。快慢针改变游丝有效长度，摆频微调带来日差；表冠上弦补充发条，动力耗尽则机芯停摆。演示中仅发条消耗被压缩，其余均为真实时间与真实比例。",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="机械机芯擒纵调速演示：左右键或悬停调快慢针，上下键上弦，空格停走" aria-valuemin="-60" aria-valuemax="60" aria-valuenow="0" aria-valuetext="28,800 A/h 摆频">${svg}</div>`,
});

const kitSource = readFileSync(join(HERE, "kit", "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
const script = kitSource + "\n" + live;
for (const theme of ["light", "dark"]) {
  const html = pageHtml({ title: "机械机芯 · 擒纵调速", theme, body, script, width: 820 })
    .replace('<html lang="en">', '<html lang="zh-CN">');
  const name = theme === "light" ? "watch-light.html" : "watch.html";
  writeFileSync(join(HERE, name), html);
  console.log("wrote", name, (html.length / 1024).toFixed(1) + " KB");
}

/* ---------- 几何自检：纯 Node，无浏览器 ---------- */
function auditGeometry() {
  const problems = [];
  const tip = (w) => w.r + (w.hook ? 3.8 : 2.2);
  const pairs = [["barrel", "centre"], ["centre", "third"], ["third", "fourth"], ["fourth", "escape"]];
  for (const [a, b] of pairs) {
    const A = WHEELS.find((w) => w.id === a), B = WHEELS.find((w) => w.id === b);
    const d = Math.hypot(A.cx - B.cx, A.cy - B.cy);
    const gap = d - (tip(A) + tip(B));
    console.log("  mesh " + a + " × " + b + ": centre " + d.toFixed(1) + ", tip sum " + (tip(A) + tip(B)).toFixed(1) + ", gap " + gap.toFixed(1));
    if (Math.abs(gap) > 6) problems.push(a + "×" + b + " 齿顶间隙 " + gap.toFixed(1) + " 超出 ±6");
  }
  for (const b of BEARINGS) {
    const r = Math.hypot(b.post[0], b.post[1]);
    if (r > MAIN_R - 4) problems.push(b.id + " 柱脚超出主板 r=" + r.toFixed(1));
  }
  const balanceGap = Math.hypot(BX - FX, BY - FY);
  const escapeGap = Math.hypot(WHEELS[4].cx - FX, WHEELS[4].cy - FY);
  console.log("  balance↔fork " + balanceGap.toFixed(1) + " · escape↔fork " + escapeGap.toFixed(1));
  if (balanceGap < 31 || balanceGap > 51) problems.push("摆轮与擒纵叉轴距离不合理 " + balanceGap.toFixed(1));
  if (escapeGap < 20 || escapeGap > 34) problems.push("擒纵轮与擒纵叉轴距离不合理 " + escapeGap.toFixed(1));
  const parts = 4 + 4 + 4 + 1 + 1 + 1 + WHEELS.length * 3 + BEARINGS.length * 4 + 12 + 8 + 3;
  console.log("  parts " + parts + " · wheels " + WHEELS.length + " · bearings " + BEARINGS.length + " · lit accents 1");
  if (parts < 40) problems.push("零件数不足 40");
  console.log(problems.length ? "audit FAILED: " + problems.join("; ") : "audit passed");
  if (problems.length) process.exitCode = 1;
}
if (process.argv.includes("--audit")) auditGeometry();
