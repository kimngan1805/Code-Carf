import * as THREE from "three";
import type { CreateWorld } from "../scene-info";
import { createStage, flat, glow, noise } from "../stage3d";
import { SENSORS } from "./forest-info";

const SPOTS = [
  [-5.6, 3.2],
  [-1.4, 5.2],
  [4, 3.6],
  [-6.2, -2.8],
  [-0.4, -1.6],
  [5.4, -3.2],
];

export const createWorld: CreateWorld = (host, options) => {
  const s = createStage(
    host,
    options,
    {
      sky: ["#0b1a3a", "#1d3766", "#4a6fa5"],
      fog: [0x2c4a75, 26, 62],
      hemi: [0xb5ccff, 0x3a5a45, 2.3],
      sun: [0xcfdfff, 3, [-8, 18, 10]],
    },
    [9.5, 12, 18.5],
    [0, 0.8, 0.4],
  );
  // Nền rừng gồ ghề, trăng và sao.
  const ground = new THREE.PlaneGeometry(90, 90, 60, 60).rotateX(-Math.PI / 2);
  const at = ground.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const far = Math.hypot(at.getX(i), at.getZ(i));
    at.setY(i, (noise(i) - 0.5) * 0.18 + Math.max(0, far - 14) * 0.16);
  }
  ground.computeVertexNormals();
  s.mesh(s.scene, ground, 0x3c6b48).castShadow = false;
  const moon = s.mesh(
    s.scene,
    new THREE.SphereGeometry(3.4, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false }),
    -28,
    24,
    -58,
  );
  moon.castShadow = false;
  const stars = s.many(
    s.scene,
    new THREE.OctahedronGeometry(0.12),
    new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }),
    Array.from({ length: 160 }, (_, i) => {
      const angle = noise(i) * Math.PI * 2;
      const high = 0.22 + noise(i + 500) * 0.7;
      return [
        Math.cos(angle) * Math.cos(high) * 78,
        Math.sin(high) * 78,
        Math.sin(angle) * Math.cos(high) * 78,
        0.6 + noise(i + 900) * 1.4,
      ];
    }),
  );
  stars.castShadow = false;

  const clear = (x: number, z: number) =>
    SPOTS.every(([a, b]) => Math.hypot(x - a, z - b) > 2.1) &&
    // Chừa suối, lối nhìn và trạm kiểm lâm.
    Math.abs(x - 1.9 - Math.sin(z * 0.35) * 1.3) > 1.5 &&
    !(z > 5.5 && Math.abs(x - 4) < 9) &&
    Math.hypot(x - 10, z - 0.5) > 2.8;
  const spots: number[][] = [];
  for (let i = 0; spots.length < 190 && i < 900; i++) {
    const x = (noise(i * 3) - 0.5) * 44;
    const z = (noise(i * 3 + 1) - 0.62) * 44;
    if (!clear(x, z)) continue;
    const far = Math.hypot(x, z);
    spots.push([
      x,
      Math.max(0, far - 14) * 0.16 - 0.1,
      z,
      0.75 + noise(i + 77) * 0.75,
      noise(i) * 6,
    ]);
  }
  s.pines(s.scene, spots);
  const bend = new THREE.CatmullRomCurve3(
    Array.from({ length: 12 }, (_, i) => {
      const z = -16 + i * 3;
      return new THREE.Vector3(1.9 + Math.sin(z * 0.35) * 1.3, -0.36, z);
    }),
  );
  s.mesh(
    s.scene,
    new THREE.TubeGeometry(bend, 80, 0.75, 6),
    flat(0x3f8fd0, { roughness: 0.2, metalness: 0.2 }),
  ).castShadow = false;

  // Trạm kiểm lâm sáng đèn.
  const hut = s.group(s.scene, 10, 0, 0.5);
  hut.rotation.y = -0.7;
  s.box(hut, [2.8, 1.8, 2.4], 0x8a6240, 0, 1, 0);
  s.mesh(
    hut,
    new THREE.ConeGeometry(2.4, 1.3, 4).rotateY(Math.PI / 4),
    0x5a3b2a,
    0,
    2.5,
    0,
  );
  s.box(hut, [0.8, 0.7, 0.1], glow(0xffc86b, 1.4), 0.5, 1.2, 1.2);
  s.box(hut, [0.6, 1.2, 0.1], 0x4a2f20, -0.7, 0.7, 1.2);
  const lamp = new THREE.PointLight(0xffb55e, 14, 9);
  s.add(hut, lamp, 0.4, 1.6, 2.2);
  s.person(s.scene, 0x2f7a4f, 8.8, 0, 2.8);
  s.person(s.scene, 0xe4872e, 9.7, 0, 3.5);
  s.tag(
    s.board(
      s.scene,
      ["BÁO CHÁY KHI", "NHIỆT > 45 °C", "VÀ KHÓI ≥ 300 ppm"],
      6.6,
      0,
      6,
      0.35,
    ),
    "rule",
    3.7,
  );

  const heat = new THREE.Group();
  s.scene.add(heat);
  const heads: THREE.MeshStandardMaterial[] = [];
  SENSORS.forEach((sensor, index) => {
    const [x, z] = SPOTS[index];
    const tower = s.group(s.scene, x, 0, z);
    for (let leg = 0; leg < 3; leg++) {
      const angle = (leg * Math.PI * 2) / 3;
      const pole = s.cyl(
        tower,
        [0.06, 0.08, 2.5, 6],
        0xcfd8e3,
        Math.cos(angle) * 0.32,
        1.2,
        Math.sin(angle) * 0.32,
      );
      pole.rotation.set(Math.sin(angle) * -0.22, 0, Math.cos(angle) * 0.22);
    }
    s.cyl(tower, [0.42, 0.42, 0.16, 8], 0xe4572e, 0, 2.4, 0);
    s.box(tower, [0.7, 0.55, 0.6], 0xf6efe2, 0, 2.75, 0);
    const panel = s.box(tower, [0.9, 0.06, 0.6], 0x284b8e, 0, 3.15, -0.1);
    panel.rotation.x = 0.35;
    const lost = sensor.heat === -1;
    const head = glow(lost ? 0x8892a0 : 0x7dffb2, lost ? 0.1 : 1.2);
    heads.push(head);
    s.ball(tower, 0.16, head, 0, 2.75, 0.36);
    const name = s.group(tower, 0, 1.55, 0.5);
    name.rotation.y = 0.45;
    s.sign(name, [sensor.id], 0.95, 0.6, 0, 0, 0, "#e4572e", "#ffffff");
    s.tag(tower, sensor.id, 3.9);
    // Lượng cụm khói theo đúng số đo ppm.
    s.smoke(
      s.scene,
      Math.round(sensor.smoke / 30),
      x + 0.6,
      0.3,
      z - 0.9,
      0xaeb7c4,
      4.4,
      0.34,
    );
    const k = THREE.MathUtils.clamp((sensor.heat - 34) / 20, 0, 1);
    const spot = s.mesh(
      heat,
      new THREE.CircleGeometry(2.2, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: lost
          ? new THREE.Color(0x6b7482)
          : new THREE.Color().setHSL(0.62 * (1 - k), 0.95, 0.5),
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      }),
      x,
      0.32,
      z,
    );
    spot.castShadow = false;
  });
  heat.visible = false;

  const flies = Array.from({ length: 26 }, (_, i) =>
    s.ball(
      s.scene,
      0.05,
      new THREE.MeshBasicMaterial({ color: 0xe9ff8f }),
      (noise(i) - 0.5) * 16,
      1,
      (noise(i + 40) - 0.5) * 14,
      0,
    ),
  );
  s.frame((time) => {
    flies.forEach((fly, i) => {
      fly.position.x += Math.sin(time * 0.7 + i) * 0.006;
      fly.position.y = 0.8 + Math.sin(time * 0.9 + i * 2) * 0.5;
    });
    heads.forEach((head, i) => {
      if (SENSORS[i].heat !== -1)
        head.emissiveIntensity = 0.8 + Math.sin(time * 3 + i) * 0.5;
    });
  });
  return {
    set([on]) {
      heat.visible = on > 0;
    },
    select: s.select,
    resetView: s.resetView,
    dispose: s.dispose,
  };
};
