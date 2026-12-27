// 影棚：浅色背景、灯光、阴影、海面与相机。1600×900 固定画布。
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
  sun.position.set(180, 280, 140);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  const sc = sun.shadow.camera;
  sc.left = -280; sc.right = 280; sc.top = 280; sc.bottom = -280; sc.near = 10; sc.far = 900;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#dfe6ec', 0.5);
  fill.position.set(-160, 120, -180);
  scene.add(fill);

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(2800, 1900),
    new THREE.MeshStandardMaterial({color: '#c9d7e0', roughness: 0.92, metalness: 0}),
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -1.6;
  ocean.receiveShadow = true;
  scene.add(ocean);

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
