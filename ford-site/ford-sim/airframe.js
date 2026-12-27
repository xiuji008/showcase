// 福特级核动力航空母舰几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：舰体、直通甲板、EMALS 弹射轨道、AAG 阻拦区、
// 后移式舰岛、舷侧升降机、机库甲板、先进武器升降机、A1B 动力与舰载机外形示意。
// 尺寸按公开口径（全长 1,092 ft / 约 333 m、飞行甲板宽 256 ft / 78 m）简化，
// 不含任何未公开内部结构。update(s, t) 摆姿态；setDisplay 切换显示状态。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});

const HULL = '#7c858e';
const HULL_DARK = '#5f6871';
const DECK = '#4d545c';
const DECK_EDGE = '#3d444b';
const WHITE = '#e8ecef';
const YELLOW = '#e1b83b';
const SUPER = '#9aa3ac';
const GLASS = '#39434c';
const ACCENT = '#c8102e';

const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (rt, rb, h, mat, seg = 12) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

// [x, z] 平面多边形 → 水平板（y 为板底，t 为厚度）
const flat = (pts, y, t, mat) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], -pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], -pts[i][1]);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: t, bevelEnabled: false});
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.position.y = y;
  return m;
};

// 甲板标线：细长条，可沿 y 轴旋转
const stripe = (x, y, z, len, w, mat, ry = 0) => {
  const m = box(len, 0.12, w, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  return m;
};

// 舰载机外形示意（机身 + 后掠主翼 + 平尾 + 双垂尾）
function makeJet(mat, dark) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), mat);
  body.scale.set(5.4, 1.0, 1.25);
  g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.35, 5.2, 10), mat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(9, 0, 0);
  g.add(nose);
  const wing = box(6.4, 0.35, 18, mat);
  wing.position.set(-0.6, 0, 0);
  wing.rotation.y = 0.12;
  g.add(wing);
  const tail = box(3.4, 0.3, 8, mat);
  tail.position.set(-7.5, 0.2, 0);
  g.add(tail);
  for (const s of [-1, 1]) {
    const fin = box(2.6, 2.4, 0.3, dark);
    fin.position.set(-7, 1.4, s * 1.9);
    g.add(fin);
  }
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.0, 8, 6), dark);
  canopy.scale.set(2.0, 0.7, 0.9);
  canopy.position.set(5.6, 1.0, 0);
  g.add(canopy);
  return g;
}

