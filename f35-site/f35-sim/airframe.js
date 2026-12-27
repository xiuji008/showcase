// F-35 闪电 II 几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：翼身融合多面体机身、梯形主翼、外倾双垂尾与全动平尾、
// DSI 无隔道进气道、F135 与锯齿尾喷、单座座舱、双内置弹舱与舱门、前三点起落架、
// EOTS/DAS/APG-81 传感器窗口，以及仅 F-35B 装备的升力风扇与三轴承旋转喷管。
// 展示单位按公开口径 15.7 / 10.7 / 4.4 m 的比例等比放大，不含任何未公开内部构造。
// update(state, t) 摆姿态；setDisplay 切换显示状态。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});

// F-35 灰色低可探测涂层
const SKIN = '#b8c1c9';
const SKIN2 = '#9faab4';
const WING = '#c4ccd3';
const DARK = '#39424c';
const GLASS = '#4a6478';
const INNER = '#c4cbd2';
const RED = '#c8102e';
const ENGINE = '#8d98a3';

const outlineShape = (pts) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
};

// 平面点 [x, z] → 挤出厚度沿 +y 的板件（机翼、平尾、机身叠层、舱门等）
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

  // ---- 翼身融合隐身机身（多面体叠层，非回转体）
  const fuselage = part('fuselage');
  fuselage.off = [0, -8, 0];
  const skinMat = MAT(SKIN, {roughness: 0.64, metalness: 0.14});
  const skin2Mat = MAT(SKIN2, {roughness: 0.6, metalness: 0.16});
  // 俯视轮廓：机头 +20 → 机尾 -20，半宽约 3.7；按一层层收分成隐身棱面
  const hull = [
    [20, 0], [17.5, 1.4], [13, 2.8], [8, 3.5], [0, 3.7],
    [-8, 3.5], [-14, 3.0], [-18.5, 2.4], [-20, 1.8],
    [-20, -1.8], [-18.5, -2.4], [-14, -3.0], [-8, -3.5], [0, -3.7],
    [8, -3.5], [13, -2.8], [17.5, -1.4],
  ];
  const lower = plate(hull, 2.5, skinMat);
  lower.position.y = 6.2;
  reg(fuselage, lower);
  const ridge = [
    [16, 0], [12, 1.6], [6, 2.4], [-2, 2.5], [-10, 2.3], [-17, 1.8], [-19, 1.1],
    [-19, -1.1], [-17, -1.8], [-10, -2.3], [-2, -2.5], [6, -2.4], [12, -1.6],
  ];
  const upper = plate(ridge, 1.5, skin2Mat);
  upper.position.y = 8.7;
  reg(fuselage, upper);
  // 机头下楔面（EOTS 安装面）
  const noseLower = plate([[20, 0], [16, 1.5], [10, 2.5], [10, -2.5], [16, -1.5]], 1.0, skin2Mat);
  noseLower.position.y = 5.5;
  reg(fuselage, noseLower);
  // 翼身融合边条：从机头侧向后平滑过渡到主翼根部
  for (const s of [1, -1]) {
    const strake = plate([[12, 2.4], [-9, 3.3], [-12, 8.6], [3, 8.6]].map(([x, z]) => [x, z * s]), 0.9, skinMat);
    strake.position.y = 7.6;
    reg(fuselage, strake);
  }
  // 尾锥与机背脊线
  const spine = box(14, 0.5, 1.5, skin2Mat);
  spine.position.set(-10, 10.3, 0);
  reg(fuselage, spine);
  // 内部结构示意层（仅在透视 / 剖面下可辨，通用布置）
  const frameMat = MAT(INNER, {roughness: 0.76, metalness: 0.05});
  for (const x of [-14, -6, 2, 10]) {
    const rib = box(0.35, 2.2, 6.4, frameMat);
    rib.position.set(x, 7.5, 0);
    reg(fuselage, rib, fuselage.g, false);
  }

  // ---- 梯形主翼与襟副翼（A/B 型翼展 10.7 m 比例）
  const wing = part('wing');
  wing.off = [0, 12, 0];
  const wingMat = MAT(WING, {roughness: 0.6, metalness: 0.14});
  const flapMat = MAT(SKIN2, {roughness: 0.62});
  for (const s of [1, -1]) {
    const w = plate([[6, 3.2], [-9, 3.2], [-7, 13.5], [-1.5, 13.5]].map(([x, z]) => [x, z * s]), 0.8, wingMat);
    w.position.y = 8.0;
    reg(wing, w);
    // 后缘襟副翼分段
    const fl = plate([[-9, 3.3], [-8.2, 3.3], [-6.6, 12.8], [-7, 13.4]].map(([x, z]) => [x, z * s]), 0.42, flapMat);
    fl.position.y = 7.75;
    reg(wing, fl);
    // 前缘机动襟翼
    const le = plate([[6, 3.3], [5.3, 3.3], [-1.0, 13.2], [-1.5, 13.4]].map(([x, z]) => [x, z * s]), 0.4, flapMat);
    le.position.y = 8.15;
    reg(wing, le);
    // C 型舰载型折叠翼分界与翼尖挂点
    const fold = box(0.22, 0.28, 4.0, MAT(DARK, {roughness: 0.5}));
    fold.position.set(-4.0, 8.5, s * 9.0);
    reg(wing, fold, wing.g, false);
    const rail = box(2.4, 0.35, 0.35, MAT(SKIN2, {roughness: 0.55}));
    rail.position.set(-3.8, 7.85, s * 13.4);
    reg(wing, rail);
  }
  const wingbox = box(11, 0.9, 7.0, frameMat);
  wingbox.position.set(-1, 8.3, 0);
  reg(wing, wingbox, wing.g, false);

  // ---- 外倾双垂尾与全动平尾
  const tail = part('tail');
  tail.off = [-14, 9, 0];
  const vpts = [[-14, 0], [-19, 0], [-20.5, 5.8], [-17.5, 5.8]];
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(0, 8.5, s * 2.7);
    g.rotation.x = s * 0.42; // 约 24° 外倾
    tail.g.add(g);
    reg(tail, fin(vpts, 0.55, wingMat), g);
  }
  const hPts = [[-12, 3.0], [-18, 3.0], [-19.5, 8.2], [-15.5, 8.2]];
  for (const s of [1, -1]) {
    const h = plate(hPts.map(([x, z]) => [x, z * s]), 0.42, wingMat);
    h.position.y = 7.7;
    reg(tail, h);
  }
  const cone = box(2.5, 1.6, 3.0, skin2Mat);
  cone.position.set(-19, 7.7, 0);
  reg(tail, cone);

  // ---- DSI 无附面层隔道超音速进气道
  const intake = part('intake');
  intake.off = [8, -7, 0];
  const ductMat = MAT(DARK, {roughness: 0.44, metalness: 0.32});
  const bumpMat = MAT(SKIN2, {roughness: 0.58});
  for (const s of [1, -1]) {
    // 三维压缩鼓包（DSI 特征）：贴机身一侧
    const bump = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), bumpMat);
    bump.scale.set(3.6, 1.9, 1.25);
    bump.position.set(7.5, 6.6, s * 2.5);
    reg(intake, bump);
    // 进气口（外侧深色开口）与唇口
    const mouth = box(4.6, 2.5, 0.55, ductMat);
    mouth.position.set(8.2, 6.6, s * 4.0);
    mouth.rotation.y = -s * 0.12;
    reg(intake, mouth);
    const lip = box(4.8, 0.35, 0.8, MAT(SKIN, {roughness: 0.45}));
    lip.position.set(8.2, 7.9, s * 3.9);
    reg(intake, lip);
    // S 形进气通道通用示意（透视下可见）
    const duct = cylX(1.25, 1.4, 11.5, MAT('#6b7681', {roughness: 0.6}), 14);
    duct.position.set(0.5, 6.8, s * 3.0);
    reg(intake, duct, intake.g, false);
  }

  // ---- F135 发动机与锯齿尾喷
  const engine = part('engine');
  engine.off = [-16, -7, 0];
  const nacMat = MAT(ENGINE, {roughness: 0.5, metalness: 0.26});
  const core = cylX(1.75, 1.95, 12.5, nacMat, 20);
  core.position.set(-8.5, 7.8, 0);
  reg(engine, core);
  const inner = cylX(0.95, 0.95, 12.8, MAT(INNER, {roughness: 0.7}), 14);
  inner.position.set(-8.5, 7.8, 0);
  reg(engine, inner, engine.g, false);
  const nozzle = cylX(1.35, 1.8, 3.4, ductMat, 18);
  nozzle.position.set(-17.2, 7.8, 0);
  reg(engine, nozzle);
  // 锯齿裙：12 片交错楔形板，示意低可探测尾喷口
  const sawMat = MAT('#5c6773', {roughness: 0.52, metalness: 0.3});
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tooth = box(1.0, 0.62, 0.32, sawMat);
    tooth.position.set(-19.0, 7.8 + Math.sin(a) * 1.6, Math.cos(a) * 1.6);
    tooth.rotation.x = -a;
    reg(engine, tooth, engine.g, false);
  }
  const flame = cylX(0.55, 0.9, 2.2, MAT(RED, {roughness: 0.55, transparent: true, opacity: 0.55}), 12);
  flame.position.set(-19.4, 7.8, 0);
  reg(engine, flame, engine.g, false);

  // ---- 单座座舱与 HMDS
  const cockpit = part('cockpit');
  cockpit.off = [12, 10, 0];
  const glassMat = MAT(GLASS, {roughness: 0.2, metalness: 0.45, transparent: true, opacity: 0.82});
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
  canopy.scale.set(3.3, 1.7, 1.9);
  canopy.position.set(11.5, 10.2, 0);
  reg(cockpit, canopy);
  const frame = box(0.28, 1.9, 3.6, MAT(DARK, {roughness: 0.45, metalness: 0.3}));
  frame.position.set(13.6, 10.4, 0);
  reg(cockpit, frame);
  const seat = box(1.6, 2.0, 1.6, MAT(INNER, {roughness: 0.72}));
  seat.position.set(10.8, 9.2, 0);
  reg(cockpit, seat, cockpit.g, false);
  // 全景触摸屏与头盔显示示意
  const screen = box(0.25, 1.1, 2.4, MAT('#2d4859', {roughness: 0.3, metalness: 0.35}));
  screen.position.set(13.0, 9.6, 0);
  reg(cockpit, screen, cockpit.g, false);
  const hmds = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 8), MAT(DARK, {roughness: 0.5}));
  hmds.position.set(11.3, 10.9, 0);
  reg(cockpit, hmds, cockpit.g, false);

  // ---- 双内置弹舱与舱门（隐身构型武器内置）
  const bay = part('bay');
  bay.off = [-2, -12, 0];
  const floorMat = MAT(INNER, {roughness: 0.78, metalness: 0.06});
  const doors = [];
  for (const s of [1, -1]) {
    const zc = s * 1.75;
    const floor = box(10.5, 0.25, 2.3, floorMat);
    floor.position.set(0, 5.9, zc);
    reg(bay, floor, bay.g, false);
    // 空空弹与空地弹通用示意
    const aam = cylX(0.24, 0.24, 7.6, MAT('#98a3ad', {roughness: 0.6}), 8);
    aam.position.set(0, 5.45, zc - 0.55);
    reg(bay, aam, bay.g, false);
    const bomb = cylX(0.52, 0.52, 3.6, MAT('#8e99a4', {roughness: 0.62}), 10);
    bomb.position.set(0, 5.4, zc + 0.6);
    reg(bay, bomb, bay.g, false);
    const pylon = box(7.5, 0.4, 0.28, MAT(DARK, {roughness: 0.5}));
    pylon.position.set(0, 5.75, zc);
    reg(bay, pylon, bay.g, false);
    for (const d of [-1, 1]) {
      const hinge = new THREE.Group();
      hinge.position.set(0, 5.75, zc + d * 1.15);
      bay.g.add(hinge);
      const door = box(10.5, 0.2, 1.15, skin2Mat);
      door.position.set(0, 0, d * 0.575);
      reg(bay, door, hinge);
      doors.push({g: hinge, s: d});
    }
  }

  // ---- 前三点起落架
  const gear = part('gear');
  gear.off = [0, -16, 0];
  const strutMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const tireMat = MAT('#2c3239', {roughness: 0.88, metalness: 0.02});
  const nstrut = cylY(0.22, 3.6, strutMat);
  nstrut.position.set(11.5, 3.4, 0);
  reg(gear, nstrut);
  for (const z of [-0.65, 0.65]) {
    const w = cylZ(0.8, 0.45, tireMat, 16);
    w.position.set(11.5, 0.85, z);
    reg(gear, w);
  }
  for (const s of [1, -1]) {
    const strut = cylY(0.25, 3.5, strutMat);
    strut.position.set(-2.5, 3.3, s * 3.3);
    reg(gear, strut);
    const w = cylZ(0.92, 0.6, tireMat, 16);
    w.position.set(-2.5, 0.95, s * 3.3);
    reg(gear, w);
    const doorG = box(4.2, 0.18, 1.5, skin2Mat);
    doorG.position.set(-2.5, 6.0, s * 3.3);
    reg(gear, doorG, gear.g, false);
  }

  // ---- EOTS / DAS / APG-81 传感器窗口示意
  const sensor = part('sensor');
  sensor.off = [0, 16, 0];
  const avMat = MAT(INNER, {roughness: 0.7, metalness: 0.06});
  const radar = cylX(1.5, 1.7, 2.4, avMat, 12);
  radar.position.set(16.0, 7.7, 0);
  reg(sensor, radar, sensor.g, false);
  const eots = new THREE.Mesh(new THREE.OctahedronGeometry(0.95), MAT('#31495c', {roughness: 0.28, metalness: 0.4}));
  eots.scale.set(1.1, 0.8, 1.0);
  eots.position.set(13.8, 5.6, 0);
  reg(sensor, eots);
  const winMat = MAT(GLASS, {roughness: 0.25, metalness: 0.4});
  for (const [x, y, z] of [[8, 9.6, 2.4], [8, 9.6, -2.4], [-6, 9.9, 2.1], [-6, 9.9, -2.1], [15, 8.4, 1.6], [15, 8.4, -1.6]]) {
    const w = box(0.7, 0.5, 0.35, winMat);
    w.position.set(x, y, z);
    reg(sensor, w, sensor.g, false);
  }
  const dlink = box(2.8, 0.4, 0.9, avMat);
  dlink.position.set(-8, 10.5, 0);
  reg(sensor, dlink, sensor.g, false);

  // ---- 仅 F-35B：升力风扇、三轴承旋转喷管与滚转喷口
  const stovl = part('stovl');
  stovl.off = [-4, 14, 0];
  const fanMat = MAT('#7d8995', {roughness: 0.5, metalness: 0.3});
  const fan = cylY(1.55, 2.4, fanMat, 18);
  fan.position.set(7.0, 8.7, 0);
  reg(stovl, fan, stovl.g, false);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const blade = box(1.35, 0.12, 0.34, MAT(INNER, {roughness: 0.6}));
    blade.position.set(7.0 + Math.cos(a) * 0.85, 9.95, Math.sin(a) * 0.85);
    blade.rotation.y = -a;
    reg(stovl, blade, stovl.g, false);
  }
  const fanDoors = [];
  for (const s of [1, -1]) {
    const hinge = new THREE.Group();
    hinge.position.set(7.0, 10.4, s * 0.9);
    stovl.g.add(hinge);
    const d = box(4.4, 0.18, 1.8, skin2Mat);
    d.position.set(0, 0, s * 0.9);
    reg(stovl, d, hinge);
    fanDoors.push({g: hinge, s});
  }
  // 三轴承旋转喷管：绕尾部枢轴随 stovl 向下偏转
  const nozzlePivot = new THREE.Group();
  nozzlePivot.position.set(-16.5, 7.8, 0);
  stovl.g.add(nozzlePivot);
  const swivel = cylX(1.15, 1.4, 3.6, ductMat, 16);
  swivel.position.set(-1.6, 0, 0);
  reg(stovl, swivel, nozzlePivot, false);
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 10), fanMat);
  reg(stovl, elbow, nozzlePivot, false);
  const rollJets = [];
  for (const s of [1, -1]) {
    const jet = cylY(0.42, 1.2, ductMat, 10);
    jet.position.set(-5.5, 6.4, s * 9.5);
    reg(stovl, jet, stovl.g, false);
    rollJets.push(jet);
  }

  // 剖切保留一侧（可见通用机构示意层）
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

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
    // 弹舱门随拆解程度开启
    for (const d of doors) d.g.rotation.x = d.s * s.ex * 1.05;
    // B 型专属机构：常态隐藏，选中该子系统 / 拆解 / 拖动 STOVL 滑块时显现
    const showStovl = s.stovl > 0.02 || s.ex > 0.2 || s.part === 'stovl';
    stovl.g.visible = showStovl;
    for (const d of fanDoors) d.g.rotation.x = -d.s * s.stovl * 1.15;
    nozzlePivot.rotation.z = -s.stovl * 1.35; // 三轴承喷管下偏约 77°
    for (const j of rollJets) j.scale.y = 0.15 + s.stovl * 0.85;
  }

  return {ship, parts: P, update, setDisplay: applyMats};
}
