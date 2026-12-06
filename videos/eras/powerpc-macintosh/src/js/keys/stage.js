// 3D 舞台：渲染器、灯光、接影地面、镜头，以及「三维点 → 画面坐标」。
// 画面只由传入的场景与镜头决定：没有计时器、没有随机数；render() 画的就是此刻 scene 与 camera 的状态。
import * as THREE from 'three';
import { RoomEnvironment } from '../../vendor/RoomEnvironment.js';

export const W = 1920, H = 1080;

export function createStage(canvas, opts) {
  const pixelRatio = (opts && opts.pixelRatio) || 2;
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(24, W / H, 1, 600);

  const key = new THREE.DirectionalLight(0xf6f9ff, 2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 5;
  scene.add(key);
  scene.add(key.target);

  // 地面只接影子，本身透明：蓝色壁纸由页面的 #bg 提供
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const v = new THREE.Vector3();
  return {
    renderer: renderer, scene: scene, camera: camera, key: key, ground: ground,
    look: function (pos, target, fov) {
      camera.fov = fov || 24;
      camera.position.set(pos[0], pos[1], pos[2]);
      camera.lookAt(target[0], target[1], target[2]);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    },
    aimShadow: function (center, half) {
      key.target.position.set(center[0], center[1], center[2]);
      key.position.set(center[0] - 12, center[1] + 26, center[2] + 16);
      key.target.updateMatrixWorld();
      const c = key.shadow.camera;
      c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.near = 1; c.far = 140;
      c.updateProjectionMatrix();
    },
    project: function (p) {
      v.set(p[0], p[1], p[2]).project(camera);
      return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
    },
    render: function () { renderer.render(scene, camera); },
  };
}