export function createAirframe(scene) {
  const ship = new THREE.Group();
  scene.add(ship);
  const P = {};

  const part = (k, off) => {
    const g = new THREE.Group();
    ship.add(g);
    P[k] = {g, mats: [], off: off || [0, 0, 0]};
    return P[k];
  };
  const add = (p, mesh, mat) => {
    if (mat) p.mats.push(mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    p.g.add(mesh);
    return mesh;
  };

  // ---- 舰体分段（外飘舰体 + 分段线）
  const hull = part('hull', [0, -26, 0]);
  const hullMat = MAT(HULL, {roughness: 0.72});
  const hullShape = [[165, 0], [148, 18], [60, 25], [-120, 25], [-152, 20],
                     [-152, -20], [-120, -25], [60, -25], [148, -18]];
  const hullBody = flat(hullShape, 0, 20, hullMat);
  add(hull, hullBody, hullMat);
  const seamMat = MAT(HULL_DARK, {roughness: 0.8});
  for (let x = -130; x <= 130; x += 26) {
    const seam = box(0.8, 19, 44, seamMat);
    seam.position.set(x, 10, 0);
    add(hull, seam, seamMat);
  }
  const bowMat = MAT('#88919a');
  const bowTip = flat([[165, 0], [148, 18], [132, 20], [132, -20], [148, -18]], 0, 20, bowMat);
  add(hull, bowTip, bowMat);
  // 舷侧下缘水线带
  const wlMat = MAT('#414950');
  for (const s of [-1, 1]) {
    const wl = box(280, 2.4, 1.2, wlMat);
    wl.position.set(0, 3.2, s * 25);
    add(hull, wl, wlMat);
  }

  // ---- 直通飞行甲板（含斜角甲板轮廓与标线）
  const deck = part('deck', [0, 26, 0]);
  const deckMat = MAT(DECK, {roughness: 0.86});
  const deckShape = [[166, 0], [156, 30], [40, 39], [-150, 39], [-158, 30],
                     [-158, -34], [-40, -39], [60, -39], [156, -30]];
  add(deck, flat(deckShape, 21.6, 1.8, deckMat), deckMat);
  const lineMat = MAT(WHITE, {roughness: 0.7});
  const yellowMat = MAT(YELLOW, {roughness: 0.7});
  // 斜角甲板中心线（左舷）
  add(deck, stripe(-40, 23.5, -16, 220, 0.9, lineMat, -0.18), lineMat);
  // 甲板边缘白线
  for (const s of [-1, 1]) {
    add(deck, stripe(0, 23.5, s * 36, 300, 0.7, lineMat), lineMat);
  }
  // 舰艏 / 舰艉横向标线
  for (const x of [140, 60, -20, -100, -146]) {
    const m = box(0.7, 0.12, 70, lineMat);
    m.position.set(x, 23.5, 0);
    add(deck, m, lineMat);
  }
  // 停机位黄线
  for (const [x, z, a] of [[-120, 20, 0.3], [-100, 28, -0.2], [-60, 28, 0.1], [20, 26, 0]]) {
    add(deck, stripe(x, 23.5, z, 16, 0.6, yellowMat, a), yellowMat);
  }
  // 舷号示意（甲板前端白色短划）
  for (let i = 0; i < 3; i++) {
    add(deck, stripe(150 - i * 3, 23.5, 8, 1.4, 5, lineMat), lineMat);
  }

  // ---- EMALS 弹射轨道（舰艏 2 + 斜角甲板 2）
  const cat = part('catapult', [0, 16, -30]);
  const railMat = MAT('#cfd6db', {roughness: 0.4, metalness: 0.45});
  const trackMat = MAT('#2f363c', {roughness: 0.7});
  for (const z of [-11, 11]) {
    add(cat, stripe(112, 23.7, z, 96, 1.3, trackMat), trackMat);
    add(cat, stripe(112, 23.85, z, 90, 0.35, railMat), railMat);
    // 弹射滑块
    const shuttle = box(4, 0.8, 2.6, MAT(ACCENT));
    shuttle.position.set(70 + z, 24.1, z);
    add(cat, shuttle, shuttle.material);
  }
  // 斜角甲板两条（略带角度）
  for (const z of [-24, -12]) {
    add(cat, stripe(38, 23.7, z, 92, 1.2, trackMat, -0.18), trackMat);
    add(cat, stripe(38, 23.85, z, 86, 0.3, railMat, -0.18), railMat);
  }
  // 喷气导流板（竖起的板，示意）
  const jbdMat = MAT('#6b747c', {roughness: 0.6});
  for (const z of [-11, 11]) {
    const jbd = box(1.2, 3.2, 9, jbdMat);
    jbd.position.set(62, 25.2, z);
    jbd.rotation.z = -0.32;
    add(cat, jbd, jbdMat);
  }

  // ---- AAG 阻拦区（斜角甲板后段 4 道索 + 控制站）
  const arr = part('arrest', [0, 16, 30]);
  const wireMat = MAT('#e6eaed', {roughness: 0.35, metalness: 0.5});
  for (let i = 0; i < 4; i++) {
    const wire = box(0.35, 0.16, 40, wireMat);
    wire.position.set(-100 - i * 9, 23.7, -18);
    wire.rotation.y = -0.18;
    add(arr, wire, wireMat);
  }
  const aagMat = MAT('#8d959e');
  const aagBox = box(9, 3.2, 7, aagMat);
  aagBox.position.set(-136, 24.8, -30);
  add(arr, aagBox, aagMat);
  const aagTop = box(6, 1.4, 5, MAT(GLASS));
  aagTop.position.set(-136, 27, -30);
  add(arr, aagTop, aagTop.material);

  // ---- 后移式舰岛（右舷偏后）+ DBR 阵面
  const isl = part('island', [-46, 24, 42]);
  const supMat = MAT(SUPER, {roughness: 0.55});
  const base = box(30, 16, 12, supMat);
  base.position.set(-45, 31, 27);
  add(isl, base, supMat);
  const upper = box(20, 15, 10, supMat);
  upper.position.set(-47, 46, 27);
  add(isl, upper, supMat);
  const bridge = box(17, 4, 11, MAT(GLASS, {metalness: 0.4, roughness: 0.3}));
  bridge.position.set(-43, 50, 27);
  add(isl, bridge, bridge.material);
  const radarMat = MAT('#5b6772', {roughness: 0.42, metalness: 0.35});
  for (const [px, pz, ry] of [[-56, 21, 0.6], [-38, 21, -0.6], [-47, 33, Math.PI]]) {
    const panel = box(9, 6, 0.6, radarMat);
    panel.position.set(px, 44, pz);
    panel.rotation.y = ry;
    add(isl, panel, radarMat);
  }
  const mast = cyl(0.6, 0.9, 18, MAT('#6e7881'), 8);
  mast.position.set(-47, 62, 27);
  add(isl, mast, mast.material);
  const yard = box(1, 1, 14, MAT('#6e7881'));
  yard.position.set(-47, 66, 27);
  add(isl, yard, yard.material);
  // 舷号 78 示意（白色短划组）
  const numMat = MAT(WHITE);
  for (let i = 0; i < 4; i++) {
    const m = box(2.4, 3.6, 0.3, numMat);
    m.position.set(-56 + i * 4, 33, 21.3);
    add(isl, m, numMat);
  }

  // ---- 舷侧飞机升降机（3 部平台）
  const elv = part('elevator', [0, 8, 60]);
  const elvMat = MAT('#89929b', {roughness: 0.62});
  const elvEdge = MAT(YELLOW, {roughness: 0.7});
  for (const [x, z, w, d] of [[85, 42, 26, 16], [-30, 44, 26, 16], [-110, -42, 26, 16]]) {
    const p = box(w, 1.3, d, elvMat);
    p.position.set(x, 22.6, z);
    add(elv, p, elvMat);
    const edge = box(w, 0.2, d, elvEdge);
    edge.position.set(x, 23.3, z);
    add(elv, edge, elvEdge);
    const support = box(3, 8, 3, MAT(HULL_DARK));
    support.position.set(x, 18, z);
    add(elv, support, support.material);
  }

  // ---- 机库甲板（通用舱室示意）
  const han = part('hangar', [0, -12, -40]);
  const hanMat = MAT('#707a83', {roughness: 0.7});
  const hanShape = [[125, 0], [100, 26], [-125, 26], [-140, 20], [-140, -20], [-125, -26], [100, -26]];
  add(han, flat(hanShape, 11, 1.4, hanMat), hanMat);
  const bayMat = MAT('#5d666f', {roughness: 0.75});
  for (const x of [-90, -30, 30, 90]) {
    const bay = box(1.2, 8, 48, bayMat);
    bay.position.set(x, 16, 0);
    add(han, bay, bayMat);
  }
  const doorMat = MAT('#4e575f');
  for (const s of [-1, 1]) {
    const door = box(24, 7, 1.2, doorMat);
    door.position.set(-140, 16, s * 14);
    add(han, door, doorMat);
  }

  // ---- 先进武器升降机 AWE（11 部小井道示意）
  const wep = part('weapons', [0, -22, 56]);
  const wepMat = MAT('#98a1a9', {roughness: 0.55});
  const wepDark = MAT('#4b545c');
  const spots = [[125, 34], [95, 37], [55, 38], [5, 39], [-45, 39], [-95, 38],
                 [120, -34], [70, -38], [10, -39], [-55, -38], [-115, -36]];
  for (const [x, z] of spots) {
    const hatch = box(5, 0.8, 5, wepMat);
    hatch.position.set(x, 23.9, z);
    add(wep, hatch, wepMat);
    const shaft = box(3, 10, 3, wepDark);
    shaft.position.set(x, 18, z);
    add(wep, shaft, wepDark);
  }

  // ---- A1B 核动力示意（2 个反应堆舱 + 4 轴）
  const pow = part('power', [0, -40, 0]);
  const reacMat = MAT('#8d959d', {roughness: 0.5, metalness: 0.3});
  for (const x of [10, -50]) {
    const r = cyl(6, 6, 9, reacMat, 14);
    r.position.set(x, 6, 0);
    add(pow, r, reacMat);
  }
  const shaftMat = MAT('#6d767f', {metalness: 0.45});
  for (const z of [-16, -6, 6, 16]) {
    const s = cyl(1.1, 1.1, 70, shaftMat, 10);
    s.rotation.z = Math.PI / 2;
    s.position.set(-105, 6, z);
    add(pow, s, shaftMat);
  }

  // ---- 舰载机联队（甲板停放的小外形示意）
  const air = part('airwing', [0, 34, 0]);
  const jetMat = MAT('#b7bec5', {roughness: 0.5});
  const jetDark = MAT('#46505a');
  const jets = [[-125, 8, 0], [-105, 24, 0.3], [-70, 30, -0.2], [-35, 28, 0.1],
                [15, 30, 0], [55, 27, 0.2], [95, -11, 0], [-95, -28, -0.18],
                [-40, -30, -0.18], [30, -26, -0.18]];
  for (const [x, z, ry] of jets) {
    const j = makeJet(jetMat, jetDark);
    j.scale.setScalar(0.85);
    j.position.set(x, 24.6, z);
    j.rotation.y = ry;
    j.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        air.mats.push(o.material);
      }
    });
    air.g.add(j);
  }
  air.mats.push(jetMat, jetDark);

  // ---- 引线标注锚点（explode=0 时的世界坐标）
  const anchors = {
    catapult: [112, 24, 0],
    island: [-45, 45, 27],
    elevator: [85, 23, 42],
  };

  // 剖切保留一侧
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
    ship.rotation.x = 0.008 * Math.sin(t * 0.35);
    ship.rotation.z = 0.005 * Math.sin(t * 0.28);
    for (const k of Object.keys(P)) {
      const p = P[k];
      p.g.position.set(p.off[0] * s.ex, p.off[1] * s.ex, p.off[2] * s.ex);
    }
  }

  return {ship, parts: P, anchors, update, setDisplay: applyMats};
}
