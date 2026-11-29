import * as THREE from "three";
import type { CreateWorld } from "../scene-info";
import {
  createStage,
  flat,
  glow,
  label,
  noise,
  toward,
  type Vec,
} from "../stage3d";

const roomX = (index: number) => -9 + index * 6;

export const createWorld: CreateWorld = (host, options) => {
  const home: Vec = [0, 4.4, 24.5];
  const look: Vec = [0, 3, -1];
  const s = createStage(
    host,
    options,
    {
      sky: ["#120f22", "#191530", "#211c3c"],
      fog: [0x1a1630, 26, 60],
      hemi: [0xc9ccff, 0x6a5570, 2.8],
      sun: [0xe9dcff, 2.6, [6, 14, 16]],
    },
    home,
    look,
    [5, 32],
  );
  // Hang: nền, vách đá và thạch nhũ.
  s.box(s.scene, [34, 1, 12], 0x4c4258, 0, -0.5, -0.5);
  const rock = new THREE.DodecahedronGeometry(1, 0);
  s.many(
    s.scene,
    rock,
    0x5b4f69,
    Array.from({ length: 90 }, (_, i) => [
      -17 + noise(i) * 34,
      noise(i + 50) * 8,
      -5.5 - noise(i + 99) * 1.8,
      1.1 + noise(i + 9) * 1.2,
      i,
    ]),
  );
  s.many(
    s.scene,
    rock,
    0x463b54,
    Array.from({ length: 44 }, (_, i) => [
      -17.5 + i * 0.82,
      7.6 + noise(i) * 1.2,
      -4 + noise(i + 12) * 3.4,
      1 + noise(i + 5) * 0.9,
      i,
    ]),
  );
  s.many(
    s.scene,
    new THREE.ConeGeometry(0.32, 1.9, 6).rotateX(Math.PI),
    0x6b5d78,
    Array.from({ length: 24 }, (_, i) => [
      -15 + i * 1.3,
      6,
      -3.4 + noise(i) * 2,
      0.6 + noise(i + 3) * 0.7,
    ]),
  );
  s.many(
    s.scene,
    rock,
    0x54485f,
    Array.from({ length: 34 }, (_, i) => [
      -16 + noise(i + 4) * 32,
      0,
      4 + noise(i + 8) * 1.2,
      0.2 + noise(i) * 0.4,
      i,
    ]),
  );
  for (let i = 0; i < 16; i++) {
    const color = [0x4de1ff, 0xb48cff, 0x6dffb0][i % 3];
    const crystal = s.mesh(
      s.scene,
      new THREE.ConeGeometry(0.22, 1.1 + noise(i), 5),
      glow(color, 0.7),
      -16 + i * 2.15,
      0.4,
      -3.2 - noise(i + 2) * 0.8,
    );
    crystal.rotation.z = (noise(i) - 0.5) * 0.8;
  }
  for (const x of [-6, 0, 6])
    s.many(
      s.scene,
      rock,
      0x50445f,
      [0, 1, 2, 3, 4, 5].map((i) => [
        x + (noise(i + x) - 0.5) * 0.5,
        i * 0.85,
        -3.6 + i * 0.1,
        1.05 - i * 0.1,
        i,
      ]),
    );

  /** Ô nhớ: khối hộp có số ở mặt trước. */
  const cell = (
    parent: THREE.Object3D,
    text: string,
    x: number,
    y: number,
    color: number,
    size = 0.95,
  ) => {
    const item = s.group(parent, x, y, 0);
    s.box(item, [size, size, size], color);
    s.sign(
      item,
      [text],
      size * 0.82,
      size * 0.82,
      0,
      0,
      size / 2 + 0.02,
      `#${color.toString(16).padStart(6, "0")}`,
      "#ffffff",
    );
    return item;
  };
  const arrow = (parent: THREE.Object3D, color: number, x = 0, y = 0) => {
    const item = s.group(parent, x, y, 0.2);
    const paint = glow(color, 0.8);
    s.cyl(item, [0.07, 0.07, 0.6, 6], paint, 0, 0.5, 0);
    s.mesh(
      item,
      new THREE.ConeGeometry(0.22, 0.4, 8).rotateX(Math.PI),
      paint,
      0,
      0.1,
      0,
    );
    return item;
  };
  const title = (parent: THREE.Object3D, text: string) => {
    s.box(parent, [4.2, 0.85, 0.12], 0x6b4a30, 0, 5.1, -0.9);
    s.sign(parent, [text], 4, 0.7, 0, 5.1, -0.82, "#fff7e6", "#4c2f6b");
  };
  const rooms = [0, 1, 2, 3].map((index) => {
    const room = s.group(s.scene, roomX(index), 0, 0);
    s.box(room, [5, 0.2, 2.4], 0x6b5d78, 0, 0.1, -0.4);
    s.add(
      room,
      new THREE.PointLight(
        [0xffd28a, 0x8ad8ff, 0xffa08a, 0xa9ff9a][index],
        26,
        9,
      ),
      0,
      4,
      2.6,
    );
    s.tag(room, `k${index + 1}`, 6.2);
    return room;
  });

  // Khoang 1: pin thật đứng yên, bản sao trong hàm đổi chỗ.
  title(rooms[0], "1 · BA VIÊN PIN");
  ["70", "15", "40"].forEach((value, i) => {
    cell(rooms[0], value, -1.5 + i * 1.5, 0.75, 0x2a7d5f, 1.05);
    s.sign(
      rooms[0],
      [["a", "b", "c"][i]],
      0.5,
      0.4,
      -1.5 + i * 1.5,
      1.55,
      0.3,
      "#163c30",
      "#9dffd0",
    );
  });
  const copies = ["70", "15"].map((value, i) =>
    cell(rooms[0], value, -0.75 + i * 1.5, 3, 0xc23b3b, 0.9),
  );
  s.sign(
    rooms[0],
    ["x, y: BẢN SAO"],
    2.9,
    0.6,
    0,
    4.15,
    -0.2,
    "#5a1a1a",
    "#ffd0d0",
  );

  // Khoang 2: con trỏ đi quá cuối mảng.
  title(rooms[1], "2 · VỰC SÂU NHẤT");
  ["3", "8", "6", "20", "18"].forEach((value, i) =>
    cell(rooms[1], value, -2 + i * 0.85, 0.7, 0x2d6cb5, 0.78),
  );
  const unknown = s.box(
    rooms[1],
    [0.78, 0.78, 0.78],
    flat(0xff5a4a, {
      transparent: true,
      opacity: 0.55,
      emissive: 0xff2a1a,
      emissiveIntensity: 0.5,
    }),
    2.25,
    0.7,
    0,
  );
  s.mesh(
    unknown,
    new THREE.PlaneGeometry(0.6, 0.6),
    label(["?"], "#8f1d14", "#ffffff", 1),
    0,
    0,
    0.42,
  ).castShadow = false;
  const walker = arrow(rooms[1], 0xffd166, -2, 1.35);
  const badPaint = glow(0xff3b2a, 1.2);
  const goodPaint = glow(0xffd166, 0.8);
  const walkerParts = walker.children as THREE.Mesh[];

  // Khoang 3: danh sách liên kết.
  title(rooms[2], "3 · KHOANG ĐÃ SẬP");
  [-4, 7, -2, -9, 5, 8].forEach((value, i) => {
    const x = -1.5 + (i % 3) * 1.5;
    const y = i < 3 ? 2.6 : 0.8;
    cell(
      rooms[2],
      String(value).replace("-", "−"),
      x,
      y,
      value < 0 ? 0xb93232 : 0x2a7d5f,
      0.85,
    );
    if (i % 3 < 2) {
      const link = s.group(rooms[2], x + 0.75, y, 0);
      const bad = value < 0;
      s.box(
        link,
        [0.4, 0.09, 0.09],
        glow(bad ? 0xff5a4a : 0xffffff, 0.5),
        -0.06,
        0,
        0,
      );
      s.mesh(
        link,
        new THREE.ConeGeometry(0.14, 0.24, 8).rotateZ(-Math.PI / 2),
        glow(bad ? 0xff5a4a : 0xffffff, 0.5),
        0.2,
        0,
        0,
      );
    }
  });
  const fall = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.5, 2.1, 0),
    new THREE.Vector3(1.4, 1.75, 0),
    new THREE.Vector3(-1.4, 1.65, 0),
    new THREE.Vector3(-1.5, 1.35, 0),
  ]);
  s.mesh(
    rooms[2],
    new THREE.TubeGeometry(fall, 30, 0.05, 6),
    glow(0xff5a4a, 0.5),
  );

  // Khoang 4: hộp đen quay vòng.
  title(rooms[3], "4 · HỘP ĐEN");
  const ring = [0, 1, 2].map((i) => {
    const angle = Math.PI / 2 - (i * Math.PI * 2) / 3;
    return new THREE.Vector3(
      Math.cos(angle) * 1.35,
      2.2 + Math.sin(angle) * 1.2,
      0,
    );
  });
  s.mesh(
    rooms[3],
    new THREE.TorusGeometry(1.3, 0.06, 8, 40),
    glow(0x9dffd0, 0.4),
    0,
    2.2,
    -0.1,
  );
  const records = [4, 8, 1, 9, 2];
  const slots = ring.map((point, slot) =>
    records.map((value, n) => {
      const item = cell(
        rooms[3],
        String(value),
        point.x,
        point.y,
        0x33424f,
        0.9,
      );
      item.visible = false;
      item.userData = { n, slot };
      return item;
    }),
  );
  const writer = arrow(rooms[3], 0xffd166);

  // Robot cứu hộ.
  const robot = s.group(s.scene, -12, 0, 2.6);
  s.box(robot, [0.9, 0.35, 0.8], 0x33424f, 0, 0.28, 0);
  for (const z of [-0.45, 0.45])
    s.box(robot, [1.1, 0.4, 0.2], 0x20262c, 0, 0.22, z);
  s.box(robot, [0.75, 0.75, 0.65], 0xf2b134, 0, 0.85, 0);
  s.box(robot, [0.5, 0.38, 0.5], 0xf6efe2, 0, 1.45, 0);
  s.box(robot, [0.06, 0.16, 0.36], glow(0x4de1ff, 2), 0.25, 1.47, 0);
  s.cyl(robot, [0.02, 0.02, 0.4, 5], 0x33424f, 0, 1.8, 0);
  s.ball(robot, 0.07, glow(0xff5a4a, 2), 0, 2.02, 0);
  s.add(robot, new THREE.PointLight(0xfff0c0, 16, 6), 0.6, 1.7, 0.6);

  let room = 0;
  s.frame((time, dt) => {
    const goalX = room ? roomX(room - 1) - 2.2 : -12;
    robot.position.x = toward(robot.position.x, goalX, dt, 1.6);
    robot.rotation.y = Math.sin(time * 0.8) * 0.08;
    const k = (1 - Math.cos(time * 1.2)) / 2;
    copies.forEach((item, i) => {
      item.position.x = (i ? 1 - 2 * k : 2 * k - 1) * 0.75;
      item.position.y = 3 + Math.sin(k * Math.PI) * (i ? 0.4 : -0.4);
    });
    const step = Math.floor(time * 1.1) % 6;
    walker.position.x = toward(walker.position.x, -2 + step * 0.85, dt, 9);
    for (const part of walkerParts)
      part.material = step === 5 ? badPaint : goodPaint;
    const write = Math.floor(time * 0.8) % (records.length + 2);
    for (const slot of slots) {
      let best = -1;
      for (const item of slot) {
        const { n, slot: at } = item.userData;
        if (n % 3 === at && n < write) best = Math.max(best, n);
      }
      for (const item of slot) item.visible = item.userData.n === best;
    }
    const next = ring[Math.min(write, records.length) % 3];
    writer.position.set(next.x, next.y + 0.5, 0.3);
    writer.visible = write < records.length;
  });
  return {
    set([value]) {
      if (value === room) return;
      room = value;
      if (!value) s.focus(home, look);
      else {
        const x = roomX(value - 1);
        s.focus([x - 0.8, 4.2, 11], [x, 2.4, 0]);
      }
    },
    select: s.select,
    resetView: s.resetView,
    dispose() {
      badPaint.dispose();
      goodPaint.dispose();
      s.dispose();
    },
  };
};
