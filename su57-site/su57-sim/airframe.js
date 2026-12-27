// 苏-57 几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：升力体翼身融合机身、梯形主翼与 LEVCON 可动边条、
// 外倾双垂尾与全动平尾、加莱特进气道与 S 形管道、双发与三维矢量喷口、单座座舱与 101KS、
// 内置主弹舱与侧弹舱、前三点起落架、N036 有源相控阵与光电窗口、隐身边缘与舱门锯齿。
// 展示单位按公开口径 20.1 / 14.1 / 4.6 m 的比例等比放大，不含任何未公开内部构造。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});
const SKIN = '#aebbc5';
const SKIN2 = '#96a3af';
const WING = '#bac5ce';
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
const plate = (pts, depth, mat) => {
  const g = new THREE.ExtrudeGeometry(outlineShape(pts.map(([x, z]) => [x, -z])), {depth, bevelEnabled: false});
  g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, mat);
};
const fin = (pts, thickness, mat) => {
  const g = new THREE.ExtrudeGeometry(outlineShape(pts), {depth: thickness, bevelEnabled: false});
  g.translate(0, 0, -thickness / 2);
  return new THREE.Mesh(g, mat);
};
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cylX = (rt, rb, len, mat, seg = 18) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, seg), mat);
  m.rotation.z = -Math.PI / 2;
  return m;
};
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
  const skinMat = MAT(SKIN, {roughness: 0.64, metalness: 0.14});
  const skin2Mat = MAT(SKIN2, {roughness: 0.6, metalness: 0.16});
  const wingMat = MAT(WING, {roughness: 0.6, metalness: 0.14});
  const frameMat = MAT(INNER, {roughness: 0.76, metalness: 0.05});
  const ductMat = MAT(DARK, {roughness: 0.44, metalness: 0.32});

  // ---- 升力体翼身融合机身（扁平多面体）
  const fuselage = part('fuselage');
  fuselage.off = [0, -9, 0];
  const hull = [[20, 0], [17, 1.6], [12, 3.0], [5, 4.0], [-4, 4.0], [-13, 3.4], [-19, 2.4], [-20, 1.6],
                [-20, -1.6], [-19, -2.4], [-13, -3.4], [-4, -4.0], [5, -4.0], [12, -3.0], [17, -1.6]];
  const low = plate(hull, 2.4, skinMat);
  low.position.y = 6.4;
  reg(fuselage, low);
  const ridge = [[16, 0], [11, 1.8], [4, 2.6], [-4, 2.7], [-13, 2.3], [-18, 1.7], [-19, 1.0],
                 [-19, -1.0], [-18, -1.7], [-13, -2.3], [-4, -2.7], [4, -2.6], [11, -1.8]];
  const upper = plate(ridge, 1.5, skin2Mat);
  upper.position.y = 8.8;
  reg(fuselage, upper);
  const noseLower = plate([[20, 0], [16, 1.5], [10, 2.6], [10, -2.6], [16, -1.5]], 0.9, skin2Mat);
  noseLower.position.y = 5.7;
  reg(fuselage, noseLower);
  // 机背脊线与双发整流罩
  const spine = box(13, 0.5, 1.6, skin2Mat);
  spine.position.set(-11, 10.4, 0);
  reg(fuselage, spine);
  for (const s of [1, -1]) {
    const fair = cylX(1.9, 2.2, 15, skinMat, 16);
    fair.position.set(-8.5, 7.6, s * 2.3);
    reg(fuselage, fair);
  }
  for (const x of [-14, -6, 2, 10]) {
    const rib = box(0.35, 2.2, 7.4, frameMat);
    rib.position.set(x, 7.8, 0);
    reg(fuselage, rib, fuselage.g, false);
  }

  // ---- 梯形主翼与 LEVCON 可动前缘边条（aux 驱动）
  const wing = part('wing');
  wing.off = [0, 13, 0];
  const flapMat = MAT(SKIN2, {roughness: 0.62});
  const levconPivots = [];
  for (const s of [1, -1]) {
    const w = plate([[8, 3.4], [-10, 3.4], [-8, 14.0], [-1.0, 14.0]].map(([x, z]) => [x, z * s]), 0.8, wingMat);
    w.position.y = 8.0;
    reg(wing, w);
    const fl = plate([[-10, 3.5], [-9.2, 3.5], [-7.4, 13.4], [-8, 14.0]].map(([x, z]) => [x, z * s]), 0.42, flapMat);
    fl.position.y = 7.75;
    reg(wing, fl);
    const le = plate([[8, 3.5], [7.3, 3.5], [-0.4, 13.8], [-1.0, 14.0]].map(([x, z]) => [x, z * s]), 0.4, flapMat);
    le.position.y = 8.15;
    reg(wing, le);
    // LEVCON：翼根前缘独立可动边条
    const pivot = new THREE.Group();
    pivot.position.set(9.2, 8.2, s * 3.0);
    wing.g.add(pivot);
    const lc = plate([[1.6, 0], [-3.2, 0], [-4.4, 3.2], [0.4, 3.2]].map(([x, z]) => [x, z * s]), 0.5, wingMat);
    reg(wing, lc, pivot);
    levconPivots.push({g: pivot, s});
  }
  const wingbox = box(12, 0.9, 7.4, frameMat);
  wingbox.position.set(-1, 8.3, 0);
  reg(wing, wingbox, wing.g, false);

  // ---- 外倾双垂尾与全动平尾
  const tail = part('tail');
  tail.off = [-14, 9, 0];
  const vpts = [[-11, 0], [-17, 0], [-19, 5.6], [-15.5, 5.6]];
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(0, 8.4, s * 2.9);
    g.rotation.x = s * 0.38;
    tail.g.add(g);
    reg(tail, fin(vpts, 0.55, wingMat), g);
    const h = plate([[-11, 3.0], [-17, 3.0], [-19, 8.2], [-14.8, 8.2]].map(([x, z]) => [x, z * s]), 0.42, wingMat);
    h.position.y = 7.7;
    reg(tail, h);
  }

  // ---- 机腹加莱特进气道与 S 形管道
  const intake = part('intake');
  intake.off = [9, -8, 0];
  const bumpMat = MAT(SKIN2, {roughness: 0.58});
  for (const s of [1, -1]) {
    const mouth = box(5.0, 2.6, 0.6, ductMat);
    mouth.position.set(9.0, 6.6, s * 4.0);
    mouth.rotation.y = -s * 0.13;
    reg(intake, mouth);
    const lip = box(5.3, 0.35, 0.9, MAT(SKIN, {roughness: 0.45}));
    lip.position.set(9.0, 8.0, s * 3.9);
    reg(intake, lip);
    // 加莱特斜板压缩面示意
    const ramp = plate([[12, 2.6], [6, 4.2], [6, 2.6]].map(([x, z]) => [x, z * s]), 0.3, bumpMat);
    ramp.position.y = 8.1;
    reg(intake, ramp, intake.g, false);
    const duct = cylX(1.4, 1.55, 12, MAT('#6b7681', {roughness: 0.6}), 14);
    duct.position.set(0.5, 6.9, s * 3.0);
    reg(intake, duct, intake.g, false);
  }

  // ---- 双发与三维矢量喷口
  const engine = part('engine');
  engine.off = [-17, -8, 0];
  const nacMat = MAT(ENGINE, {roughness: 0.5, metalness: 0.26});
  const nozzlePivots = [];
  for (const s of [1, -1]) {
    const core = cylX(1.65, 1.85, 13, nacMat, 18);
    core.position.set(-8.0, 7.8, s * 2.3);
    reg(engine, core);
    const inner = cylX(0.88, 0.88, 13.2, MAT(INNER, {roughness: 0.7}), 14);
    inner.position.set(-8.0, 7.8, s * 2.3);
    reg(engine, inner, engine.g, false);
    const pivot = new THREE.Group();
    pivot.position.set(-14.6, 7.8, s * 2.3);
    engine.g.add(pivot);
    const nozzle = cylX(1.25, 1.7, 3.4, ductMat, 18);
    nozzle.position.set(-1.7, 0, 0);
    reg(engine, nozzle, pivot);
    const flame = cylX(0.5, 0.85, 2.2, MAT(RED, {roughness: 0.55, transparent: true, opacity: 0.5}), 12);
    flame.position.set(-3.9, 0, 0);
    reg(engine, flame, pivot, false);
    nozzlePivots.push({g: pivot, s});
  }

  // ---- 单座座舱与 101KS 光电
  const cockpit = part('cockpit');
  cockpit.off = [13, 11, 0];
  const glassMat = MAT(GLASS, {roughness: 0.2, metalness: 0.45, transparent: true, opacity: 0.82});
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
  canopy.scale.set(3.2, 1.6, 1.8);
  canopy.position.set(11.8, 10.3, 0);
  reg(cockpit, canopy);
  const frame = box(0.28, 1.8, 3.4, MAT(DARK, {roughness: 0.45, metalness: 0.3}));
  frame.position.set(13.8, 10.5, 0);
  reg(cockpit, frame);
  const seat = box(1.6, 2.0, 1.6, MAT(INNER, {roughness: 0.72}));
  seat.position.set(11.0, 9.3, 0);
  reg(cockpit, seat, cockpit.g, false);
  const hud = box(0.22, 0.9, 1.6, MAT('#2d4859', {roughness: 0.3, metalness: 0.35}));
  hud.position.set(14.4, 9.8, 0);
  reg(cockpit, hud, cockpit.g, false);

  // ---- 内置主弹舱（串列两个）与翼根侧弹舱，舱门随拆解开启
  const bay = part('bay');
  bay.off = [-2, -13, 0];
  const floorMat = MAT(INNER, {roughness: 0.78, metalness: 0.06});
  const doors = [];
  for (const s of [1, -1]) {
    for (const cx of [3.5, -5.5]) {
      const floor = box(7.0, 0.22, 2.0, floorMat);
      floor.position.set(cx, 5.9, s * 1.55);
      reg(bay, floor, bay.g, false);
      const aam = cylX(0.22, 0.22, 6.0, MAT('#98a3ad', {roughness: 0.6}), 8);
      aam.position.set(cx, 5.5, s * 1.55);
      reg(bay, aam, bay.g, false);
      for (const d of [-1, 1]) {
        const hinge = new THREE.Group();
        hinge.position.set(cx, 5.8, s * 1.55 + d * 1.0);
        bay.g.add(hinge);
        const door = box(7.0, 0.18, 1.0, skin2Mat);
        door.position.set(0, 0, d * 0.5);
        reg(bay, door, hinge);
        doors.push({g: hinge, s: d});
      }
    }
    // 翼根侧弹舱（近距离弹）
    const side = box(3.0, 0.9, 1.0, floorMat);
    side.position.set(2.0, 7.0, s * 5.0);
    reg(bay, side, bay.g, false);
  }

  // ---- 前三点起落架
  const gear = part('gear');
  gear.off = [0, -17, 0];
  const strutMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const tireMat = MAT('#2c3239', {roughness: 0.88, metalness: 0.02});
  const nstrut = cylY(0.22, 3.8, strutMat);
  nstrut.position.set(12.0, 3.5, 0);
  reg(gear, nstrut);
  for (const z of [-0.65, 0.65]) {
    const w = cylZ(0.8, 0.45, tireMat, 16);
    w.position.set(12.0, 0.85, z);
    reg(gear, w);
  }
  for (const s of [1, -1]) {
    const strut = cylY(0.25, 3.5, strutMat);
    strut.position.set(-3.0, 3.3, s * 3.6);
    reg(gear, strut);
    const w = cylZ(0.92, 0.6, tireMat, 16);
    w.position.set(-3.0, 0.95, s * 3.6);
    reg(gear, w);
    const doorG = box(4.2, 0.18, 1.5, skin2Mat);
    doorG.position.set(-3.0, 6.0, s * 3.6);
    reg(gear, doorG, gear.g, false);
  }

  // ---- N036 有源相控阵与 101KS 光电窗口
  const sensor = part('sensor');
  sensor.off = [0, 16, 0];
  const avMat = MAT(INNER, {roughness: 0.7, metalness: 0.06});
  const radar = cylX(1.6, 1.8, 2.4, avMat, 12);
  radar.position.set(16.4, 7.9, 0);
  reg(sensor, radar, sensor.g, false);
  for (const s of [1, -1]) {
    const side = box(4.2, 0.9, 0.3, avMat);
    side.position.set(14.0, 8.0, s * 2.6);
    reg(sensor, side, sensor.g, false);
  }
  const winMat = MAT(GLASS, {roughness: 0.25, metalness: 0.4});
  for (const [x, y, z] of [[9, 10.4, 2.2], [9, 10.4, -2.2], [-6, 10.6, 2.0], [-6, 10.6, -2.0], [14, 8.6, 1.6]]) {
    const w = box(0.7, 0.5, 0.35, winMat);
    w.position.set(x, y, z);
    reg(sensor, w, sensor.g, false);
  }
  const irst = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), MAT('#31495c', {roughness: 0.28, metalness: 0.4}));
  irst.position.set(12.8, 11.0, 0);
  reg(sensor, irst);

  // ---- 隐身边缘与舱门锯齿（公开外形处理示意）
  const skin = part('skin');
  skin.off = [0, 16, 0];
  const sawMat = MAT(SKIN2, {roughness: 0.58});
  for (const s of [1, -1]) {
    for (let i = 0; i < 5; i++) {
      const tooth = box(0.9, 0.16, 0.28, sawMat);
      tooth.position.set(3.5 - i * 1.8, 5.75, s * 2.6);
      reg(skin, tooth, skin.g, false);
    }
    const edge = box(9.0, 0.16, 0.2, sawMat);
    edge.position.set(-1.0, 8.0, s * 4.0);
    reg(skin, edge, skin.g, false);
  }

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

  function update(s) {
    for (const k of Object.keys(P)) {
      const p = P[k];
      p.g.position.set(p.off[0] * s.ex, p.off[1] * s.ex, p.off[2] * s.ex);
    }
    // 弹舱门随拆解程度开启
    for (const d of doors) d.g.rotation.x = d.s * s.ex * 1.05;
    // LEVCON 可动前缘边条：aux 驱动下偏
    for (const l of levconPivots) l.g.rotation.x = l.s * s.aux * 0.42;
    // 三维矢量喷口：左右差动偏转示意
    for (const n of nozzlePivots) {
      n.g.rotation.y = n.s * s.aux * 0.22;
      n.g.rotation.z = -s.aux * 0.18;
    }
  }

  return {ship, parts: P, update, setDisplay: applyMats};
}
