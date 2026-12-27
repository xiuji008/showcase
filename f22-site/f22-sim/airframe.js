// F-22 猛禽几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：翼身融合扁平机身、菱形主翼、外倾双垂尾与全动平尾、
// 双 F119 短舱与二元矢量喷口、加莱特进气道、单座座舱、内置主 / 侧弹舱、
// 前三点起落架、APG-77 阵面布置示意。
// 尺寸按公开口径（18.92 m / 13.56 m / 5.08 m）等比放大 2.5 倍作统一展示尺度，
// 不含任何未公开内部构造。update(state, t) 摆姿态；setDisplay 切换显示状态。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});

// F-22 的低可视度灰系涂层；红色只用于强调色
const SKIN = '#9ea7b0';
const SKIN2 = '#8b96a1';
const WING = '#a5aeb7';
const DARK = '#39424c';
const GLASS = '#7791a6';
const INNER = '#c4cbd2';
const RED = '#c8102e';
const ENGINE = '#aab4be';

const outlineShape = (pts) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
};

// 平面点 [x, z] → 挤出厚度沿 +y 的板件（机翼、平尾、弹舱门等）
const plate = (pts, depth, mat) => {
  const g = new THREE.ExtrudeGeometry(outlineShape(pts.map(([x, z]) => [x, -z])), {depth, bevelEnabled: false});
  g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, mat);
};

// 平面点 [x, y] → 挤出厚度沿 +z 的竖直翼面（垂尾）
const fin = (pts, thickness, mat) => {
  const g = new THREE.ExtrudeGeometry(outlineShape(pts), {depth: thickness, bevelEnabled: false});
  g.translate(0, 0, -thickness / 2);
  return new THREE.Mesh(g, mat);
};

