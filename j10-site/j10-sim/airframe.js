// 歼-10 猛龙几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：细长机身 + 背脊、近距耦合鸭翼、大后掠切角三角主翼、单垂尾与腹鳍、
// 腹部进气道（DSI 鼓包示意）、单台 AL-31FN 与收敛-扩张喷管、前三点起落架、翼下外挂。
// 尺寸按公开口径（16.9 m / 9.8 m / 高约 5.7 m）等比放大 2.5 倍作统一展示尺度，
// 不含任何未公开内部构造。update(state, t) 摆姿态；setDisplay 切换显示状态。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});

// 浅灰色系涂层；红色只用于强调色
const SKIN = '#a3abb3';
const SKIN2 = '#929ba4';
const WING = '#aab2ba';
const DARK = '#39424c';
const GLASS = '#6f8ea6';
const INNER = '#c4cbd2';
const ENGINE = '#aab4be';
const RADOME = '#7d8791';

const outlineShape = (pts) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
};

// 平面点 [x, z] → 挤出厚度沿 +y 的板件（机翼、鸭翼、舱门等）
const plate = (pts, depth, mat) => {
  const g = new THREE.ExtrudeGeometry(outlineShape(pts.map(([x, z]) => [x, -z])), {depth, bevelEnabled: false});
  g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, mat);
};

// 平面点 [x, y] → 挤出厚度沿 +z 的竖直翼面（垂尾、腹鳍）
const fin = (pts, thickness, mat) => {
  const g = new THREE.ExtrudeGeometry(outlineShape(pts), {depth: thickness, bevelEnabled: false});
  g.translate(0, 0, -thickness / 2);
  return new THREE.Mesh(g, mat);
};

const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
// 沿 x 轴的圆柱（CylinderGeometry 默认沿 +y，rotateZ(-90°) 后 +y→+x；rt 在 +x 端）
const cylX = (rt, rb, len, mat, seg = 18) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, seg), mat);
  m.rotation.z = -Math.PI / 2;
  return m;
};
// 沿 z 轴的圆柱（机轮）
const cylZ = (r, len, mat, seg = 14) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  return m;
};
const cylY = (r, len, mat, seg = 12) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);

