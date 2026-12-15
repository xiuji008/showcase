// 055 型驱逐舰几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：隐身舰体、130 主炮、112 单元垂发、一体化桅杆、
// 1130 近防炮、隐身舰桥、双机库、全燃动力（示意）、直-20F 外形示意。
// 尺寸为公开口径（全长近 180 m、宽超 20 m）的简化，不含任何未公开内部结构。
// update(state, t) 摆姿态；setMode / setEmphasis 切换显示状态。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});

const GREY_HULL = '#9fa7b0';
const GREY_DECK = '#868f99';
const GREY_SUPER = '#adb4bc';
const DARK = '#343b43';
const RED = '#c8102e';
const VLS_LIST = ['#6d7681', '#7c848d', '#5f6871', '#717a83'];

const outlineShape = (pts) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
};

const slab = (pts, depth, mat) => {
  const g = new THREE.ExtrudeGeometry(outlineShape(pts), {depth, bevelEnabled: false});
  g.rotateX(-Math.PI / 2); // 挤出方向变为 +y；平面 y 轴映到 -z
  return new THREE.Mesh(g, mat);
};

const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (rt, rb, h, mat, seg = 12) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

// 直-20F 反潜直升机外形示意（旋翼 + 机身 + 尾梁）
function makeHeli() {
  const g = new THREE.Group();
  const body = MAT('#aeb6be', {roughness: 0.5});
  const dark = MAT(DARK, {roughness: 0.4});
  const fus = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 10), body);
  fus.scale.set(2.4, 1.0, 1.0);
  g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), dark);
  nose.scale.set(1.5, 0.8, 0.9);
  nose.position.set(3.2, -0.1, 0);
  g.add(nose);
  const tail = box(6.5, 0.35, 0.35, body);
  tail.position.set(-5.2, 0.35, 0);
  g.add(tail);
  const fin = box(1.1, 1.6, 0.2, body);
  fin.position.set(-8.2, 1.0, 0);
  g.add(fin);
  const rotor = box(0.35, 0.16, 15.5, dark);
  rotor.position.set(0.4, 1.5, 0);
  g.add(rotor);
  const hub = cyl(0.35, 0.35, 0.5, dark, 8);
  hub.position.set(0.4, 1.5, 0);
  g.add(hub);
  for (const s of [1, -1]) {
    const skid = box(4.2, 0.18, 0.18, dark);
    skid.position.set(0, -1.2, s * 1.1);
    g.add(skid);
  }
  return g;
}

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
  const reg = (p, mesh, shadow = true) => {
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    p.g.add(mesh);
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => p.mats.push(m));
    return mesh;
  };

  // ---- 隐身舰体（吃水线以上壳体，全长约 180 m，宽约 21 m）
  const hull = part('hull');
  hull.off = [0, -14, 0];
  // 舰艏尖削外飘，主段等宽，舰艉飞行甲板收束；平面点为 [x, z]
  const hullPts = [
    [90, 0], [82, 4], [70, 8], [52, 10.5], [20, 10.5], [-30, 10.5],
    [-70, 10], [-88, 8.5], [-90, -8.5], [-70, -10], [-30, -10.5],
    [20, -10.5], [52, -10.5], [70, -8], [82, -4],
  ];
  const hullMesh = slab(hullPts, 13, MAT(GREY_HULL, {roughness: 0.68}));
  reg(hull, hullMesh);
  // 主甲板薄板
  const deckMat = MAT(GREY_DECK, {roughness: 0.7});
  const deckMesh = slab(hullPts, 0.8, deckMat);
  deckMesh.position.y = 13;
  reg(hull, deckMesh);
  // 直升机甲板标线（艉部 H 区）
  const lineMat = MAT('#e8ebee', {roughness: 0.75});
  hull.mats.push(lineMat);
  for (let z = -6; z <= 6; z += 3) {
    const d = box(10, 0.06, 0.5, lineMat);
    d.position.set(-74, 13.85, z);
    hull.g.add(d);
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(6, 6.6, 28), lineMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(-74, 13.86, 0);
  hull.g.add(ring);

  // ---- 舰艏主炮（单管 130 mm）
  const bow = part('bow');
  bow.off = [64, 6, 0];
  const turret = cyl(3.2, 3.8, 2.6, MAT(GREY_SUPER, {roughness: 0.5}), 14);
  turret.position.set(70, 14.6, 0);
  reg(bow, turret);
  const barrel = cyl(0.55, 0.65, 12, MAT(DARK, {roughness: 0.4, metalness: 0.3}), 12);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(77, 15.2, 0);
  reg(bow, barrel);
  const shield = box(4.4, 1.6, 5.4, MAT(GREY_SUPER, {roughness: 0.55}));
  shield.position.set(70.5, 16.6, 0);
  reg(bow, shield);

  // ---- 通用垂直发射系统（112 单元：前 64 = 8×8，后 48 = 8×6）
  const vls = part('vls');
  vls.off = [0, 10, 0];
  const cellMat = (x, z) => MAT(VLS_LIST[(Math.abs(Math.round(x) + Math.round(z)) % VLS_LIST.length)],
                                 {roughness: 0.55, metalness: 0.2});
  const cell = (x, z) => {
    const m = cellMat(x, z);
    const c = box(2.1, 0.35, 2.1, m);
    c.position.set(x, 13.5, z);
    vls.g.add(c);
    vls.mats.push(m);
  };
  // 前组 8×8（主炮之后、舰桥之前）
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) cell(38 + i * 2.6, -9.1 + j * 2.6);
  // 后组 8×6（舰桥 / 桅杆之后、机库之前）
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) cell(-8 - i * 2.6, -6.5 + j * 2.6);
  // 少量红色发射盖点亮作为识别特征
  const redCell = MAT(RED, {roughness: 0.45, metalness: 0.25});
  vls.mats.push(redCell);
  for (const [x, z] of [[38, -9.1], [48.4, 3.9], [-8, -6.5]]) {
    const c = box(2.15, 0.4, 2.15, redCell);
    c.position.set(x, 13.55, z);
    vls.g.add(c);
  }

  // ---- 一体化桅杆（双波段相控阵，封闭多面体）
  const mast = part('mast');
  mast.off = [22, 26, 0];
  const postMat = MAT(GREY_SUPER, {roughness: 0.5, metalness: 0.1});
  mast.mats.push(postMat);
  const tower = box(9, 14, 8, postMat);
  tower.position.set(22, 22, 0);
  tower.rotation.y = Math.PI / 4;
  mast.g.add(tower);
  const tower2 = box(7, 6, 6.4, postMat);
  tower2.position.set(22, 32, 0);
  tower2.rotation.y = Math.PI / 4;
  mast.g.add(tower2);
  const panelMat = MAT('#5c6772', {roughness: 0.42, metalness: 0.32});
  mast.mats.push(panelMat);
  for (const ry of [Math.PI / 4, -Math.PI / 4, Math.PI * 0.75, -Math.PI * 0.75]) {
    const panel = box(6.4, 4.6, 0.5, panelMat);
    panel.position.set(22 + Math.sin(ry) * 4.6, 25, Math.cos(ry) * 4.6);
    panel.rotation.y = ry;
    mast.g.add(panel);
  }
  for (const ry of [Math.PI / 4, -Math.PI / 4]) {
    const sp = box(3.4, 2.6, 0.45, panelMat);
    sp.position.set(22 + Math.sin(ry) * 3.8, 33.5, Math.cos(ry) * 3.8);
    sp.rotation.y = ry;
    mast.g.add(sp);
  }
  const mastPole = cyl(0.35, 0.45, 8, postMat, 8);
  mastPole.position.set(22, 39, 0);
  mast.g.add(mastPole);

  // ---- 1130 近防炮（万发炮，舰桥两侧各一）
  const ciws = part('ciws');
  ciws.off = [56, 8, 0];
  const ciwsMat = MAT(GREY_SUPER, {roughness: 0.5});
  const gunMat = MAT(DARK, {roughness: 0.4, metalness: 0.3});
  ciws.mats.push(ciwsMat, gunMat);
  for (const z of [-8.2, 8.2]) {
    const base = cyl(1.8, 2.2, 2.2, ciwsMat, 10);
    base.position.set(58, 15, z);
    ciws.g.add(base);
    const barrel = cyl(0.32, 0.4, 5.5, gunMat, 8);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(61, 15.8, z);
    ciws.g.add(barrel);
  }

  // ---- 舰桥驾驶室（隐身斜面）
  const bridge = part('bridge');
  bridge.off = [8, 8, 0];
  const bMat = MAT(GREY_SUPER, {roughness: 0.55});
  const winMat = MAT(DARK, {roughness: 0.3, metalness: 0.45});
  bridge.mats.push(bMat, winMat);
  const b1 = box(11, 6.5, 13, bMat);
  b1.position.set(10, 17, 0);
  bridge.g.add(b1);
  const b2 = box(12, 2.2, 14, winMat);
  b2.position.set(10, 20.8, 0);
  bridge.g.add(b2);
  const b3 = box(8, 3.4, 9, bMat);
  b3.position.set(10, 23.2, 0);
  bridge.g.add(b3);

  // ---- 双直升机库（舰艉）
  const hangar = part('hangar');
  hangar.off = [-40, 6, 0];
  const hMat = MAT(GREY_SUPER, {roughness: 0.58});
  hangar.mats.push(hMat);
  const hb = box(20, 8, 17, hMat);
  hb.position.set(-46, 17, 0);
  hangar.g.add(hb);
  const doorMat = MAT('#5b646d', {roughness: 0.5, metalness: 0.25});
  hangar.mats.push(doorMat);
  for (const z of [-4.3, 4.3]) {
    const door = box(0.6, 6, 6.6, doorMat);
    door.position.set(-35.9, 15.8, z);
    hangar.g.add(door);
  }

  // ---- 全燃联合动力（科普示意，机舱方块 + 4 台燃气轮机外形）
  const power = part('power');
  power.off = [0, -4, 24];
  const pMat = MAT('#8b949d', {roughness: 0.55});
  const genMat = MAT('#707a84', {roughness: 0.4, metalness: 0.3});
  power.mats.push(pMat, genMat);
  const pBase = box(30, 5, 10, pMat);
  pBase.position.set(-6, 4, 0);
  power.g.add(pBase);
  for (const [gx, gz] of [[-16, -3], [-16, 3], [4, -3], [4, 3]]) {
    const gen = cyl(1.9, 1.9, 7, genMat, 12);
    gen.rotation.z = Math.PI / 2;
    gen.position.set(gx, 8, gz);
    power.g.add(gen);
  }

  // ---- 甲板停放的直-20F 直升机（外形示意）
  const heli = part('heli');
  heli.off = [-40, 20, 0];
  const h1 = makeHeli();
  h1.scale.setScalar(1.15);
  h1.position.set(-66, 15, 0);
  heli.g.add(h1);
  h1.traverse((o) => { if (o.isMesh) { o.castShadow = true; heli.mats.push(o.material); } });

  // ---- 引线标注锚点（explode=0 时的世界坐标）
  const anchors = {
    vls: [40, 15, 0],
    mast: [22, 33, 0],
    hangar: [-62, 20, 0],
  };

  // 剖切保留一侧（隐身舰体可见内部示意层）
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2);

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
        m.needsUpdate = false;
      }
    }
  };

  function update(s, t) {
    ship.position.y = 0.3 * Math.sin(t * 0.5);
    ship.rotation.x = 0.016 * Math.sin(t * 0.35);
    ship.rotation.z = 0.008 * Math.sin(t * 0.28);
    for (const k of Object.keys(P)) {
      const p = P[k];
      p.g.position.set(p.off[0] * s.ex, p.off[1] * s.ex, p.off[2] * s.ex);
    }
  }

  return {ship, parts: P, anchors, update, setDisplay: applyMats};
}
