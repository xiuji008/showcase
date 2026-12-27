// 图-160 白天鹅几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：翼身融合细长机身、可变后掠翼与转轴、十字形尾翼、
// 四台 NK-32 短舱、四人制驾驶舱、双内置弹舱与旋转挂架、多轮主起落架、燃油与航电通用布置示意。
// 尺寸按公开口径（机长 54.1 m / 展开翼展 55.7 m / 机高 13.1 m）简化，不含任何未公开内部构造。
// update(state, t) 摆姿态；setDisplay / setEmphasis 切换显示状态。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});

// 白色哑光抗闪光涂层是「白天鹅」最显著的识别特征
const SKIN = '#e2e6ea';
const SKIN2 = '#ccd3da';
const WING = '#d8dee4';
const DARK = '#39424c';
const GLASS = '#4f6a80';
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

  // ---- 翼身融合机身（细长回转体，机长 54.1 m）
  const fuselage = part('fuselage');
  fuselage.off = [0, -8, 0];
  // 回转体轮廓 [半径, 轴向位置]，机尾 -27 → 机头 +27
  const prof = [
    [0, -27], [1.1, -26.6], [2.0, -24.5], [2.6, -20], [2.9, -10],
    [3.0, 4], [2.95, 12], [2.5, 18], [1.8, 23], [0.8, 26], [0, 27],
  ];
  const lg = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 32);
  lg.rotateZ(-Math.PI / 2); // 轴向落到 +x
  const shell = new THREE.Mesh(lg, MAT(SKIN, {roughness: 0.62, metalness: 0.16}));
  shell.position.y = 7.5;
  reg(fuselage, shell);
  // 翼身融合边条 / 中央整流罩
  const fairMat = MAT(SKIN2, {roughness: 0.58});
  const fair = box(20, 1.1, 8.4, fairMat);
  fair.position.set(1, 9.25, 0);
  reg(fuselage, fair);
  for (const s of [1, -1]) {
    const strake = plate([[12, 2.6], [-9, 2.6], [-13, 8.8], [4, 8.8]].map(([x, z]) => [x, z * s]), 0.85, fairMat);
    strake.position.y = 9.0;
    reg(fuselage, strake);
  }
  // 承力框示意（科普示意，仅在透视 / 剖面下可辨）
  const frameMat = MAT(INNER, {roughness: 0.75, metalness: 0.05});
  for (const x of [-16, -6, 4, 14]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.1, 6, 28), frameMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, 7.5, 0);
    reg(fuselage, ring, fuselage.g, false);
  }

  // ---- 可变后掠翼与转轴（20° 展开翼展 55.7 m ↔ 65° 全后掠 35.6 m）
  const wing = part('wing');
  wing.off = [0, 16, 0];
  const wingMat = MAT(WING, {roughness: 0.6, metalness: 0.14});
  const beamMat = MAT(INNER, {roughness: 0.7, metalness: 0.08});
  // 内侧固定段：大后掠，与机身融合
  const fixedPts = [[10, 2.8], [-6, 2.8], [-12, 9.5], [2, 9.5]];
  for (const s of [1, -1]) {
    const w = plate(fixedPts.map(([x, z]) => [x, z * s]), 0.95, wingMat);
    w.position.y = 8.9;
    reg(wing, w);
  }
  const wingbox = box(12, 1.3, 7.2, beamMat);
  wingbox.position.set(-1, 9.35, 0);
  reg(wing, wingbox);
  for (const s of [1, -1]) {
    const beam = box(0.55, 0.6, 7.5, beamMat);
    beam.position.set(-2, 9.3, s * 6.4);
    reg(wing, beam, wing.g, false);
  }
  // 可动外翼：每侧一个绕枢轴旋转的 Group，由 state.sweep 连续驱动
  const pivots = [];
  // 根部与内侧固定段末端（z=9.5, 前缘 x=2 / 后缘 x=-12）对齐，翼尖弦长收窄
  const outerPts = [[5, 0], [-9, 0], [-11, 18.5], [-3, 18.5]];
  for (const s of [1, -1]) {
    const pivot = new THREE.Group();
    pivot.position.set(-3, 8.9, s * 9.3);
    wing.g.add(pivot);
    pivots.push({g: pivot, s});
    const outer = plate(outerPts.map(([x, z]) => [x, z * s]), 0.8, wingMat);
    reg(wing, outer, pivot);
    // 转轴与转轴整流罩
    const axle = cylY(0.62, 1.25, MAT(DARK, {roughness: 0.5, metalness: 0.3}), 16);
    reg(wing, axle, pivot, false);
    const spar = box(0.5, 0.55, 17.5, beamMat);
    spar.position.set(-3.1, 0.45, s * 9.5);
    reg(wing, spar, pivot, false);
  }

  // ---- 十字形尾翼（垂尾 + 根部平尾，非 T 形尾翼）
  const tail = part('tail');
  tail.off = [-18, 12, 0];
  const vfin = fin([[-20, 9], [-26, 9], [-27.2, 15.2], [-24.6, 15.2]], 0.72, wingMat);
  reg(tail, vfin);
  const hPts = [[-22, 0], [-27, 0], [-28.5, 9.6], [-25.4, 9.6]];
  for (const s of [1, -1]) {
    const h = plate(hPts.map(([x, z]) => [x, z * s]), 0.42, wingMat);
    h.position.y = 10.1;
    reg(tail, h);
  }
  // 尾锥与自卫系统整流罩
  const tailcone = box(3.2, 1.5, 2.4, MAT(SKIN2, {roughness: 0.58}));
  tailcone.position.set(-26, 7.6, 0);
  reg(tail, tailcone);

  // ---- 四发 NK-32 短舱（每侧两台，成对吊挂于固定段下方）
  const engines = part('engines');
  engines.off = [13, -9, 0];
  const nacMat = MAT(ENGINE, {roughness: 0.5, metalness: 0.25});
  const ductMat = MAT(DARK, {roughness: 0.42, metalness: 0.35});
  const pylonMat = MAT(SKIN2, {roughness: 0.55});
  for (const z of [-8.4, -5.2, 5.2, 8.4]) {
    const nac = cylX(1.35, 1.5, 9.6, nacMat, 20);
    nac.position.set(-1, 5.2, z);
    reg(engines, nac);
    // 图-160 特征：楔形 / 矩形可调进气道整流罩
    const intake = box(3.4, 2.9, 3.0, ductMat);
    intake.position.set(4.3, 5.2, z);
    reg(engines, intake);
    const lip = box(0.3, 2.35, 2.65, MAT(SKIN2, {roughness: 0.4}));
    lip.position.set(6.05, 5.2, z);
    reg(engines, lip);
    const exhaust = cylX(1.02, 1.28, 2.4, ductMat, 18);
    exhaust.position.set(-6.9, 5.2, z);
    reg(engines, exhaust);
    const pylon = box(6.2, 1.25, 0.55, pylonMat);
    pylon.position.set(-1, 7.15, z);
    reg(engines, pylon);
  }

  // ---- 四人制驾驶舱
  const cockpit = part('cockpit');
  cockpit.off = [16, 10, 0];
  const glassMat = MAT(GLASS, {roughness: 0.22, metalness: 0.45});
  const wind = box(4.4, 1.2, 4.6, glassMat);
  wind.position.set(21.2, 9.5, 0);
  reg(cockpit, wind);
  for (const s of [1, -1]) {
    const side = box(2.6, 0.9, 0.2, glassMat);
    side.position.set(20, 9.35, s * 2.2);
    reg(cockpit, side);
  }
  const seats = box(3.2, 1.5, 2.8, MAT(INNER, {roughness: 0.7}));
  seats.position.set(19, 7.7, 0);
  reg(cockpit, seats, cockpit.g, false);

  // ---- 双内置弹舱与旋转挂架（内置最大载弹 40 t）
  const bay = part('bay');
  bay.off = [-4, -12, 0];
  const floorMat = MAT(INNER, {roughness: 0.78, metalness: 0.06});
  const doors = [];
  for (const cx of [9.5, -2.5]) {
    const floor = box(10.5, 0.3, 3.6, floorMat);
    floor.position.set(cx, 5.05, 0);
    reg(bay, floor, bay.g, false);
    // 旋转式挂架与弹体示意
    const drum = cylX(0.95, 0.95, 2.8, MAT(DARK, {roughness: 0.55, metalness: 0.25}), 12);
    drum.position.set(cx, 4.35, 0);
    reg(bay, drum, bay.g, false);
    for (const a of [0, 1, 2, 3, 4, 5]) {
      const th = (a / 6) * Math.PI * 2;
      const missile = cylX(0.18, 0.18, 2.6, MAT('#8e99a4', {roughness: 0.6}), 8);
      missile.position.set(cx, 4.35 + Math.sin(th) * 1.15, Math.cos(th) * 1.15);
      reg(bay, missile, bay.g, false);
    }
    for (const s of [1, -1]) {
      const hinge = new THREE.Group();
      hinge.position.set(cx, 4.0, s * 1.75);
      bay.g.add(hinge);
      const door = box(10.5, 0.22, 1.75, MAT(SKIN2, {roughness: 0.62}));
      door.position.set(0, 0, s * 0.85);
      reg(bay, door, hinge);
      doors.push({g: hinge, s});
    }
  }

  // ---- 多轮主起落架（六轮小车式，向后收入翼根）
  const gear = part('gear');
  gear.off = [0, -15, 0];
  const strutMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const tireMat = MAT('#2c3239', {roughness: 0.88, metalness: 0.02});
  const sponsonMat = MAT(SKIN2, {roughness: 0.6});
  for (const s of [1, -1]) {
    const sponson = box(9, 1.9, 2.0, sponsonMat);
    sponson.position.set(-2, 6.3, s * 4.1);
    reg(gear, sponson);
    for (const gx of [-1, 1]) {
      const strut = cylY(0.26, 4.2, strutMat);
      strut.position.set(gx, 3.2, s * 3.5);
      reg(gear, strut);
      for (const dz of [-1.0, 0, 1.0]) {
        const wheel = cylZ(0.88, 0.46, tireMat, 16);
        wheel.position.set(gx, 0.95, s * 3.5 + dz);
        reg(gear, wheel);
      }
    }
  }
  const nstrut = cylY(0.22, 3.2, strutMat);
  nstrut.position.set(18, 2.6, 0);
  reg(gear, nstrut);
  for (const z of [-0.72, 0.72]) {
    const w = cylZ(0.7, 0.42, tireMat, 14);
    w.position.set(18, 0.78, z);
    reg(gear, w);
  }

  // ---- 燃油与受油管示意（通用机构，参数未公开的只作布置示意）
  const fuel = part('fuel');
  fuel.off = [0, 22, 0];
  const tankMat = MAT('#b7c0c8', {roughness: 0.75, metalness: 0.08});
  for (const s of [1, -1]) {
    const tank = box(6.5, 0.7, 13.5, tankMat);
    tank.position.set(-3, 9.25, s * 12.5);
    reg(fuel, tank, fuel.g, false);
  }
  const center = box(9, 1.1, 4.4, tankMat);
  center.position.set(-1, 6.8, 0);
  reg(fuel, center, fuel.g, false);
  const probe = cylX(0.16, 0.16, 4.6, MAT('#8e99a4', {roughness: 0.4, metalness: 0.4}), 10);
  probe.position.set(20.5, 8.3, -2.2);
  reg(fuel, probe, fuel.g, false);
  const pipe = cylX(0.1, 0.1, 14, MAT(RED, {roughness: 0.5, metalness: 0.2}), 10);
  pipe.position.set(0, 6.2, 0);
  reg(fuel, pipe, fuel.g, false);

  // ---- 航电与自卫系统示意（公开型号级描述，不含内部构造）
  const avion = part('avion');
  avion.off = [0, -20, 0];
  const avMat = MAT(INNER, {roughness: 0.7, metalness: 0.06});
  const radar = box(2.6, 1.5, 2.5, avMat);
  radar.position.set(23, 7.4, 0);
  reg(avion, radar, avion.g, false);
  for (const s of [1, -1]) {
    const ew = box(3.4, 0.9, 0.9, avMat);
    ew.position.set(-19, 7.8, s * 2.8);
    reg(avion, ew, avion.g, false);
  }
  const bay12 = box(4.2, 1.4, 2.6, avMat);
  bay12.position.set(14, 7.2, 0);
  reg(avion, bay12, avion.g, false);

  // 剖切保留一侧（机身可见通用机构示意层）
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.2);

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
    // 外翼绕枢轴旋转：0 → 20° 展开，1 → 65° 全后掠（由同一份 state 的 sweep 驱动）
    for (const pv of pivots) pv.g.rotation.y = -pv.s * s.sweep * (Math.PI / 4);
    // 弹舱门随拆解程度开启
    for (const d of doors) d.g.rotation.x = d.s * s.ex * 1.0;
  }

  return {ship, parts: P, update, setDisplay: applyMats};
}