const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
// 沿 x 轴的圆柱（CylinderGeometry 默认沿 +y，rotateZ(-90°) 后 +y→+x）
const cylX = (rt, rb, len, mat, seg = 18) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, seg), mat);
  m.rotation.z = -Math.PI / 2;
  return m;
};
// 沿 z 轴的圆柱（机轮、滚轮）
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

  // ---- 翼身融合扁平机身（展示尺度机长约 47）
  const fuselage = part('fuselage');
  fuselage.off = [0, -7, 0];
  // 回转体轮廓 [半径, 轴向位置]，机尾 -23 → 机头 +23；压扁 y 得到宽扁隐身机身截面
  const prof = [
    [0, -21.4], [2.2, -21.2], [2.5, -20], [2.8, -14], [3.0, 0],
    [2.95, 8], [2.5, 14], [1.7, 19.5], [0.5, 22.6], [0, 23],
  ];
  const lg = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 32);
  lg.rotateZ(-Math.PI / 2); // 轴向落到 +x
  const shell = new THREE.Mesh(lg, MAT(SKIN, {roughness: 0.62, metalness: 0.16}));
  shell.position.y = 7.5;
  shell.scale.y = 0.62;
  reg(fuselage, shell);
  // 机背脊线与中央翼盒整流
  const fairMat = MAT(SKIN2, {roughness: 0.58});
  const spine = box(20, 0.9, 5.6, fairMat);
  spine.position.set(0, 9.6, 0);
  reg(fuselage, spine);
  const belly = box(30, 0.55, 6.6, fairMat);
  belly.position.set(-3, 5.75, 0);
  reg(fuselage, belly);
  // 棱线边条：从机头侧延伸到主翼根部，F-22 俯视轮廓的关键识别特征
  for (const s of [1, -1]) {
    const strake = plate([[19, 2.2], [4, 2.9], [-2, 4.4], [8, 3.4]].map(([x, z]) => [x, z * s]), 0.5, fairMat);
    strake.position.y = 8.5;
    reg(fuselage, strake);
  }
  // 承力框示意（科普示意，仅在透视 / 剖面下可辨）
  const frameMat = MAT(INNER, {roughness: 0.75, metalness: 0.05});
  for (const x of [-14, -4, 6, 15]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.1, 6, 28), frameMat);
    ring.rotation.y = Math.PI / 2;
    ring.scale.y = 0.66;
    ring.position.set(x, 7.5, 0);
    reg(fuselage, ring, fuselage.g, false);
  }

  // ---- 菱形主翼与边条（前缘后掠约 42°、后缘前掠）
  const wing = part('wing');
  wing.off = [0, 15, 0];
  const wingMat = MAT(WING, {roughness: 0.6, metalness: 0.14});
  const beamMat = MAT(INNER, {roughness: 0.7, metalness: 0.08});
  const mainPts = [[6, 2.8], [-13, 2.8], [-14.5, 16.8], [-6, 16.8]];
  for (const s of [1, -1]) {
    const w = plate(mainPts.map(([x, z]) => [x, z * s]), 0.8, wingMat);
    w.position.y = 8.1;
    reg(wing, w);
    // 后缘襟副翼分割线
    const flap = box(0.28, 0.16, 11.4, MAT(DARK, {roughness: 0.55}));
    flap.position.set(-13.1, 8.52, s * 9.6);
    flap.rotation.y = -s * 0.09;
    reg(wing, flap, wing.g, false);
    // 翼梁示意
    const spar = box(0.5, 0.5, 13.5, beamMat);
    spar.position.set(-2, 8.5, s * 9.5);
    reg(wing, spar, wing.g, false);
  }
  const wingbox = box(14, 1.2, 7.0, beamMat);
  wingbox.position.set(-3, 8.5, 0);
  reg(wing, wingbox);

  // ---- 外倾双垂尾与全动平尾
  const tail = part('tail');
  tail.off = [-18, 11, 0];
  // 垂尾：局部 y 从 0 起，Group 绕 x 轴外倾约 27°
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(0, 9.3, s * 3.5);
    g.rotation.x = -s * 0.47;
    tail.g.add(g);
    const v = fin([[-14, 0], [-21.5, 0], [-22.6, 6.6], [-18.6, 6.6]], 0.55, wingMat);
    reg(tail, v, g);
    const rud = box(0.25, 5.4, 0.62, MAT(DARK, {roughness: 0.55}));
    rud.position.set(-21.6, 3.1, 0);
    reg(tail, rud, g, false);
  }
  // 全动平尾（与机翼后缘共形）
  const hPts = [[-12, 3.0], [-20.5, 3.0], [-22.8, 10.6], [-17.4, 10.6]];
  for (const s of [1, -1]) {
    const h = plate(hPts.map(([x, z]) => [x, z * s]), 0.42, wingMat);
    h.position.y = 7.9;
    reg(tail, h);
  }
  const tailcone = box(3.4, 1.6, 5.2, MAT(SKIN2, {roughness: 0.58}));
  tailcone.position.set(-21.5, 7.5, 0);
  reg(tail, tailcone);

  // ---- 双 F119 短舱与二元俯仰矢量喷口
  const engines = part('engines');
  engines.off = [-19, -8, 0];
  const nacMat = MAT(ENGINE, {roughness: 0.5, metalness: 0.25});
  const ductMat = MAT(DARK, {roughness: 0.42, metalness: 0.35});
  const flaps = [];
  for (const s of [1, -1]) {
    const z = s * 1.75;
    const nac = cylX(1.25, 1.3, 9.5, nacMat, 20);
    nac.position.set(-10.5, 7.4, z);
    reg(engines, nac);
    const front = cylX(1.3, 1.3, 1.1, ductMat, 18);
    front.position.set(-5.4, 7.4, z);
    reg(engines, front);
    // 二元矩形喷口：上下两片可绕 z 轴摆动，由 state.nozzle 驱动
    const throat = box(2.6, 2.0, 2.6, MAT('#5f6a75', {roughness: 0.5, metalness: 0.28}));
    throat.position.set(-18.6, 7.4, z);
    reg(engines, throat);
    for (const up of [1, -1]) {
      const pivot = new THREE.Group();
      pivot.position.set(-19.0, 7.4 + up * 1.0, z);
      engines.g.add(pivot);
      const f = box(3.1, 0.28, 2.6, MAT('#6d7782', {roughness: 0.45, metalness: 0.3}));
      f.position.x = -1.55;
      reg(engines, f, pivot);
      flaps.push({g: pivot, up});
    }
    for (const dx of [-0.7, 0, 0.7]) {
      const grate = box(0.16, 1.9, 2.4, MAT('#525c66', {roughness: 0.6}));
      grate.position.set(-20.2, 7.4, z + dx);
      reg(engines, grate, engines.g, false);
    }
  }

  // ---- 加莱特（Caret）斜切进气道与 S 形管道示意
  const intake = part('intake');
  intake.off = [14, -10, 0];
  const lipMat = MAT(SKIN2, {roughness: 0.45});
  for (const s of [1, -1]) {
    const z = s * 4.1;
    // 斜切四边形进气口（旋转的矩形形成加莱特斜切面）
    const lip = box(0.55, 3.3, 3.4, lipMat);
    lip.position.set(9.6, 7.0, z);
    lip.rotation.z = -0.28;
    reg(intake, lip);
    const mouth = box(0.35, 2.5, 2.9, ductMat);
    mouth.position.set(9.25, 7.0, z);
    mouth.rotation.z = -0.28;
    reg(intake, mouth);
    // S 形管道：三段折线向机身中心与发动机靠拢
    for (let i = 0; i < 3; i++) {
      const duct = box(3.4, 2.0, 2.5, MAT('#7b8590', {roughness: 0.65}));
      duct.position.set(7.4 - i * 3.1, 7.1 + i * 0.08, z - s * i * 0.55);
      duct.rotation.y = s * 0.16;
      reg(intake, duct, intake.g, false);
    }
    // 附面层隔道
    const split = box(3.0, 0.25, 0.35, MAT(SKIN2, {roughness: 0.6}));
    split.position.set(8.0, 8.5, z - s * 1.75);
    reg(intake, split, intake.g, false);
  }

  // ---- 单座气泡座舱与航电
  const cockpit = part('cockpit');
  cockpit.off = [16, 10, 0];
  const glassMat = MAT(GLASS, {roughness: 0.22, metalness: 0.45, transparent: true, opacity: 0.86});
  const canopy = box(5.4, 1.35, 3.2, glassMat);
  canopy.position.set(15.4, 10.2, 0);
  reg(cockpit, canopy);
  const wind = box(2.2, 1.05, 3.1, glassMat);
  wind.position.set(19.0, 9.9, 0);
  wind.rotation.z = -0.32;
  reg(cockpit, wind);
  const seat = box(1.6, 2.0, 1.6, MAT(INNER, {roughness: 0.7}));
  seat.position.set(14.6, 9.0, 0);
  reg(cockpit, seat, cockpit.g, false);
  const hud = box(0.25, 0.9, 1.5, MAT('#6f8ba0', {roughness: 0.3, metalness: 0.4}));
  hud.position.set(18.0, 10.3, 0);
  reg(cockpit, hud, cockpit.g, false);
  const spineBox = box(4.0, 0.8, 3.0, MAT(SKIN2, {roughness: 0.6}));
  spineBox.position.set(11.6, 9.9, 0);
  reg(cockpit, spineBox);

  // ---- 内置主弹舱与侧弹舱
  const bay = part('bay');
  bay.off = [0, -17, 0];
  const floorMat = MAT(INNER, {roughness: 0.78, metalness: 0.06});
  const missileMat = MAT('#8e99a4', {roughness: 0.6});
  const doors = [];
  // 机腹主弹舱：6 枚 AIM-120 示意
  const floor = box(11.0, 0.3, 4.2, floorMat);
  floor.position.set(3.5, 5.35, 0);
  reg(bay, floor, bay.g, false);
  for (let i = 0; i < 6; i++) {
    const m = cylX(0.22, 0.22, 6.6, missileMat, 8);
    m.position.set(3.5, 4.75 + (i % 2) * 0.55, -1.35 + Math.floor(i / 2) * 1.35);
    reg(bay, m, bay.g, false);
  }
  for (const s of [1, -1]) {
    const hinge = new THREE.Group();
    hinge.position.set(3.5, 5.1, s * 2.1);
    bay.g.add(hinge);
    const door = box(11.0, 0.22, 2.1, MAT(SKIN2, {roughness: 0.62}));
    door.position.set(0, 0, s * 1.05);
    reg(bay, door, hinge);
    doors.push({g: hinge, s});
    // 侧弹舱：各 1 枚 AIM-9 示意
    const sideBox = box(4.6, 1.1, 1.2, MAT(DARK, {roughness: 0.65}));
    sideBox.position.set(11.5, 6.0, s * 4.4);
    reg(bay, sideBox, bay.g, false);
    const sideM = cylX(0.18, 0.18, 3.8, missileMat, 8);
    sideM.position.set(11.5, 5.7, s * 4.4);
    reg(bay, sideM, bay.g, false);
  }

  // ---- 前三点起落架
  const gear = part('gear');
  gear.off = [0, -21, 0];
  const strutMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const tireMat = MAT('#2c3239', {roughness: 0.88, metalness: 0.02});
  for (const s of [1, -1]) {
    const strut = cylY(0.24, 4.6, strutMat);
    strut.position.set(-6, 3.1, s * 4.4);
    reg(gear, strut);
    const wheel = cylZ(0.95, 0.6, tireMat, 16);
    wheel.position.set(-6, 0.95, s * 4.4);
    reg(gear, wheel);
    const gdoor = box(4.4, 0.2, 1.5, MAT(SKIN2, {roughness: 0.6}));
    gdoor.position.set(-6, 5.7, s * 4.4);
    reg(gear, gdoor);
  }
  const nstrut = cylY(0.2, 4.4, strutMat);
  nstrut.position.set(12.5, 3.0, 0);
  reg(gear, nstrut);
  for (const z of [-0.6, 0.6]) {
    const w = cylZ(0.72, 0.42, tireMat, 14);
    w.position.set(12.5, 0.78, z);
    reg(gear, w);
  }
  const ndoor = box(4.2, 0.2, 2.2, MAT(SKIN2, {roughness: 0.6}));
  ndoor.position.set(12.5, 5.6, 0);
  reg(gear, ndoor);

  // ---- APG-77 阵面与分布式孔径的通用布置示意
  const radar = part('radar');
  radar.off = [22, 5, 0];
  const avMat = MAT(INNER, {roughness: 0.7, metalness: 0.06});
  const array = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), MAT('#76838f', {roughness: 0.5, metalness: 0.3}));
  array.rotation.y = Math.PI / 2;
  array.position.set(21.9, 7.5, 0);
  reg(radar, array, radar.g, false);
  const radome = cylX(1.35, 1.35, 0.5, MAT(SKIN2, {roughness: 0.5}), 20);
  radome.position.set(22.0, 7.5, 0);
  reg(radar, radome, radar.g, false);
  for (const s of [1, -1]) {
    const ew = box(3.2, 0.8, 0.8, avMat);
    ew.position.set(-16, 8.0, s * 3.4);
    reg(radar, ew, radar.g, false);
    const eo = box(0.8, 0.8, 0.8, MAT('#6f8ba0', {roughness: 0.4}));
    eo.position.set(6, 9.3, s * 3.0);
    reg(radar, eo, radar.g, false);
  }
  const avbay = box(4.0, 1.3, 2.6, avMat);
  avbay.position.set(9.0, 6.6, 0);
  reg(radar, avbay, radar.g, false);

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
    // 二元俯仰矢量喷口：上下片反向偏转（0 → 平直，1 → ±20°）
    for (const f of flaps) f.g.rotation.z = -f.up * s.nozzle * 0.35;
    // 主弹舱门随拆解程度开启
    for (const d of doors) d.g.rotation.x = d.s * Math.min(1, s.ex * 1.7) * 1.05;
  }

  return {ship, parts: P, update, setDisplay: applyMats};
}