export function createAirframe(scene) {
  const ship = new THREE.Group();
  scene.add(ship);
  const P = {};
  const CY = 7.6; // 机身中轴线高度

  const part = (key) => {
    const g = new THREE.Group();
    ship.add(g);
    P[key] = {g, off: [0, 0, 0], mats: []};
    return P[key];
  };
  const reg = (p, mesh, parent = p.g, shadow = true) => {
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    parent.add(mesh);
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => p.mats.push(m));
    return mesh;
  };

  // ---- 细长机身 + 机头雷达罩 + 背脊（展示尺度机长约 42）
  const fuselage = part('fuselage');
  fuselage.off = [0, -6, 0];
  const shellMat = MAT(SKIN, {roughness: 0.62, metalness: 0.16});
  // 回转体轮廓 [半径, 轴向位置]，机尾 -20 → 机头 +21
  const prof = [
    [1.45, -20], [1.75, -18.5], [2.05, -15], [2.3, -10], [2.5, -4],
    [2.55, 2], [2.5, 6], [2.4, 9.5], [2.2, 12.5], [1.9, 15.5],
  ];
  const lg = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 36);
  lg.rotateZ(-Math.PI / 2);
  const shell = new THREE.Mesh(lg, shellMat);
  shell.position.y = CY;
  shell.scale.z = 0.94;
  reg(fuselage, shell);
  // 雷达罩：浅灰偏深的锥体，与机身分色
  const noseProf = [[1.9, 15.4], [1.75, 17], [1.3, 18.6], [0.6, 20.3], [0, 21.2]];
  const ng = new THREE.LatheGeometry(noseProf.map(([r, h]) => new THREE.Vector2(r, h)), 36);
  ng.rotateZ(-Math.PI / 2);
  const radome = new THREE.Mesh(ng, MAT(RADOME, {roughness: 0.55}));
  radome.position.y = CY;
  radome.scale.z = 0.94;
  reg(fuselage, radome);
  // 座舱后背脊：从座舱后方延伸到垂尾根部的整流
  const spine = cylX(1.0, 1.45, 17.5, MAT(SKIN2, {roughness: 0.58}), 20);
  spine.scale.y = 0.62;
  spine.position.set(-0.5, 10.0, 0);
  reg(fuselage, spine);
  // 尾部整流锥（喷管外壳）
  const tailcone = cylX(1.55, 2.05, 3.6, MAT(SKIN2, {roughness: 0.58}), 20);
  tailcone.position.set(-18.2, CY, 0);
  tailcone.scale.z = 0.94;
  reg(fuselage, tailcone);
  // 空速管
  const probe = cylX(0.05, 0.08, 2.4, MAT(DARK, {roughness: 0.4, metalness: 0.5}), 6);
  probe.position.set(22.2, CY, 0);
  reg(fuselage, probe, fuselage.g, false);

  // ---- 机体结构（科普示意，仅在透视 / 剖面下可辨）
  const structure = part('structure');
  structure.off = [0, 13, 0];
  const frameMat = MAT(INNER, {roughness: 0.75, metalness: 0.05});
  for (const x of [-13, -7, -1, 5, 11, 14]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.12, 6, 32), frameMat);
    ring.rotation.y = Math.PI / 2;
    ring.scale.y = 0.98;
    ring.position.set(x, CY, 0);
    reg(structure, ring, structure.g, false);
  }
  for (const z of [-1.6, 1.6]) {
    const longeron = box(30, 0.22, 0.22, frameMat);
    longeron.position.set(0, CY + 1.6, z);
    reg(structure, longeron, structure.g, false);
  }
  const keel = box(30, 0.24, 0.4, frameMat);
  keel.position.set(0, CY - 2.1, 0);
  reg(structure, keel, structure.g, false);
  const wingbox = box(13, 1.2, 6.0, frameMat);
  wingbox.position.set(-2.5, CY - 0.2, 0);
  reg(structure, wingbox, structure.g, false);
  for (const s of [1, -1]) {
    const spar = box(0.45, 0.45, 9.5, frameMat);
    spar.position.set(-3.6, CY - 0.3, s * 6.9);
    spar.rotation.y = -s * 0.87;
    reg(structure, spar, structure.g, false);
  }

  // ---- 座舱罩、座舱与航电
  const canopy = part('canopy');
  canopy.off = [13, 10, 0];
  const glassMat = MAT(GLASS, {roughness: 0.2, metalness: 0.45, transparent: true, opacity: 0.86});
  const bubbleGeo = new THREE.SphereGeometry(1, 24, 16);
  const bubble = new THREE.Mesh(bubbleGeo, glassMat);
  bubble.scale.set(3.9, 1.5, 1.45);
  bubble.position.set(11.2, 9.9, 0);
  reg(canopy, bubble);
  const wind = box(2.0, 0.12, 2.4, glassMat);
  wind.position.set(14.6, 10.1, 0);
  wind.rotation.z = -0.55;
  reg(canopy, wind);
  // 座舱框与风挡前缘
  const sill = box(7.0, 0.3, 3.0, MAT(SKIN2, {roughness: 0.6}));
  sill.position.set(11.4, 9.6, 0);
  reg(canopy, sill);
  const seat = box(1.6, 2.0, 1.6, MAT(INNER, {roughness: 0.7}));
  seat.position.set(9.6, 9.0, 0);
  reg(canopy, seat, canopy.g, false);
  const hud = box(0.22, 0.9, 1.5, MAT('#6f8ba0', {roughness: 0.3, metalness: 0.4}));
  hud.position.set(13.8, 10.0, 0);
  reg(canopy, hud, canopy.g, false);
  const rcr = box(0.5, 0.5, 2.4, MAT(INNER, {roughness: 0.7}));
  rcr.position.set(16.6, CY, 0);
  reg(canopy, rcr, canopy.g, false);

  // ---- 近距耦合鸭翼（可随 state.canard 绕根部前缘偏转）
  const canard = part('canard');
  canard.off = [10, 6, 0];
  const canardMat = MAT(WING, {roughness: 0.6, metalness: 0.14});
  const canards = [];
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(9.0, 7.7, s * 2.1);
    canard.g.add(g);
    const c = plate([[0, 0], [-4.2, 0], [-6.6, 5.0], [-4.4, 5.0]].map(([x, z]) => [x, z * s]), 0.32, canardMat);
    c.position.y = -0.16;
    reg(canard, c, g);
    canards.push(g);
  }

  // ---- 大后掠切角三角主翼（前缘后掠约 50°，后缘略前掠）
  const wing = part('wing');
  wing.off = [0, 13, 0];
  const wingMat = MAT(WING, {roughness: 0.6, metalness: 0.14});
  const beamMat = MAT(INNER, {roughness: 0.7, metalness: 0.08});
  const mainPts = [[6.5, 2.3], [-11.0, 2.3], [-7.8, 12.2], [-5.2, 12.2]];
  for (const s of [1, -1]) {
    const w = plate(mainPts.map(([x, z]) => [x, z * s]), 0.72, wingMat);
    w.position.y = 7.0;
    reg(wing, w);
    // 前缘机动襟翼分割线
    const lef = box(0.26, 0.14, 11.6, MAT(DARK, {roughness: 0.55}));
    lef.position.set(0.1, 7.75, s * 7.3);
    lef.rotation.y = -s * 0.87;
    reg(wing, lef, wing.g, false);
    // 后缘襟副翼分割线
    const flap = box(0.3, 0.14, 10.0, MAT(DARK, {roughness: 0.55}));
    flap.position.set(-9.6, 7.75, s * 7.2);
    flap.rotation.y = s * 0.32;
    reg(wing, flap, wing.g, false);
    // 翼梁示意
    const spar = box(0.5, 0.5, 10.8, beamMat);
    spar.position.set(-4.0, 7.4, s * 7.2);
    spar.rotation.y = -s * 0.87;
    reg(wing, spar, wing.g, false);
    // 翼尖
    const tip = box(2.6, 0.78, 0.3, MAT(SKIN2, {roughness: 0.6}));
    tip.position.set(-6.5, 7.36, s * 12.2);
    reg(wing, tip, wing.g, false);
  }

  // ---- 单垂尾 + 一对腹鳍
  const tail = part('tail');
  tail.off = [-16, 12, 0];
  const v = fin([[-8.6, 0], [-17.6, 0], [-17.2, 4.7], [-14.2, 4.7]], 0.5, wingMat);
  v.position.set(0, 9.8, 0);
  reg(tail, v);
  const rud = box(0.24, 4.0, 0.56, MAT(DARK, {roughness: 0.55}));
  rud.position.set(-16.9, 11.9, 0);
  reg(tail, rud, tail.g, false);
  const cap = box(3.0, 0.2, 0.6, MAT(SKIN2, {roughness: 0.6}));
  cap.position.set(-15.7, 14.5, 0);
  reg(tail, cap, tail.g, false);
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(-15.8, 5.6, s * 1.5);
    g.rotation.x = -s * 0.42;
    tail.g.add(g);
    const vf = fin([[-1.8, 0], [1.8, 0], [1.3, -2.6], [-1.0, -2.6]], 0.28, wingMat);
    reg(tail, vf, g);
  }

  // ---- 腹部进气道（DSI 鼓包示意）与 S 形管道
  const intake = part('intake');
  intake.off = [12, -9, 0];
  const ductMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const lipMat = MAT(SKIN2, {roughness: 0.5});
  const duct = box(8.6, 2.4, 3.0, lipMat);
  duct.position.set(8.0, 4.9, 0);
  reg(intake, duct);
  const mouth = box(0.35, 1.9, 2.5, ductMat);
  mouth.position.set(12.3, 4.8, 0);
  reg(intake, mouth);
  const bump = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), lipMat);
  bump.scale.set(0.9, 1.05, 1.35);
  bump.position.set(12.4, 5.2, 0);
  reg(intake, bump);
  // 管道向后上方弯向发动机
  for (let i = 0; i < 3; i++) {
    const d = box(3.2, 2.0, 2.4, MAT('#7b8590', {roughness: 0.65}));
    d.position.set(4.6 - i * 3.0, 5.4 + i * 0.7, 0);
    d.rotation.z = 0.22;
    reg(intake, d, intake.g, false);
  }

  // ---- 单台 AL-31FN 与收敛-扩张喷管
  const engines = part('engines');
  engines.off = [-17, -7, 0];
  const engMat = MAT(ENGINE, {roughness: 0.5, metalness: 0.25});
  const hotMat = MAT('#5f6a75', {roughness: 0.5, metalness: 0.28});
  const core = cylX(1.5, 1.4, 13, engMat, 22);
  core.position.set(-11.5, CY, 0);
  reg(engines, core);
  const fan = cylX(1.5, 1.5, 1.2, hotMat, 22);
  fan.position.set(-4.6, CY, 0);
  reg(engines, fan);
  const conv = cylX(1.2, 1.6, 2.0, hotMat, 22);
  conv.position.set(-19.0, CY, 0);
  reg(engines, conv);
  const div = cylX(1.55, 1.2, 2.2, MAT('#6d7782', {roughness: 0.45, metalness: 0.3}), 22);
  div.position.set(-21.0, CY, 0);
  reg(engines, div);
  const throat = cylX(1.15, 1.15, 0.3, MAT('#2e353c', {roughness: 0.6}), 22);
  throat.position.set(-19.95, CY, 0);
  reg(engines, throat, engines.g, false);

  // ---- 前三点起落架
  const gear = part('gear');
  gear.off = [0, -19, 0];
  const strutMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const tireMat = MAT('#2c3239', {roughness: 0.88, metalness: 0.02});
  for (const s of [1, -1]) {
    const strut = cylY(0.24, 4.6, strutMat);
    strut.position.set(-6.5, 3.1, s * 3.2);
    reg(gear, strut);
    const wheel = cylZ(1.0, 0.62, tireMat, 16);
    wheel.position.set(-6.5, 1.0, s * 3.2);
    reg(gear, wheel);
    const gdoor = box(4.6, 0.2, 1.6, MAT(SKIN2, {roughness: 0.6}));
    gdoor.position.set(-6.5, 5.4, s * 3.2);
    reg(gear, gdoor);
  }
  const nstrut = cylY(0.2, 3.4, strutMat);
  nstrut.position.set(11.0, 2.2, 0);
  reg(gear, nstrut);
  for (const z of [-0.55, 0.55]) {
    const w = cylZ(0.72, 0.4, tireMat, 14);
    w.position.set(11.0, 0.72, z);
    reg(gear, w);
  }
  const mud = box(1.9, 0.12, 1.6, MAT(SKIN2, {roughness: 0.6}));
  mud.position.set(11.4, 1.7, 0);
  reg(gear, mud, gear.g, false);
  const ndoor = box(3.6, 0.2, 2.4, MAT(SKIN2, {roughness: 0.6}));
  ndoor.position.set(11.0, 3.8, 0);
  reg(gear, ndoor);

  // ---- 外挂武器：翼下导弹 + 机腹副油箱
  const stores = part('stores');
  stores.off = [0, -15, 0];
  const pylMat = MAT(SKIN2, {roughness: 0.6});
  const missileMat = MAT('#e4e7ea', {roughness: 0.5, metalness: 0.1});
  const tipMat = MAT('#c8102e', {roughness: 0.5});
  for (const s of [1, -1]) {
    for (const [z, len] of [[5.4, 7.4], [9.2, 5.6]]) {
      const py = box(3.0, 0.9, 0.4, pylMat);
      py.position.set(-4.5, 6.3, s * z);
      reg(stores, py);
      const m = cylX(0.22, 0.22, len, missileMat, 10);
      m.position.set(-4.0, 5.6, s * z);
      reg(stores, m);
      const tip = cylX(0.02, 0.22, 1.0, tipMat, 10);
      tip.position.set(-4.0 + len / 2 + 0.5, 5.6, s * z);
      reg(stores, tip, stores.g, false);
      for (const f of [0, 1, 2, 3]) {
        const fin = box(0.9, 0.02, 0.9, missileMat);
        fin.position.set(-4.0 - len / 2 + 0.9, 5.6, s * z);
        fin.rotation.x = f * Math.PI / 4;
        reg(stores, fin, stores.g, false);
      }
    }
  }
  const tank = cylX(1.0, 1.0, 9.0, MAT('#b9c1c8', {roughness: 0.55}), 18);
  tank.position.set(-1.0, 3.4, 0);
  reg(stores, tank);
  const tankN = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), MAT('#b9c1c8', {roughness: 0.55}));
  tankN.scale.set(1.6, 1, 1);
  tankN.position.set(3.5, 3.4, 0);
  reg(stores, tankN);

  // 剖切保留一侧（机身可见通用机构示意层）
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.8);

  const applyMats = (mode, partKey) => {
    const planes = mode === 'section' ? [clipPlane] : null;
    for (const k of Object.keys(P)) {
      const solo = !partKey || partKey === 'all' || partKey === k;
      let op = solo ? 1 : 0.13;
      if (mode === 'xray') op = solo ? 0.85 : 0.1;
      for (const m of P[k].mats) {
        m.transparent = op < 1;
        m.opacity = op;
        m.depthWrite = op >= 0.95;
        m.clippingPlanes = planes;
      }
    }
  };

  function update(s, t) {
    for (const k of Object.keys(P)) {
      const p = P[k];
      p.g.position.set(p.off[0] * s.ex, p.off[1] * s.ex, p.off[2] * s.ex);
    }
    // 鸭翼绕根部前缘偏转（0 → 平直，1 → 前缘上偏约 18°）
    for (const g of canards) g.rotation.z = s.canard * 0.32;
  }

  return {ship, parts: P, update, setDisplay: applyMats};
}
