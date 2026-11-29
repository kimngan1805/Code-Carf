import * as THREE from "three";
import type { CreateWorld } from "../scene-info";
import { createStage, flat, glow, toward, type Vec } from "../stage3d";

const doorX = (index: number) => -8 + index * 4;

export const createWorld: CreateWorld = (host, options) => {
  const home: Vec = [-12.5, 10, 20];
  const look: Vec = [-0.6, 1.6, 0];
  const s = createStage(
    host,
    options,
    {
      sky: ["#1a1440", "#3b2a63", "#8c5a7c"],
      fog: [0x5b4066, 30, 75],
      hemi: [0xcfc0ff, 0x6a4f4a, 2.1],
      sun: [0xffd9b0, 1.9, [-10, 18, 14]],
    },
    home,
    look,
    [4, 32],
  );
  s.mesh(
    s.scene,
    new THREE.CircleGeometry(60, 40).rotateX(-Math.PI / 2),
    0x66806a,
    0,
    -0.9,
    0,
  );
  s.box(s.scene, [26, 0.5, 9.5], 0x9c8b76, 1, -0.65, -0.4);
  s.box(s.scene, [24, 0.4, 7.5], 0xb8a68d, 1, -0.2, -0.4);
  for (let x = -10; x <= 12; x += 1.5)
    for (const z of [0.2, 1.6, 3])
      s.box(
        s.scene,
        [1.4, 0.06, 1.3],
        (x * 2 + z) % 2 > 1 ? 0xcbb99d : 0xc2ae90,
        x,
        0.02,
        z - 2,
      ).castShadow = false;
  // Tường sau, cột đỏ và mái ngói.
  s.box(s.scene, [23, 4, 0.5], 0xd9c3a0, 1, 2, -3.6);
  s.box(s.scene, [23, 0.5, 0.6], 0x8c2f2a, 1, 0.3, -3.5);
  for (let x = -10; x <= 12; x += 4) {
    s.cyl(s.scene, [0.3, 0.34, 4, 10], 0xa8362d, x, 2, -3);
    s.cyl(s.scene, [0.42, 0.42, 0.3, 10], 0xe0b04a, x, 4.1, -3);
  }
  const roof = s.group(s.scene, 1, 4.5, -3.6);
  const slope = s.box(roof, [25, 0.28, 2.6], 0x7c3a36, 0, 0.35, 0.7);
  slope.rotation.x = 0.45;
  const back = s.box(roof, [25, 0.28, 2.6], 0x7c3a36, 0, 0.35, -1.5);
  back.rotation.x = -0.45;
  s.box(roof, [25.6, 0.3, 0.4], 0xe0b04a, 0, 1, -0.4);
  for (const x of [-12.8, 12.8])
    s.mesh(roof, new THREE.ConeGeometry(0.3, 1.3, 6), 0xe0b04a, x, 1.5, -0.4);
  const lanterns = [-8, -4, 0, 4, 8, 12].map((x) => {
    const lamp = glow(0xff9a4a, 1.5);
    s.cyl(s.scene, [0.03, 0.03, 0.7, 5], 0x33241c, x - 2, 3.8, -1.9);
    s.ball(s.scene, 0.3, lamp, x - 2, 3.3, -1.9, 2);
    if (x % 8 === 0) {
      const light = new THREE.PointLight(0xffa45c, 22, 10);
      s.add(s.scene, light, x - 2, 3, -0.6);
    }
    return lamp;
  });

  // Năm lớp cửa trượt, mỗi cửa có một bảng số.
  const doors = [0, 1, 2, 3, 4].map((index) => {
    const x = doorX(index);
    const gate = s.group(s.scene, x, 0, -0.6);
    for (const z of [-1.9, 1.9]) {
      s.box(gate, [0.55, 3.4, 0.55], 0x8d7b66, 0, 1.7, z);
      s.box(gate, [0.7, 0.2, 0.7], 0xe0b04a, 0, 3.4, z);
    }
    s.box(gate, [0.6, 0.45, 4.6], 0x8c2f2a, 0, 3.7, 0);
    const leaves = [-0.82, 0.82].map((z) =>
      s.box(
        gate,
        [0.18, 3, 1.62],
        flat(0x7a5230, { metalness: 0.2 }),
        0,
        1.5,
        z,
      ),
    );
    for (const leaf of leaves) {
      s.box(leaf, [0.24, 0.12, 1.5], 0xe0b04a, 0, 0.9, 0);
      s.box(leaf, [0.24, 0.12, 1.5], 0xe0b04a, 0, -0.9, 0);
    }
    const name = s.group(gate, -0.32, 3.72, 0);
    name.rotation.y = -Math.PI / 2;
    s.sign(
      name,
      [`CỬA ${index + 1}`],
      1.5,
      0.42,
      0,
      0,
      0,
      "#8c2f2a",
      "#ffe3a1",
    );
    return leaves;
  });

  // Thiết bị đặt trước từng cửa.
  const place = (index: number) => s.group(s.scene, doorX(index) - 1.4, 0, 2.1);
  const reader = place(0);
  s.box(reader, [0.5, 1.2, 0.5], 0x33424f, 0, 0.6, 0);
  s.box(reader, [0.9, 0.7, 0.2], 0x1c2730, 0, 1.45, 0);
  s.sign(reader, ["QUẸT THẺ"], 0.8, 0.5, 0, 1.5, 0.11, "#0c3b2a", "#6dffb0");
  const card = s.box(reader, [0.55, 0.36, 0.03], 0x3f8fe0, 0.5, 1, 0.3);

  const roster = place(1);
  s.box(roster, [0.1, 1.2, 0.1], 0x6b4a30, -0.8, 0.6, 0);
  s.box(roster, [0.1, 1.2, 0.1], 0x6b4a30, 0.8, 0.6, 0);
  s.box(roster, [2, 1.2, 0.1], 0x6b4a30, 0, 1.6, 0);
  s.sign(
    roster,
    ["CA TRỰC", "0–480", "450–900", "1000–1440"],
    1.85,
    1.05,
    0,
    1.6,
    0.07,
  );

  const glassCase = place(2);
  s.box(glassCase, [1.3, 0.8, 1], 0x8c2f2a, 0, 0.4, 0);
  const glass = s.box(
    glassCase,
    [1.2, 1.3, 0.9],
    flat(0xbfe9ff, { transparent: true, opacity: 0.28 }),
    0,
    1.45,
    0,
  );
  glass.castShadow = false;
  const vase = s.mesh(
    glassCase,
    new THREE.LatheGeometry(
      [
        [0.01, 0],
        [0.22, 0],
        [0.32, 0.3],
        [0.3, 0.5],
        [0.13, 0.7],
        [0.2, 0.9],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      14,
    ),
    flat(0x3f78c9, { side: THREE.DoubleSide }),
    0,
    0.85,
    0,
  );
  s.sign(glassCase, ["18–22 °C"], 0.9, 0.34, 0, 0.45, 0.52);

  const turnstile = place(3);
  s.cyl(turnstile, [1, 1, 0.12, 20], 0x5c6b7a, 0, 0.06, 0);
  s.cyl(turnstile, [0.1, 0.1, 1.9, 8], 0xdfe5ea, 0, 1, 0);
  const wings = s.group(turnstile, 0, 1, 0);
  for (let i = 0; i < 4; i++) {
    const wing = s.group(wings);
    wing.rotation.y = (i * Math.PI) / 2;
    s.box(
      wing,
      [0.85, 1.5, 0.05],
      flat(0x9fdcf5, { transparent: true, opacity: 0.6 }),
      0.48,
      0,
      0,
    );
  }

  const safe = place(4);
  s.box(safe, [1.5, 1.6, 1.2], 0x2f3d4a, 0, 0.8, 0);
  s.box(safe, [1.3, 1.4, 0.1], 0x445566, 0, 0.8, 0.6);
  const dial = s.group(safe, 0, 0.85, 0.68);
  s.cyl(dial, [0.42, 0.42, 0.1, 24], 0xe0b04a).rotation.x = Math.PI / 2;
  for (let i = 0; i < 20; i++) {
    const angle = (i * Math.PI) / 10;
    s.box(
      dial,
      [0.03, 0.1, 0.03],
      0x33241c,
      Math.sin(angle) * 0.35,
      Math.cos(angle) * 0.35,
      0.06,
    ).rotation.z = -angle;
  }
  s.box(dial, [0.07, 0.3, 0.06], 0xffffff, 0, 0.12, 0.08);
  [reader, roster, glassCase, turnstile, safe].forEach((item, index) =>
    s.tag(item, `d${index + 1}`, 2.9),
  );
  // Kho báu sau lớp cửa cuối.
  const prize = s.group(s.scene, 11, 0, -0.6);
  s.cyl(prize, [0.9, 1.1, 0.8, 8], 0x9c8b76, 0, 0.4, 0);
  const gem = s.mesh(
    prize,
    new THREE.OctahedronGeometry(0.6),
    glow(0x6dd3ff, 0.8),
    0,
    1.8,
    0,
  );
  s.add(prize, new THREE.PointLight(0x7dd6ff, 24, 8), 0, 2.4, 0.4);

  const hero = s.person(s.scene, 0x1f6fd1, -11, 0, -0.6);
  s.pines(
    s.scene,
    Array.from({ length: 26 }, (_, i) => [
      -22 + i * 1.9,
      -0.9,
      -8 - (i % 4) * 1.8,
      1.1 + (i % 3) * 0.35,
    ]),
    0x2f5146,
  );

  let depth = 0;
  s.frame((time, dt) => {
    doors.forEach((leaves, index) => {
      const open = depth > index;
      leaves[0].position.z = toward(
        leaves[0].position.z,
        open ? -1.75 : -0.82,
        dt,
        3,
      );
      leaves[1].position.z = -leaves[0].position.z;
    });
    const goalX = depth ? doorX(depth - 1) + 1.6 : -11;
    const before = hero.position.x;
    hero.position.x = toward(before, goalX, dt, 1.8);
    hero.position.y =
      Math.abs(Math.sin(time * 9)) *
      Math.min(0.14, Math.abs(goalX - before) * 0.1);
    card.position.x = 0.5 + Math.sin(time * 1.6) * 0.2;
    wings.rotation.y = time * 0.5;
    dial.rotation.z = Math.sin(time * 0.6) * 2;
    vase.rotation.y = time * 0.4;
    gem.rotation.y = time;
    gem.position.y = 1.8 + Math.sin(time * 1.4) * 0.12;
    lanterns.forEach((lamp, i) => {
      lamp.emissiveIntensity = 1.3 + Math.sin(time * 2 + i) * 0.3;
    });
  });
  return {
    set([value]) {
      if (value === depth) return;
      depth = value;
      if (!value) s.focus(home, look);
      else {
        const x = doorX(value - 1);
        s.focus([x - 5.5, 4.4, 8.5], [x - 0.6, 1.4, 0.4]);
      }
    },
    select: s.select,
    resetView: s.resetView,
    dispose: s.dispose,
  };
};
