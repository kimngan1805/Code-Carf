import * as THREE from "three";
import type { CreateWorld } from "../scene-info";
import { createStage, flat, glow, label, noise, toward } from "../stage3d";

export const createWorld: CreateWorld = (host, options) => {
  const s = createStage(
    host,
    options,
    {
      sky: ["#4a90d9", "#9ccbf0", "#e9f3f7"],
      fog: [0xdbeaf2, 36, 80],
      hemi: [0xe6f3ff, 0x7d8c6a, 1.6],
      sun: [0xfff0d6, 3, [10, 17, 12]],
    },
    [8, 9.5, 19],
    [0, 1.9, -0.5],
    [6, 32],
  );
  s.mesh(
    s.scene,
    new THREE.CircleGeometry(70, 40).rotateX(-Math.PI / 2),
    0x86ad6c,
    0,
    -0.12,
    0,
  );
  // Quảng trường lát đá tròn, bồn cây và đài phun nước.
  s.cyl(s.scene, [12, 12.4, 0.24, 48], 0xd9cdb8, 0, -0.1, 0);
  for (const [inner, outer, color] of [
    [9.4, 9.8, 0xb59f82],
    [6, 6.3, 0xb59f82],
    [2.6, 2.9, 0xc2ae90],
  ])
    s.mesh(
      s.scene,
      new THREE.RingGeometry(inner, outer, 48).rotateX(-Math.PI / 2),
      color,
      0,
      0.04,
      0,
    ).castShadow = false;
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    if (Math.sin(angle) > 0.55) continue;
    const tree = s.group(
      s.scene,
      Math.cos(angle) * 11,
      0,
      Math.sin(angle) * 11,
    );
    s.cyl(tree, [0.12, 0.17, 1.2, 6], 0x7a5230, 0, 0.6, 0);
    s.ball(tree, 0.95, i % 2 ? 0x5f9a4f : 0x78b05c, 0, 1.8, 0);
    s.ball(tree, 0.6, 0x8cbf6a, 0.4, 2.3, 0.2);
  }
  for (let i = 0; i < 9; i++) {
    const tall = 3 + noise(i) * 5;
    s.box(
      s.scene,
      [3, tall, 3],
      [0xc9d6df, 0xe3d7c4, 0xbccbd6][i % 3],
      -24 + i * 6,
      tall / 2,
      -25 - noise(i + 3) * 6,
    );
  }
  const fountain = s.group(s.scene, 0, 0, 4.9);
  s.cyl(fountain, [1.7, 1.8, 0.45, 24], 0xc2ae90, 0, 0.2, 0);
  s.cyl(fountain, [1.5, 1.5, 0.1, 24], 0x55b4e0, 0, 0.41, 0);
  s.cyl(fountain, [0.2, 0.3, 1, 10], 0xd9cdb8, 0, 0.8, 0);
  const drops = Array.from({ length: 22 }, (_, i) =>
    s.ball(fountain, 0.09, 0xd6f1ff, 0, 1, 0, 0).translateX(i * 0.001),
  );

  // Khối hộp 2×3×4: mặt sơn màu, mặt đáy xám có chữ.
  const bottom = () => label(["KHÔNG SƠN"], "#8a9299", "#ffffff", 2);
  const boxBody = s.group(s.scene, -5, 0, -1.4);
  const boxLift = s.group(boxBody, 0, 2, 0);
  s.box(boxLift, [2, 4, 3], 0xe4572e);
  const boxFoot = s.mesh(
    boxLift,
    new THREE.PlaneGeometry(1.96, 2.96).rotateX(Math.PI / 2),
    bottom(),
    0,
    -2.01,
    0,
  );
  boxFoot.castShadow = false;
  s.box(boxBody, [2.5, 0.12, 3.5], 0x9c8b76, 0, 0.03, 0);

  const ballBody = s.group(s.scene, 0, 0, -2.6);
  for (const x of [-2.1, 2.1])
    s.cyl(ballBody, [0.13, 0.18, 5.4, 8], 0x4a5967, x, 2.7, 0);
  s.box(ballBody, [4.6, 0.26, 0.3], 0x4a5967, 0, 5.4, 0);
  s.cyl(ballBody, [0.03, 0.03, 1.3, 6], 0x33424f, 0, 4.7, 0);
  const ball = s.mesh(
    ballBody,
    new THREE.IcosahedronGeometry(1.5, 3),
    0x1f6fd1,
    0,
    2.6,
    0,
  );

  const tubeBody = s.group(s.scene, 5, 0, -1.4);
  const tubeLift = s.group(tubeBody, 0, 2.5, 0);
  s.cyl(tubeLift, [1, 1, 5, 28], 0x2a9d8f);
  s.mesh(
    tubeLift,
    new THREE.CircleGeometry(0.98, 28).rotateX(Math.PI / 2),
    bottom(),
    0,
    -2.51,
    0,
  ).castShadow = false;
  s.cyl(tubeBody, [1.35, 1.35, 0.12, 28], 0x9c8b76, 0, 0.03, 0);
  const measure = (
    parent: THREE.Object3D,
    text: string,
    x: number,
    y: number,
    z: number,
  ) => s.sign(parent, [text], 2, 0.66, x, y, z, "#ffffff", "#1b2733");
  measure(boxBody, "HOP 2 3 4", 0, 0.5, 2.1);
  measure(ballBody, "CAU 1.5", 0, 0.5, 1.2);
  measure(tubeBody, "TRU 1 5", 0, 0.5, 1.6);
  s.tag(boxBody, "box", 4.9);
  s.tag(ballBody, "ball", 6.2);
  s.tag(tubeBody, "tube", 5.9);

  // Quầy vé mái sọc và đoàn khách.
  const booth = s.group(s.scene, -7, 0, 4);
  booth.rotation.y = 0.5;
  s.box(booth, [2.6, 1.1, 1.6], 0x2a7d8f, 0, 0.55, 0);
  s.box(booth, [2.8, 0.12, 1.9], 0xb5683a, 0, 1.15, 0);
  for (const x of [-1.2, 1.2])
    s.box(booth, [0.12, 1.5, 0.12], 0xf6efe2, x, 1.9, 0.6);
  s.box(booth, [2.6, 1.4, 0.12], 0xe9dcc6, 0, 1.9, -0.7);
  for (let i = 0; i < 6; i++) {
    const stripe = s.box(
      booth,
      [0.5, 0.1, 2.3],
      i % 2 ? 0xffffff : 0xe4572e,
      -1.25 + i * 0.5,
      2.75,
      0.2,
    );
    stripe.rotation.x = 0.22;
  }
  s.sign(booth, ["QUẦY VÉ"], 1.9, 0.5, 0, 0.6, 0.82, "#1f4b9e", "#ffffff");
  s.person(booth, 0x1f6fd1, 0, 0.9, -0.3);
  s.tag(booth, "ticket", 3.6);
  const guests = Array.from({ length: 12 }, (_, i) =>
    s.person(
      s.scene,
      [0xe4572e, 0xf2b134, 0x2a9d8f, 0x8e5bb5, 0xd94f70][i % 5],
      -4.6 + (i % 4) * 0.85,
      0.03,
      3.4 + Math.floor(i / 4) * 0.85,
    ),
  );
  guests.forEach((guest, i) => guest.scale.setScalar(i % 3 ? 0.9 : 0.7));

  const paint = s.group(s.scene, 5.8, 0, 4);
  [0xe4572e, 0x1f6fd1, 0x2a9d8f].forEach((color, i) => {
    s.cyl(
      paint,
      [0.42, 0.42, 0.8, 16],
      0xdfe5ea,
      (i - 1) * 1,
      0.43,
      (i % 2) * 0.5,
    );
    s.cyl(
      paint,
      [0.36, 0.36, 0.06, 16],
      color,
      (i - 1) * 1,
      0.84,
      (i % 2) * 0.5,
    );
  });
  s.sign(paint, ["1 LÍT = 8 m²"], 1.8, 0.5, 0, 1.6, 0.2);
  s.box(paint, [0.08, 1.4, 0.08], 0x6b4a30, 0, 0.7, 0.1);
  s.tag(paint, "paint", 2.5);
  for (let i = 0; i < 18; i++) {
    const flag = s.mesh(
      s.scene,
      new THREE.ConeGeometry(0.26, 0.5, 3).rotateX(Math.PI),
      flat([0xe4572e, 0xf2b134, 0x1f6fd1][i % 3]),
      -8.5 + i,
      6.6 - Math.sin((i / 17) * Math.PI) * 0.9,
      -4.6,
    );
    flag.castShadow = false;
  }
  for (const x of [-8.7, 8.7]) {
    s.cyl(s.scene, [0.08, 0.1, 6.8, 8], 0x4a5967, x, 3.4, -4.6);
    s.ball(s.scene, 0.16, glow(0xe0b04a, 0.3), x, 6.9, -4.6, 2);
  }
  s.clouds(0xffffff, [
    [-20, 15, -36],
    [6, 18, -40],
    [26, 14, -34],
  ]);

  let goal = 0;
  let lift = 0;
  s.frame((time, dt) => {
    lift = toward(lift, goal, dt, 3);
    boxLift.position.y = 2 + lift * 2;
    boxLift.rotation.x = -lift * 1.3;
    tubeLift.position.y = 2.5 + lift * 2;
    tubeLift.rotation.x = -lift * 1.3;
    ball.position.y = 2.6 + lift * 0.3;
    ball.rotation.y = time * 0.3;
    drops.forEach((drop, i) => {
      const k = (i / drops.length + time * 0.5) % 1;
      const angle = i * 2.4;
      drop.position.set(
        Math.cos(angle) * k * 1.1,
        1.2 + Math.sin(k * Math.PI) * 1.5 - k * 0.8,
        Math.sin(angle) * k * 1.1,
      );
    });
    guests.forEach((guest, i) => {
      guest.rotation.y = Math.sin(time * 0.6 + i) * 0.5;
      guest.position.y = 0.03 + Math.abs(Math.sin(time * 1.6 + i)) * 0.04;
    });
  });
  return {
    set([value]) {
      goal = value / 10;
    },
    select: s.select,
    resetView: s.resetView,
    dispose: s.dispose,
  };
};
