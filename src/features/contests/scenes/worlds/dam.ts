import * as THREE from "three";
import type { CreateWorld } from "../scene-info";
import { createStage, flat, glow, noise, toward } from "../stage3d";
import { INFLOW } from "./dam-info";

const height = (level: number) => (level - 75) * 0.17;

export const createWorld: CreateWorld = (host, options) => {
  const s = createStage(
    host,
    options,
    {
      sky: ["#4d6b8f", "#7e9ab3", "#c9d6dc"],
      fog: [0xb9c8d0, 34, 80],
      hemi: [0xdcecff, 0x4d5f4a, 1.7],
      sun: [0xfff2dc, 2.4, [10, 20, 14]],
    },
    [13.5, 12.5, 19],
    [0, 2.6, -2],
    [8, 36],
  );
  // Thân đập cong, ba cửa xả.
  const wall = flat(0xc4c9cc);
  for (let i = -9; i <= 9; i++) {
    const angle = i * 0.085;
    const piece = s.group(
      s.scene,
      Math.sin(angle) * 13,
      0,
      13 - Math.cos(angle) * 13 - 1.5,
    );
    piece.rotation.y = -angle;
    const gate = i === -4 || i === 0 || i === 4;
    s.box(piece, [1.2, gate ? 2.3 : 6, 1.6], wall, 0, gate ? 1.15 : 3, 0);
    if (gate) s.box(piece, [1.2, 1.8, 1.6], wall, 0, 5.1, 0);
    s.box(piece, [1.2, 0.18, 2], 0x8f979c, 0, 6.05, 0);
    s.box(piece, [1.2, 0.3, 0.1], 0xf2f2f2, 0, 6.35, 0.9);
    if (i % 3 === 0) s.box(piece, [0.35, 5.6, 0.7], 0xb2b8bc, 0.6, 2.8, 1);
    if (gate) s.box(piece, [0.7, 0.9, 0.9], 0xe4572e, 0, 6.6, 0);
  }
  const gates = [-4, 0, 4].map((i) => {
    const angle = i * 0.085;
    const spot = s.group(
      s.scene,
      Math.sin(angle) * 13,
      0,
      13 - Math.cos(angle) * 13 - 1.5,
    );
    spot.rotation.y = -angle;
    const door = s.box(spot, [1.15, 1.95, 0.25], 0x33567a, 0, 3.25, 0.2);
    const flow = s.group(spot);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.7, 0.3),
      new THREE.Vector3(0, 2.6, 1.5),
      new THREE.Vector3(0, 1.6, 2.8),
      new THREE.Vector3(0, 0, 3.7),
    ]);
    s.mesh(
      flow,
      new THREE.TubeGeometry(curve, 18, 0.5, 8),
      flat(0xbfe6ff, { transparent: true, opacity: 0.85 }),
    );
    const foam = Array.from({ length: 9 }, (_, n) =>
      s.ball(
        flow,
        0.4,
        0xffffff,
        (noise(n + i) - 0.5) * 1.8,
        0.2,
        3.6 + noise(n + 9) * 1.2,
      ),
    );
    flow.visible = false;
    return { door, flow, foam };
  });

  // Hồ chứa phía sau, sông phía trước.
  const lake = s.water(s.scene, 34, 40, 0x2b7fae, 0.06, 50);
  lake.position.set(0, height(82), -21.4);
  const river = s.water(s.scene, 14, 34, 0x3a97c4, 0.06, 30);
  river.position.set(0, 0.1, 16.5);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const size = 5 + noise(i + side * 7) * 5;
      s.mesh(
        s.scene,
        new THREE.ConeGeometry(size, size * 1.5, 6),
        i % 2 ? 0x5f8a58 : 0x6f9763,
        side * (14.5 + noise(i + 30) * 5 + (i > 3 ? 0 : 1.5)),
        size * 0.45 - 0.5,
        12 - i * 5,
      ).rotation.y = i;
    }
    s.box(s.scene, [12, 1.2, 34], 0x7aa066, side * 12.6, -0.25, 17);
  }
  for (let i = 0; i < 6; i++)
    s.mesh(
      s.scene,
      new THREE.ConeGeometry(8 + noise(i) * 5, 12 + noise(i + 5) * 8, 6),
      0x8da3a0,
      -25 + i * 10,
      3,
      -44,
    );
  s.pines(
    s.scene,
    Array.from({ length: 46 }, (_, i) => [
      (i % 2 ? 1 : -1) * (7.6 + noise(i) * 4.5),
      0.3,
      3.5 + noise(i + 60) * 14,
      0.5 + noise(i + 20) * 0.5,
    ]),
    0x3f7a50,
  );
  // Làng ven sông: lý do phải tính cho đúng.
  for (let i = 0; i < 6; i++) {
    const house = s.group(
      s.scene,
      (i % 2 ? 1 : -1) * (7.5 + noise(i) * 1.2),
      0.35,
      9 + i * 1.3,
    );
    s.box(house, [1.3, 0.9, 1.2], 0xf6efe2, 0, 0.45, 0);
    s.mesh(
      house,
      new THREE.ConeGeometry(1.15, 0.8, 4).rotateY(Math.PI / 4),
      i % 2 ? 0xc9523a : 0xb5683a,
      0,
      1.3,
      0,
    );
  }
  // Thước nước ngay bờ hồ.
  const ruler = s.group(s.scene, 2.4, 0, 0.45);
  for (let mark = 75; mark < 110; mark += 5) {
    s.box(
      ruler,
      [0.4, 0.17 * 5, 0.3],
      mark % 10 ? 0xffffff : 0xe4572e,
      0,
      height(mark) + 0.42,
      0,
    );
    if (mark >= 80)
      s.sign(
        ruler,
        [String(mark)],
        0.95,
        0.5,
        0.75,
        height(mark),
        0.1,
        "#ffffff",
        mark >= 95 ? "#b5382a" : "#1f4b9e",
      );
  }
  const danger = s.box(
    s.scene,
    [25, 0.1, 0.08],
    glow(0xff4b3a, 1),
    0,
    height(95),
    -6.4,
  );
  danger.castShadow = false;

  const buoys = INFLOW.map((_, index) => {
    const buoy = s.group(
      s.scene,
      -7.6 + (index % 4) * 4.2 + (index > 3 ? 1.6 : 0),
      0,
      index > 3 ? -12.5 : -8.6,
    );
    s.cyl(buoy, [0.5, 0.6, 0.5, 10], 0xf2b134, 0, 0.1, 0);
    s.cyl(buoy, [0.06, 0.06, 1, 6], 0x33424f, 0, 0.7, 0);
    s.sign(
      buoy,
      [`GIỜ ${index + 1}`],
      1.7,
      0.75,
      0,
      1.5,
      0,
      "#1f4b9e",
      "#ffffff",
    );
    s.tag(buoy, `g${index + 1}`, 2.6);
    return buoy;
  });
  s.tag(
    s.board(
      s.scene,
      ["BAN ĐẦU 82 m", "TRÊN 95 m SAU XẢ:", "HÚ CÒI SƠ TÁN"],
      6.4,
      0.35,
      4.2,
      0.45,
    ),
    "rule",
    3.7,
  );
  const siren = glow(0xff4b3a, 0.1);
  const tower = s.group(s.scene, -6.9, 0.3, 4.6);
  s.cyl(tower, [0.15, 0.25, 4.6, 8], 0xdfe5ea, 0, 2.3, 0);
  s.ball(tower, 0.42, siren, 0, 4.8, 0, 2);
  s.clouds(0xeef2f5, [
    [-18, 17, -34],
    [12, 19, -38],
  ]);

  const marker = s.group(ruler, -0.5, height(82), 0.1);
  s.mesh(
    marker,
    new THREE.ConeGeometry(0.22, 0.5, 8).rotateZ(-Math.PI / 2),
    glow(0x1f9bff, 0.8),
  );
  let goal = 82;
  let level = 82;
  s.frame((time, dt) => {
    level = toward(level, goal, dt, 3);
    lake.position.y = height(level);
    marker.position.y = height(level);
    buoys.forEach((buoy, i) => {
      buoy.position.y = height(level) + Math.sin(time * 1.3 + i) * 0.06;
      buoy.rotation.z = Math.sin(time + i) * 0.05;
    });
    const open = level > 90.01;
    for (const { door, flow, foam } of gates) {
      door.position.y = toward(door.position.y, open ? 5.1 : 3.25, dt, 3);
      flow.visible = open;
      foam.forEach((ball, i) => {
        ball.scale.setScalar(0.6 + Math.abs(Math.sin(time * 5 + i)) * 0.7);
      });
    }
    siren.emissiveIntensity = level > 95.01 ? 1 + Math.sin(time * 9) : 0.1;
  });
  return {
    set([value]) {
      goal = value;
    },
    select: s.select,
    resetView: s.resetView,
    dispose: s.dispose,
  };
};
