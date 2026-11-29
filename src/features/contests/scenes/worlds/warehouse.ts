import * as THREE from "three";
import type { CreateWorld } from "../scene-info";
import { createStage, flat, glow, noise, toward } from "../stage3d";
import { CRATES, ROBOTS, segment, TRUCK_LIMIT } from "./warehouse-info";

export const createWorld: CreateWorld = (host, options) => {
  const s = createStage(
    host,
    options,
    {
      sky: ["#0f1f3d", "#2a4a78", "#f0a66b"],
      fog: [0xa8799a, 36, 85],
      hemi: [0xcfdcff, 0x8a6a4a, 1.6],
      sun: [0xffd2a0, 2.6, [12, 15, 12]],
    },
    [8.5, 11, 20],
    [0, 1.8, -1],
    [6, 34],
  );
  s.mesh(
    s.scene,
    new THREE.CircleGeometry(80, 40).rotateX(-Math.PI / 2),
    0xd9b88a,
    0,
    -0.2,
    0,
  );
  s.box(s.scene, [26, 0.3, 15], 0xc7ccd1, 0, -0.1, 0);
  for (let x = -12; x <= 12; x += 4)
    s.box(s.scene, [0.06, 0.02, 15], 0xaeb5bb, x, 0.07, 0).castShadow = false;
  // Kim tự tháp kệ hàng nhiều tầng.
  for (let row = 0; row < 5; row++) {
    const width = 17 - row * 3.2;
    const y = row * 1.5;
    const z = -5.4 - row * 0.5;
    s.box(s.scene, [width, 0.16, 2], 0x1f4b9e, 0, y + 0.08, z);
    for (const side of [-1, 1])
      for (const deep of [-0.9, 0.9])
        s.box(
          s.scene,
          [0.14, 1.5, 0.14],
          0xe4872e,
          (side * width) / 2,
          y + 0.75,
          z + deep,
        );
    for (const [tone, color] of [0xc79a6b, 0xb5834f, 0xdfe9f2].entries())
      s.many(
        s.scene,
        new THREE.BoxGeometry(0.95, 0.85, 1.1),
        color,
        Array.from({ length: Math.floor(width / 1.15) }, (_, i) => i)
          .filter((i) => Math.floor(noise(i + row * 31) * 3) === tone)
          .map((i) => [
            -width / 2 + 0.75 + i * 1.15,
            y + 0.6,
            z + 0.2,
            0.88 + noise(i + 4) * 0.14,
          ]),
      );
  }
  s.mesh(
    s.scene,
    new THREE.ConeGeometry(1.5, 1.6, 4).rotateY(Math.PI / 4),
    glow(0xe0b04a, 0.35),
    0,
    8.6,
    -7.6,
  );
  const cross = s.group(s.scene, 0, 7.1, -6.3);
  s.box(cross, [0.3, 1, 0.12], glow(0xff4b3a, 0.8));
  s.box(cross, [1, 0.3, 0.12], glow(0xff4b3a, 0.8));
  for (const [x, z, size] of [
    [-27, -34, 12],
    [26, -38, 15],
    [-6, -48, 10],
  ])
    s.mesh(
      s.scene,
      new THREE.ConeGeometry(size, size * 0.85, 4),
      0xc9976a,
      x,
      size * 0.35,
      z,
    );

  // Băng chuyền và 8 thùng, thùng nặng hơn thì cao hơn.
  const belt = s.group(s.scene, -2.6, 0, -0.6);
  s.box(belt, [14, 0.3, 1.9], 0x33424f, 0, 0.75, 0);
  s.box(belt, [14, 0.06, 1.6], 0x20262c, 0, 0.93, 0);
  for (const z of [-0.95, 0.95])
    s.box(belt, [14, 0.16, 0.1], 0xf2b134, 0, 0.98, z);
  for (let x = -6.4; x <= 6.4; x += 3.2)
    for (const z of [-0.7, 0.7])
      s.box(belt, [0.2, 0.8, 0.2], 0x5c6b7a, x, 0.35, z);
  s.tag(belt, "belt", 4.2);
  const crates = CRATES.map((kg, index) => {
    const tall = 0.6 + kg * 0.14;
    const crate = s.group(s.scene, -8.7 + index * 1.72, 0.96, -0.6);
    const paint = flat(0xc79a6b, {
      emissive: 0x0a5fd0,
      emissiveIntensity: 0,
    });
    s.box(crate, [1.3, tall, 1.2], paint, 0, tall / 2, 0);
    s.box(crate, [1.34, 0.1, 1.24], 0x8a6240, 0, tall * 0.85, 0);
    s.box(crate, [1.34, 0.1, 1.24], 0x8a6240, 0, tall * 0.15, 0);
    s.sign(crate, [String(kg)], 1.05, 0.62, 0, tall / 2, 0.63);
    return { crate, paint };
  });

  // Xe tải: càng nặng càng lún, quá tải thì đèn đỏ.
  const truck = s.group(s.scene, 8.2, 0, 0.6);
  const body = s.group(truck);
  s.box(body, [3.6, 2, 2.2], 0xf6efe2, -0.4, 1.8, 0);
  s.box(body, [1.4, 1.5, 2.1], 0x1f6fd1, 2.1, 1.45, 0);
  s.box(body, [0.1, 0.65, 1.7], 0x9fdcf5, 2.82, 1.75, 0);
  s.box(body, [5.2, 0.25, 2], 0x33424f, 0.2, 0.7, 0);
  s.sign(body, ["THUỐC", `TẢI ${TRUCK_LIMIT}`], 2.2, 1.1, -0.4, 1.9, 1.12);
  for (const x of [-1.4, 0.2, 2])
    for (const z of [-0.95, 0.95])
      s.cyl(truck, [0.48, 0.48, 0.35, 16], 0x20262c, x, 0.48, z).rotation.x =
        Math.PI / 2;
  const lamp = glow(0x6dffb0, 0.8);
  s.ball(body, 0.2, lamp, 2.1, 2.35, 0, 2);
  s.tag(truck, "truck", 4);

  // Ba robot đóng gói với ba nhịp khác nhau.
  const robots = ROBOTS.map((pace, index) => {
    const robot = s.group(s.scene, -7 + index * 4.6, 0, 4);
    s.cyl(robot, [0.55, 0.7, 0.4, 12], 0x33424f, 0, 0.25, 0);
    const color = [0xe4572e, 0xf2b134, 0x8e5bb5][index];
    s.cyl(robot, [0.2, 0.28, 1.1, 10], color, 0, 0.95, 0);
    const arm = s.group(robot, 0, 1.5, 0);
    s.ball(arm, 0.25, 0xdfe5ea, 0, 0, 0, 2);
    s.box(arm, [1.1, 0.2, 0.22], color, 0.55, 0, 0);
    s.box(arm, [0.12, 0.45, 0.3], 0x33424f, 1.1, -0.2, 0);
    s.sign(robot, [`${pace} giây/hộp`], 2.3, 0.65, 0, 0.45, 0.85);
    const packs = Array.from({ length: Math.floor(24 / pace) }, (_, n) => {
      const pack = s.box(
        robot,
        [0.4, 0.34, 0.4],
        0xffffff,
        1.5 + (n % 2) * 0.46,
        0.22 + Math.floor(n / 2) * 0.36,
        0,
      );
      s.box(pack, [0.42, 0.08, 0.1], 0xe4572e);
      pack.visible = false;
      return pack;
    });
    s.tag(robot, `r${index + 1}`, 2.8);
    return { arm, packs, pace };
  });
  s.clouds(0xffd9c2, [
    [-22, 16, -36],
    [10, 19, -42],
  ]);

  let picked = segment([1, 1]);
  let seconds = 0;
  s.frame((time, dt) => {
    crates.forEach(({ crate, paint }, index) => {
      const on = index + 1 >= picked.from && index + 1 <= picked.to;
      crate.position.y = toward(crate.position.y, on ? 1.9 : 0.96, dt, 5);
      paint.emissiveIntensity = toward(
        paint.emissiveIntensity,
        on ? 0.7 : 0,
        dt,
        5,
      );
    });
    const over = picked.kg > TRUCK_LIMIT;
    body.position.y = toward(
      body.position.y,
      -Math.min(picked.kg, 24) * 0.013,
      dt,
      4,
    );
    lamp.color.set(over ? 0xff4b3a : 0x6dffb0);
    lamp.emissive.set(over ? 0xff4b3a : 0x6dffb0);
    for (const { arm, packs, pace } of robots) {
      arm.rotation.y = Math.sin((time * 5) / pace) * 0.9;
      packs.forEach((pack, n) => {
        pack.visible = n < Math.floor(seconds / pace);
      });
    }
  });
  return {
    set(values) {
      picked = segment(values);
      seconds = values[2];
    },
    select: s.select,
    resetView: s.resetView,
    dispose: s.dispose,
  };
};
