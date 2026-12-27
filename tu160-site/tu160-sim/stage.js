// 影棚：浅色背景、灯光、阴影、地面展示台与相机。1600×900 固定画布。
import * as THREE from 'three';

const W = 1600;
const H = 900;

export function createStage({canvas}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#eef0f3');

  const camera = new THREE.PerspectiveCamera(30, W / H, 1, 4000);

  const hemi = new THREE.HemisphereLight('#ffffff', '#b6bec6', 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffffff', 1.7);
  sun.position.set(90, 150, 80);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  const sc = sun.shadow.camera;
  sc.left = -140; sc.right = 140; sc.top = 140; sc.bottom = -140; sc.near = 10; sc.far = 600;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#dfe6ec', 0.5);
  fill.position.set(-90, 70, -100);
  scene.add(fill);

  // 纯净浅色展示台：单一圆盘地台承接阴影，不铺无限地面，避免出现生硬地平线
  const dais = new THREE.Mesh(
    new THREE.CircleGeometry(95, 80),
    new THREE.MeshStandardMaterial({color: '#e4e8ec', roughness: 0.92, metalness: 0}),
  );
  dais.rotation.x = -Math.PI / 2;
  dais.position.y = -0.06;
  dais.receiveShadow = true;
  scene.add(dais);
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(94.4, 95.4, 80),
    new THREE.MeshStandardMaterial({color: '#c9d0d7', roughness: 0.85, side: THREE.DoubleSide}),
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = -0.04;
  scene.add(rim);

  const camState = {az: 0, el: 0, d: 500, tgt: new THREE.Vector3()};

  function setCam({az, el, d, tgt}) {
    const azr = (az * Math.PI) / 180;
    const elr = (el * Math.PI) / 180;
    camState.az = az; camState.el = el; camState.d = d;
    camState.tgt.set(tgt[0], tgt[1], tgt[2]);
    camera.position.set(
      tgt[0] + d * Math.cos(elr) * Math.cos(azr),
      tgt[1] + d * Math.sin(elr),
      tgt[2] + d * Math.cos(elr) * Math.sin(azr),
    );
    camera.lookAt(camState.tgt);
  }

  // 三维锚点 → 1600×900 屏幕坐标
  function project(v3) {
    const v = new THREE.Vector3(v3[0], v3[1], v3[2]);
    v.project(camera);
    return [(v.x * 0.5 + 0.5) * W, (1 - (v.y * 0.5 + 0.5)) * H, v.z];
  }

  function resize(w, h, pr) {
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function frame() {
    renderer.render(scene, camera);
  }

  return {renderer, scene, camera, setCam, project, resize, frame, W, H};
}
