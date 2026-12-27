// 苏-35 侧卫-E 几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：升力体翼身融合机身、梯形主翼与翼根边条、双垂尾与差动平尾、
// 翼下可调进气道、双 AL-41F1S 与三维矢量喷口、单座座舱与 K-36D-5、
// 前三点起落架、外挂点与武器、雪豹-E / OLS-35 光电与电子对抗装置。
// 展示单位按公开口径 21.9 / 15.3 / 5.9 m 的比例等比放大，不含任何未公开内部构造。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});
const SKIN = '#b9c3cc';
const SKIN2 = '#a2adb8';
const WING = '#c6ced5';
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

  // ---- 升力体翼身融合机身（双发短舱分置）
  const fuselage = part('fuselage');
  fuselage.off = [0, -10, 0];
  const hull = [22, 19, 14, 6, -6, -14, -21, -21, -14, -6, 6, 14, 19];
  const hullZ = [0, 1.9, 3.1, 4.0, 4.1, 3.6, 2.6, -2.6, -3.6, -4.1, -4.0, -3.1, -1.9];
  const low = plate(hull.map((x, i) => [x, hullZ[i]]), 2.8, skinMat);
  low.position.y = 6.6;
  reg(fuselage, low);
  const upper = plate([[18, 0], [13, 1.6], [5, 2.5], [-5, 2.6], [-14, 2.2], [-20, 1.5],
                      [-20, -1.5], [-14, -2.2], [-5, -2.6], [5, -2.5], [13, -1.6]], 2.0, skin2Mat);
  upper.position.y = 9.4;
  reg(fuselage, upper);
  // 机腹双发动机短舱（侧卫家族特征）
  for (const s of [1, -1]) {
    const nac = cylX(2.2, 2.5, 24, skinMat, 18);
    nac.position.set(-3, 7.2, s * 2.7);
    reg(fuselage, nac);
    const tunnel = box(24, 1.2, 1.0, skin2Mat);
    tunnel.position.set(-3, 8.6, s * 2.7);
    reg(fuselage, tunnel);
  }
  // 中央尾锥与机背脊线
  const spine = box(13, 0.6, 2.0, skin2Mat);
  spine.position.set(-13, 11.6, 0);
  reg(fuselage, spine);
  const cone = cylX(0.9, 1.8, 5.0, skin2Mat, 14);
  cone.position.set(-19.5, 8.0, 0);
  reg(fuselage, cone);
  for (const x of [-15, -6, 3, 12]) {
    const rib = box(0.35, 2.6, 7.6, frameMat);
    rib.position.set(x, 8.4, 0);
    reg(fuselage, rib, fuselage.g, false);
  }

  // ---- 梯形主翼与翼根大边条
  const wing = part('wing');
  wing.off = [0, 14, 0];
  const flapMat = MAT(SKIN2, {roughness: 0.62});
  for (const s of [1, -1]) {
    const w = plate([[7, 3.6], [-11, 3.6], [-9, 15.0], [-2, 15.0]].map(([x, z]) => [x, z * s]), 0.9, wingMat);
    w.position.y = 8.6;
    reg(wing, w);
    const strake = plate([[16, 2.6], [7, 3.6], [-2, 5.2], [4, 4.2]].map(([x, z]) => [x, z * s]), 0.7, skinMat);
    strake.position.y = 8.8;
    reg(wing, strake);
    const fl = plate([[-11, 3.7], [-10.2, 3.7], [-8.4, 14.3], [-9, 15.0]].map(([x, z]) => [x, z * s]), 0.45, flapMat);
    fl.position.y = 8.35;
    reg(wing, fl);
    const le = plate([[7, 3.7], [6.3, 3.7], [-1.4, 14.8], [-2, 15.0]].map(([x, z]) => [x, z * s]), 0.42, flapMat);
    le.position.y = 8.8;
    reg(wing, le);
  }
  const wingbox = box(13, 1.0, 8.0, frameMat);
  wingbox.position.set(-2, 8.9, 0);
  reg(wing, wingbox, wing.g, false);

  // ---- 双垂尾与全动平尾
  const tail = part('tail');
  tail.off = [-16, 10, 0];
  const vpts = [[-12, 0], [-19, 0], [-20, 7.0], [-15.5, 7.0]];
  for (const s of [1, -1]) {
    const v = fin(vpts, 0.6, wingMat);
    v.position.set(0, 9.4, s * 3.0);
    reg(tail, v);
    const h = plate([[-13, 3.0], [-19, 3.0], [-20.5, 9.2], [-16, 9.2]].map(([x, z]) => [x, z * s]), 0.45, wingMat);
    h.position.y = 8.3;
    reg(tail, h);
  }

  // ---- 翼下矩形可调进气道与 S 形管道
  const intake = part('intake');
  intake.off = [10, -8, 0];
  for (const s of [1, -1]) {
    const mouth = box(5.6, 3.0, 0.7, ductMat);
    mouth.position.set(10.5, 7.0, s * 4.2);
    mouth.rotation.y = -s * 0.10;
    reg(intake, mouth);
    const lip = box(6.0, 0.4, 1.1, MAT(SKIN, {roughness: 0.45}));
    lip.position.set(10.5, 8.6, s * 4.1);
    reg(intake, lip);
    // 防异物格栅示意
    for (let i = 0; i < 4; i++) {
      const bar = box(0.16, 2.6, 0.16, MAT(SKIN2, {roughness: 0.5}));
      bar.position.set(10.9, 7.0, s * (3.2 + i * 0.65));
      reg(intake, bar, intake.g, false);
    }
    const duct = cylX(1.6, 1.8, 13, MAT('#6b7681', {roughness: 0.6}), 14);
    duct.position.set(1.0, 7.4, s * 3.2);
    reg(intake, duct, intake.g, false);
  }

  // ---- 双 AL-31F 加力涡扇与尾喷
  const engine = part('engine');
  const nozzlePivots = [];
  engine.off = [-18, -8, 0];
  const nacMat = MAT(ENGINE, {roughness: 0.5, metalness: 0.26});
  for (const s of [1, -1]) {
    const core = cylX(1.7, 1.9, 14, nacMat, 18);
    core.position.set(-8.0, 7.6, s * 2.7);
    reg(engine, core);
    const inner = cylX(0.9, 0.9, 14.2, MAT(INNER, {roughness: 0.7}), 14);
    inner.position.set(-8.0, 7.6, s * 2.7);
    reg(engine, inner, engine.g, false);
    const pivot = new THREE.Group();
    pivot.position.set(-15.2, 7.6, s * 2.7);
    engine.g.add(pivot);
    const nozzle = cylX(1.3, 1.75, 3.6, ductMat, 18);
    nozzle.position.set(-1.8, 0, 0);
    reg(engine, nozzle, pivot);
    const flame = cylX(0.5, 0.85, 2.2, MAT(RED, {roughness: 0.55, transparent: true, opacity: 0.5}), 12);
    flame.position.set(-4.0, 0, 0);
    reg(engine, flame, pivot, false);
    nozzlePivots.push({g: pivot, s});
  }

  // ---- 单座座舱与 K-36D-5
  const cockpit = part('cockpit');
  cockpit.off = [14, 12, 0];
  const glassMat = MAT(GLASS, {roughness: 0.2, metalness: 0.45, transparent: true, opacity: 0.82});
  const c = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
  c.scale.set(3.4, 1.7, 1.8);
  c.position.set(12.0, 11.6, 0);
  reg(cockpit, c);
  const frame = box(0.3, 1.8, 3.4, MAT(DARK, {roughness: 0.45, metalness: 0.3}));
  frame.position.set(14.0, 11.8, 0);
  reg(cockpit, frame);
  const seat = box(1.7, 2.1, 1.6, MAT(INNER, {roughness: 0.72}));
  seat.position.set(11.2, 10.4, 0);
  reg(cockpit, seat, cockpit.g, false);
  const hud = box(0.22, 0.9, 1.6, MAT('#2d4859', {roughness: 0.3, metalness: 0.35}));
  hud.position.set(14.6, 11.2, 0);
  reg(cockpit, hud, cockpit.g, false);

  // ---- 电子对抗吊舱与红外干扰弹（公开外形示意）
  const defense = part('defense');
  defense.off = [-6, 14, 0];
  const avMat2 = MAT(INNER, {roughness: 0.7, metalness: 0.06});
  for (const sg of [1, -1]) {
    const pod = cylX(0.52, 0.62, 4.4, avMat2, 10);
    pod.position.set(-0.5, 9.0, sg * 15.2);
    reg(defense, pod);
  }
  for (const sg of [1, -1]) {
    for (let i = 0; i < 4; i++) {
      const disp = box(1.4, 0.35, 0.5, MAT(SKIN2, {roughness: 0.55}));
      disp.position.set(-12 + i * 1.6, 11.8, sg * 2.0);
      reg(defense, disp, defense.g, false);
    }
  }

  // ---- 前三点起落架
  const gear = part('gear');
  gear.off = [0, -18, 0];
  const strutMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const tireMat = MAT('#2c3239', {roughness: 0.88, metalness: 0.02});
  const nstrut = cylY(0.24, 4.0, strutMat);
  nstrut.position.set(14.0, 3.6, 0);
  reg(gear, nstrut);
  for (const z of [-0.6, 0.6]) {
    const w = cylZ(0.85, 0.42, tireMat, 16);
    w.position.set(14.0, 0.9, z);
    reg(gear, w);
  }
  for (const s of [1, -1]) {
    const strut = cylY(0.27, 3.8, strutMat);
    strut.position.set(-4.0, 3.5, s * 3.8);
    reg(gear, strut);
    const w = cylZ(1.0, 0.62, tireMat, 16);
    w.position.set(-4.0, 0.95, s * 3.8);
    reg(gear, w);
    const doorG = box(4.6, 0.2, 1.6, skin2Mat);
    doorG.position.set(-4.0, 6.4, s * 3.8);
    reg(gear, doorG, gear.g, false);
  }

  // ---- 多用途外挂点与武器（通用外形示意）
  const pylon = part('pylon');
  pylon.off = [0, -14, 0];
  const aamMat = MAT('#98a3ad', {roughness: 0.6});
  for (const s of [1, -1]) {
    for (const z of [5.2, 8.6, 12.0]) {
      const rack = box(2.6, 0.5, 0.4, MAT(SKIN2, {roughness: 0.55}));
      rack.position.set(0.5, 7.4, s * z);
      reg(pylon, rack);
      const m = cylX(0.26, 0.26, 6.4, aamMat, 8);
      m.position.set(0.5, 6.8, s * z);
      reg(pylon, m);
    }
    const tank = cylX(0.9, 0.9, 5.6, MAT('#8e99a4', {roughness: 0.62}), 12);
    tank.position.set(-2.0, 6.6, s * 3.4);
    reg(pylon, tank);
  }

  // ---- 雪豹-E 雷达、OLS-35 光电与天线窗口
  const sensor = part('sensor');
  sensor.off = [0, 16, 0];
  const avMat = MAT(INNER, {roughness: 0.7, metalness: 0.06});
  const radar = cylX(1.9, 2.1, 2.8, avMat, 12);
  radar.position.set(18.0, 8.4, 0);
  reg(sensor, radar, sensor.g, false);
  const ols = new THREE.Mesh(new THREE.SphereGeometry(0.78, 14, 10), MAT('#31495c', {roughness: 0.28, metalness: 0.4}));
  ols.position.set(15.4, 12.4, 0.9);
  reg(sensor, ols);
  for (const sg of [1, -1]) {
    const ant = box(2.4, 0.35, 0.5, avMat);
    ant.position.set(-10, 11.9, sg * 2.6);
    reg(sensor, ant, sensor.g, false);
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
    // 三维矢量喷口：左右可差动偏转（aux 驱动，仅示意公开机构）
    for (const n of nozzlePivots) {
      n.g.rotation.y = n.s * s.aux * 0.30;
      n.g.rotation.z = -s.aux * 0.26;
    }
  }

  return {ship, parts: P, update, setDisplay: applyMats};
}
