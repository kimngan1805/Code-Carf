import * as THREE from "three";
import type { CreateWorld } from "../scene-info";
import { createStage, flat, glow, noise, toward } from "../stage3d";
import { lavaTimes, MAP } from "./volcano-info";

const SIZE = 2.1;
const spot = (r: number, c: number) =>
  [(c - 2.5) * SIZE, (r - 2) * SIZE] as const;

export const createWorld: CreateWorld = (host, options) => {
  const s = createStage(
    host,
    options,
    {
      sky: ["#1d1626", "#5a2630", "#e8703a"],
      fog: [0x8a4636, 32, 78],
      hemi: [0xffd9c2, 0x4a4f6a, 1.6],
      sun: [0xffc490, 2.5, [10, 17, 12]],
    },
    [6.8, 14.5, 18.6],
    [-0.5, 0.8, 0.4],
    [7, 34],
  );
  s.water(s.scene, 130, 130, 0x2f7aa8, 0.12, 70).position.y = -0.7;
  s.mesh(
    s.scene,
    new THREE.CylinderGeometry(9.2, 11, 1.2, 11),
    0xd9b97e,
    -0.6,
    -0.75,
    0,
  );
  const times = lavaTimes(MAP);
  const height = (r: number, c: number) =>
    0.5 + Math.max(0, 4 - Math.hypot(r - 4, c)) * 0.1 + noise(r * 9 + c) * 0.16;
  const lavas: { tile: THREE.Mesh; at: number }[] = [];
  const hot = glow(0xd42a00, 0.7);
  hot.color.set(0xff4a12);
  MAP.forEach((row, r) =>
    [...row].forEach((char, c) => {
      const [x, z] = spot(r, c);
      const top = height(r, c);
      s.box(
        s.scene,
        [SIZE - 0.08, top + 0.8, SIZE - 0.08],
        char === "#" ? 0x6b5a50 : (r + c) % 2 ? 0x77a35a : 0x86b066,
        x,
        (top - 0.8) / 2,
        z,
      );
      if (char === "#") {
        for (let i = 0; i < 4; i++)
          s.mesh(
            s.scene,
            new THREE.DodecahedronGeometry(0.55 + noise(i + c) * 0.3, 0),
            i % 2 ? 0x7d6b60 : 0x5f5048,
            x + (i % 2 ? 0.42 : -0.42),
            top + 0.4 + noise(i) * 0.35,
            z + (i > 1 ? 0.42 : -0.42),
          ).rotation.y = i * 2;
        return;
      }
      const tile = s.box(
        s.scene,
        [SIZE - 0.04, 0.22, SIZE - 0.04],
        hot,
        x,
        top + 0.06,
        z,
      );
      tile.castShadow = false;
      tile.scale.setScalar(0.001);
      lavas.push({ tile, at: times[r][c] });
      if (char === "." && noise(r * 7 + c * 3) > 0.45)
        s.pines(
          s.scene,
          [
            [x - 0.65, top, z - 0.6, 0.36, 0],
            [x + 0.7, top, z + 0.55, 0.28, 1],
          ],
          0x3f7a45,
        );
    }),
  );

  // Núi lửa ở góc có ô L.
  const [lx, lz] = spot(4, 0);
  const volcano = s.group(s.scene, lx - 1.6, 0, lz + 1.4);
  s.cyl(volcano, [0.95, 3.1, 4.4, 9], 0x4d3a38, 0, 1.8, 0);
  s.cyl(volcano, [1.02, 1.3, 0.5, 9], 0x3b2b2a, 0, 3.9, 0);
  s.cyl(volcano, [0.8, 0.8, 0.16, 12], hot, 0, 4.12, 0);
  for (const angle of [0.5, 1.2, 2.4]) {
    const stream = s.box(
      volcano,
      [0.36, 0.12, 4.4],
      hot,
      Math.cos(angle) * 1.95,
      2,
      -Math.sin(angle) * 1.95,
    );
    stream.lookAt(
      volcano.position.x,
      stream.position.y + 4,
      volcano.position.z,
    );
  }
  s.add(volcano, new THREE.PointLight(0xff6a2a, 90, 14), 0, 5.4, 0);
  s.smoke(volcano, 16, 0, 4.4, 0, 0x4a4048, 7, 0.6);
  s.tag(volcano, "lava", 6);
  const sparks = Array.from({ length: 14 }, () =>
    s.ball(volcano, 0.09, hot, 0, 4, 0, 0),
  );

  const [vx, vz] = spot(0, 0);
  const village = s.group(s.scene, vx, height(0, 0), vz);
  [
    [-0.45, -0.4],
    [0.5, -0.45],
    [-0.5, 0.45],
  ].forEach(([x, z], i) => {
    s.box(village, [0.65, 0.5, 0.6], 0xf6efe2, x, 0.25, z);
    s.mesh(
      village,
      new THREE.ConeGeometry(0.58, 0.45, 4).rotateY(Math.PI / 4),
      i % 2 ? 0xe4572e : 0xb5483a,
      x,
      0.72,
      z,
    );
  });
  const folk = [0xf2b134, 0x1f6fd1, 0xd94f70].map((color, i) => {
    const one = s.person(village, color, 0.25 + i * 0.25, 0, 0.25 + i * 0.22);
    one.scale.setScalar(0.55);
    return one;
  });
  s.sign(village, ["S · LÀNG"], 2.3, 0.7, 0, 1.8, 0, "#fff7e6", "#1f4b9e");
  s.tag(village, "village", 2.5);

  const [tx, tz] = spot(2, 5);
  s.box(s.scene, [1.8, 0.14, 0.9], 0x8a6240, tx + 1.8, 0.5, tz);
  const ship = s.group(s.scene, tx + 3.9, -0.3, tz);
  ship.rotation.y = -Math.PI / 2;
  const hull = new THREE.Shape();
  hull.moveTo(-1.6, -0.7);
  hull.lineTo(1.2, -0.7);
  hull.quadraticCurveTo(2.1, -0.4, 2.5, 0);
  hull.quadraticCurveTo(2.1, 0.4, 1.2, 0.7);
  hull.lineTo(-1.6, 0.7);
  hull.closePath();
  const shell = (depth: number, color: number, y: number, scale: number) =>
    s
      .mesh(
        ship,
        new THREE.ExtrudeGeometry(hull, {
          depth,
          bevelEnabled: false,
        }).rotateX(-Math.PI / 2),
        color,
        0,
        y,
        0,
      )
      .scale.set(scale, 1, scale);
  shell(0.8, 0x8a4f30, 0, 0.95);
  shell(0.14, 0xf6efe2, 0.8, 1);
  s.cyl(ship, [0.07, 0.09, 3, 8], 0x6b4a30, 0.1, 2.3, 0);
  const sail = s.mesh(
    ship,
    new THREE.PlaneGeometry(1.9, 2, 6, 1),
    flat(0xfff2dc, { side: THREE.DoubleSide }),
    0.15,
    2.6,
    0,
  );
  sail.rotation.y = Math.PI / 2;
  const shipSign = s.group(s.scene, tx, height(2, 5) + 1, tz);
  s.box(shipSign, [0.08, 1.2, 0.08], 0x6b4a30, 0, -0.5, 0);
  s.sign(shipSign, ["T · TÀU"], 2.1, 0.7, 0, 0.5, 0.06, "#fff7e6", "#1f4b9e");
  s.tag(ship, "ship", 4.6);
  s.clouds(0x6b4a52, [
    [-18, 15, -34],
    [8, 18, -40],
    [26, 14, -36],
  ]);

  let minute = 0;
  s.frame((time, dt) => {
    for (const { tile, at } of lavas) {
      const goal = minute >= at ? 1 : 0.001;
      tile.scale.setScalar(toward(tile.scale.x, goal, dt, 6));
      tile.visible = tile.scale.x > 0.02;
    }
    hot.emissiveIntensity = 0.75 + Math.sin(time * 2.4) * 0.25;
    sparks.forEach((spark, i) => {
      const k = (time * 0.45 + i / sparks.length) % 1;
      const angle = i * 2.4;
      spark.position.set(
        Math.cos(angle) * k * 2.2,
        4.2 + Math.sin(k * Math.PI) * 2.2 - k,
        Math.sin(angle) * k * 2.2,
      );
    });
    folk.forEach((one, i) => {
      one.position.y = Math.abs(Math.sin(time * 4 + i)) * 0.12;
    });
    ship.position.y = -0.3 + Math.sin(time * 1.1) * 0.06;
    ship.rotation.x = Math.sin(time * 0.8) * 0.03;
  });
  return {
    set([value]) {
      minute = value;
    },
    select: s.select,
    resetView: s.resetView,
    dispose: s.dispose,
  };
};
