// 运-20 鲲鹏几何构建：按 PARTS 分组的代码几何（科普示意，非工程图纸）。
// 只呈现公开外形与通用机构：宽体机身、悬臂式上单翼、T 形尾翼、四发大涵道比涡扇短舱、
// 玻璃化座舱、货舱地板系留装置、尾门与装卸跳板、多轮主起落架、燃油与航电通用布置示意。
// 尺寸按官方公开口径（机长 47 m / 翼展 45 m / 机高 15 m）简化，不含任何未公开内部构造。
// update(state, t) 摆姿态；setDisplay / setEmphasis 切换显示状态。
import * as THREE from 'three';

const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, metalness: 0.12, ...o});

const SKIN = '#aeb8c2';
const SKIN2 = '#98a3ae';
const WING = '#a4aeb9';
const DARK = '#39424c';
const GLASS = '#4f6a80';
const INNER = '#c4cbd2';
const RED = '#c8102e';
const ENGINE = '#8c97a3';

const outlineShape = (pts) => {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
};

// 平面点 [x, z] → 挤出厚度沿 +y 的板件（机翼、平尾、货舱地板等）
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
// 沿 z 轴的圆柱（机轮、滚轮、系留装置）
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
  const reg = (p, mesh, shadow = true) => {
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    p.g.add(mesh);
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => p.mats.push(m));
    return mesh;
  };

  // ---- 机身承力结构（宽体机身，机长 47 m）
  const fuselage = part('fuselage');
  fuselage.off = [0, -7, 0];
  // 回转体轮廓 [半径, 轴向位置]，机尾 -23.5 → 机头 +23.5
  const prof = [
    [0, -23.5], [1.3, -23.1], [2.3, -21.4], [3.0, -18], [3.35, -12],
    [3.4, 5], [3.4, 12], [3.1, 17], [2.4, 20.5], [1.2, 22.7], [0, 23.5],
  ];
  const lg = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 28);
  lg.rotateZ(-Math.PI / 2); // 轴向落到 +x
  const skinMat = MAT(SKIN, {roughness: 0.62, metalness: 0.16});
  const shell = new THREE.Mesh(lg, skinMat);
  shell.position.y = 7; // 机身中心高度
  reg(fuselage, shell);
  // 机背翼盒整流罩
  const fairMat = MAT(SKIN2, {roughness: 0.58});
  const fair = box(12, 1.3, 7.2, fairMat);
  fair.position.set(-1, 10.3, 0);
  reg(fuselage, fair);
  // 承力框示意（科普示意，仅在透视/剖面下可辨）
  const frameMat = MAT(INNER, {roughness: 0.75, metalness: 0.05});
  for (const x of [-12, -4, 4, 12]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.28, 0.11, 6, 28), frameMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, 7, 0);
    reg(fuselage, ring, false);
  }

  // ---- 上单翼与翼梁（翼展 45 m，悬臂式上单翼、前缘后掠、无翼梢小翼）
  const wing = part('wing');
  wing.off = [0, 14, 0];
  const wingMat = MAT(WING, {roughness: 0.6, metalness: 0.14});
  const wingPts = [[3, 3.2], [-7, 3.2], [-13, 22.5], [-6, 22.5]];
  for (const s of [1, -1]) {
    const w = plate(wingPts.map(([x, z]) => [x, z * s]), 0.95, wingMat);
    w.position.y = 9.7;
    reg(wing, w);
  }
  // 中央翼盒与翼梁（通用承力示意）
  const beamMat = MAT(INNER, {roughness: 0.7, metalness: 0.08});
  const wingbox = box(10, 1.35, 7, beamMat);
  wingbox.position.set(-2, 10.15, 0);
  reg(wing, wingbox);
  for (const s of [1, -1]) {
    for (const bx of [-1.5, -5]) {
      const beam = box(0.55, 0.62, 19, beamMat);
      beam.position.set(bx, 10.1, s * 12);
      reg(wing, beam, false);
    }
  }
  // 翼梢小翼缺席（运-20 无翼梢小翼），仅做端部整流
  for (const s of [1, -1]) {
    const tip = box(5.5, 0.95, 0.55, wingMat);
    tip.position.set(-9.5, 9.7, s * 22.4);
    reg(wing, tip);
  }

  // ---- T 形尾翼（高垂尾 + 顶端水平尾翼）
  const tail = part('tail');
  tail.off = [-15, 10, 0];
  const vfin = fin([[-14, 9.8], [-21.8, 9.8], [-22.8, 15], [-20.2, 15]], 0.62, wingMat);
  reg(tail, vfin);
  const hPts = [[-19.6, 0], [-23.6, 0], [-25, 7.8], [-22.6, 7.8]];
  for (const s of [1, -1]) {
    const h = plate(hPts.map(([x, z]) => [x, z * s]), 0.42, wingMat);
    h.position.y = 14.6;
    reg(tail, h);
  }

  // ---- 四发挂架与短舱（4 台大涵道比涡扇，翼下吊挂）
  const engines = part('engines');
  engines.off = [11, -8, 0];
  const nacMat = MAT(ENGINE, {roughness: 0.5, metalness: 0.25});
  const ductMat = MAT(DARK, {roughness: 0.42, metalness: 0.35});
  const pylonMat = MAT(SKIN2, {roughness: 0.55});
  for (const z of [-15.5, -7.5, 7.5, 15.5]) {
    const nac = cylX(1.5, 1.5, 6.4, nacMat, 20);
    nac.position.set(0.6, 7.8, z);
    reg(engines, nac);
    const lip = cylX(1.62, 1.62, 0.55, ductMat, 20);
    lip.position.set(3.75, 7.8, z);
    reg(engines, lip);
    const fan = cylX(1.36, 1.36, 0.14, ductMat, 20);
    fan.position.set(4.06, 7.8, z);
    reg(engines, fan);
    const spinner = cylX(0.34, 0.05, 0.9, MAT(SKIN2, {roughness: 0.4}), 12);
    spinner.position.set(4.5, 7.8, z);
    reg(engines, spinner);
    const exhaust = cylX(1.02, 1.28, 1.5, ductMat, 18);
    exhaust.position.set(-3.1, 7.8, z);
    reg(engines, exhaust);
    const pylon = box(4.2, 2.3, 0.55, pylonMat);
    pylon.position.set(0, 9.15, z);
    reg(engines, pylon);
  }

  // ---- 驾驶舱与航电（玻璃化座舱，具体型号未公开）
  const cockpit = part('cockpit');
  cockpit.off = [12, 8, 0];
  const glassMat = MAT(GLASS, {roughness: 0.22, metalness: 0.45});
  const wind = box(3.4, 1.15, 4.4, glassMat);
  wind.position.set(19.4, 9.25, 0);
  reg(cockpit, wind);
  for (const s of [1, -1]) {
    const side = box(2.6, 0.95, 0.2, glassMat);
    side.position.set(18.6, 9.1, s * 2.05);
    reg(cockpit, side);
  }
  const avion = box(2.6, 1.7, 2.5, MAT(INNER, {roughness: 0.7}));
  avion.position.set(14.5, 6.6, 0);
  reg(cockpit, avion, false);

  // ---- 货舱地板与系留（官方对构型转换与地板装置的公开描述）
  const hold = part('hold');
  hold.off = [-6, -11, 0];
  const floorMat = MAT(INNER, {roughness: 0.78, metalness: 0.06});
  const floor = box(20, 0.28, 4.7, floorMat);
  floor.position.set(-1, 4.6, 0);
  reg(hold, floor, false);
  const tieMat = MAT('#8b949d', {roughness: 0.5, metalness: 0.3});
  for (let x = -9; x <= 7; x += 2) {
    for (const z of [-1.9, 1.9]) {
      const tie = cylY(0.13, 0.16, tieMat, 8);
      tie.position.set(x, 4.82, z);
      reg(hold, tie, false);
    }
    const roller = cylZ(0.12, 3.6, tieMat, 10);
    roller.position.set(x, 4.85, 0);
    reg(hold, roller, false);
  }
  // 双层承载构型立柱（2026 航展公开介绍的可快速转换构型）
  for (const x of [-7, 3]) for (const z of [-1.7, 1.7]) {
    const post = box(0.24, 2.4, 0.24, floorMat);
    post.position.set(x, 5.9, z);
    reg(hold, post, false);
  }

  // ---- 尾门与装卸跳板（可交互姿态：ramp 0 闭合 → 1 开启）
  const ramp = part('ramp');
  ramp.off = [-18, 0, 0];
  const doorMat = MAT(SKIN2, {roughness: 0.6});
  const upper = new THREE.Group();      // 上掀尾门铰链
  upper.position.set(-21.6, 8.4, 0);
  ramp.g.add(upper);
  const door = box(3.6, 3.1, 4.5, doorMat);
  door.position.set(-1.8, 0, 0);
  door.castShadow = true;
  door.receiveShadow = true;
  upper.add(door);
  ramp.mats.push(doorMat);
  const lower = new THREE.Group();      // 下放装卸跳板铰链
  lower.position.set(-21.6, 4.35, 0);
  ramp.g.add(lower);
  const board = box(4.6, 0.24, 4.3, doorMat);
  board.position.set(-2.3, 0, 0);
  board.castShadow = true;
  board.receiveShadow = true;
  lower.add(board);
  // 舱口边框
  const frameMat2 = MAT(DARK, {roughness: 0.55});
  for (const z of [-2.4, 2.4]) {
    const jamb = box(0.45, 3.6, 0.4, frameMat2);
    jamb.position.set(-21.9, 6.4, z);
    reg(ramp, jamb, false);
  }
  const sill = box(0.45, 0.4, 5, frameMat2);
  sill.position.set(-21.9, 4.4, 0);
  reg(ramp, sill, false);

  // ---- 多轮主起落架（机身两侧整流罩 + 多轮小车 + 前起落架）
  const gear = part('gear');
  gear.off = [0, -13, 0];
  const strutMat = MAT(DARK, {roughness: 0.45, metalness: 0.3});
  const tireMat = MAT('#2c3239', {roughness: 0.88, metalness: 0.02});
  const sponsonMat = MAT(SKIN2, {roughness: 0.6});
  for (const s of [1, -1]) {
    const sponson = box(9.5, 2.3, 1.9, sponsonMat);
    sponson.position.set(-2, 3.5, s * 4.25);
    reg(gear, sponson);
    for (const gx of [-5, 1]) {
      const strut = cylY(0.26, 2.6, strutMat);
      strut.position.set(gx, 2.2, s * 4.25);
      reg(gear, strut);
      for (const dz of [-0.95, 0, 0.95]) {
        const wheel = cylZ(0.92, 0.48, tireMat, 16);
        wheel.position.set(gx, 0.95, s * 4.25 + dz);
        reg(gear, wheel);
      }
    }
  }
  const nstrut = cylY(0.22, 2.3, strutMat);
  nstrut.position.set(17, 2.3, 0);
  reg(gear, nstrut);
  for (const z of [-0.75, 0.75]) {
    const w = cylZ(0.72, 0.42, tireMat, 14);
    w.position.set(17, 0.78, z);
    reg(gear, w);
  }

  // ---- 燃油与航电布置示意（通用机构，参数未公开）
  const fuel = part('fuel');
  fuel.off = [0, 19, 0];
  const tankMat = MAT('#b7c0c8', {roughness: 0.75, metalness: 0.08});
  for (const s of [1, -1]) {
    const tank = box(5.5, 0.75, 15, tankMat);
    tank.position.set(-3.5, 10.15, s * 11.5);
    reg(fuel, tank, false);
  }
  const center = box(8, 1.1, 4.2, tankMat);
  center.position.set(-2, 9.6, 0);
  reg(fuel, center, false);
  const pipeMat = MAT(RED, {roughness: 0.5, metalness: 0.2});
  const pipe = cylX(0.11, 0.11, 10, pipeMat, 10);
  pipe.position.set(0, 9.1, 0);
  reg(fuel, pipe, false);

  // ---- 引线标注锚点（ex=0、ramp=0 时的世界坐标）
  const anchors = {
    engines: [0.6, 7.8, 15.5],
    wing: [-9, 10.4, 18],
    ramp: [-22, 7.2, 0],
  };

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
    // 尾门上掀 60°、装卸跳板下放 22°（由同一份 state 的 ramp 驱动）
    upper.rotation.z = -s.ramp * (Math.PI / 3);
    lower.rotation.z = s.ramp * (Math.PI * 22 / 180);
  }

  return {ship, parts: P, anchors, update, setDisplay: applyMats};
}
