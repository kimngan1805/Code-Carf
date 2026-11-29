import * as THREE from "three";
import { CARGO, weigh, type Loading } from "./hai-au-data";
import {
  createStage,
  flat,
  label,
  plate,
  toward,
  type StageOptions,
  type Vec,
} from "./stage3d";

export type World = {
  setLoading: (loading: Loading) => void;
  select: (id: string | null) => void;
  resetView: () => void;
  dispose: () => void;
};

type Crate = {
  group: THREE.Group;
  ring: THREE.LineSegments;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t: number;
};

const BOX = { x: 2.5, y: 1.35, z: 1.3 };
const HOME_VIEW: Vec = [11.5, 8.2, 11.5];
const LOOK: Vec = [0, 1, -1];

export function createWorld(host: HTMLElement, options: StageOptions): World {
  const stage = createStage(
    host,
    options,
    {
      sky: ["#3f78c9", "#8fc3ea", "#fbd3a4"],
      fog: [0xf9d9b4, 30, 75],
      hemi: [0xcfe6ff, 0x4a6b7a, 1.5],
      sun: [0xffdfb0, 3.2, [9, 16, 10]],
    },
    HOME_VIEW,
    LOOK,
    [6, 26],
  );
  const { scene, add, mesh, box, tag } = stage;
  const sunDisc = add(
    scene,
    new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 40),
      new THREE.MeshBasicMaterial({
        color: 0xfff1c9,
        fog: false,
        toneMapped: false,
      }),
    ),
    -46,
    11,
    -66,
  );
  sunDisc.lookAt(0, 4, 0);
  stage.water(scene, 130, 130, 0x1c86b8, 0.1, 90);

  // Cầu cảng, cần cẩu và biển quy định.
  box(scene, [26, 2, 8], 0xb9a58b, -1, 0.1, -8.2);
  box(scene, [26, 0.25, 0.5], 0xf2b134, -1, 1.15, -4.4);
  for (let x = -12; x <= 10; x += 4.4)
    mesh(
      scene,
      new THREE.CylinderGeometry(0.22, 0.3, 0.6, 8),
      flat(0x33424f),
      x,
      1.4,
      -4.9,
    );
  const crane = add(scene, new THREE.Group(), -6.4, 1.1, -7.4);
  for (const x of [-1.1, 1.1])
    for (const z of [-1.1, 1.1]) box(crane, [0.28, 6, 0.28], 0xe4572e, x, 3, z);
  box(crane, [2.6, 0.4, 2.6], 0xe4572e, 0, 4, 0);
  box(crane, [2.6, 0.35, 0.35], 0xc9431f, 0, 2, 1.1);
  box(crane, [0.7, 0.6, 12], 0xe4572e, 0, 6.2, 1.8);
  box(crane, [1.4, 1.2, 1.4], 0xf6efe2, 0, 5.2, -0.9);
  box(crane, [0.9, 0.4, 0.9], 0x33424f, 0, 5.7, 4.8);
  box(crane, [0.05, 2, 0.05], 0x33424f, 0, 4.6, 4.8);
  box(scene, [5, 3.2, 3.2], 0xf6efe2, 8.5, 2.7, -9.6);
  mesh(
    scene,
    new THREE.ConeGeometry(4.1, 1.7, 4).rotateY(Math.PI / 4),
    flat(0xc9523a),
    8.5,
    5.1,
    -9.6,
  );
  for (const x of [7.2, 9.6])
    box(scene, [0.9, 1, 0.1], 0x6db3d8, x, 2.9, -7.98);

  // Đảo, hải đăng và hàng dừa phía xa.
  const island = add(scene, new THREE.Group(), -21, 0, -25);
  mesh(
    island,
    new THREE.CylinderGeometry(7, 11, 1.8, 9),
    flat(0xe8cf9c),
    0,
    0.3,
    0,
  );
  mesh(island, new THREE.ConeGeometry(6.2, 6.5, 7), flat(0x5f9a5a), -2, 4, 0);
  mesh(
    island,
    new THREE.ConeGeometry(4.2, 4.2, 7),
    flat(0x7bb069),
    3.4,
    2.6,
    2,
  );
  for (let i = 0; i < 4; i++)
    mesh(
      island,
      new THREE.CylinderGeometry(0.85 - i * 0.12, 0.97 - i * 0.12, 2.1, 12),
      flat(i % 2 ? 0xe4572e : 0xffffff),
      6.6,
      2 + i * 2.1,
      3,
    );
  mesh(
    island,
    new THREE.CylinderGeometry(0.5, 0.5, 0.9, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
    6.6,
    9.8,
    3,
  );
  mesh(
    island,
    new THREE.ConeGeometry(0.8, 0.8, 10),
    flat(0x33424f),
    6.6,
    10.6,
    3,
  );
  const palm = (x: number, z: number, y: number, size: number) => {
    const tree = add(scene, new THREE.Group(), x, y, z);
    tree.scale.setScalar(size);
    const trunk = mesh(
      tree,
      new THREE.CylinderGeometry(0.13, 0.25, 3.2, 6),
      flat(0x8a6240),
      0,
      1.6,
      0,
    );
    trunk.rotation.z = 0.08;
    for (let i = 0; i < 6; i++) {
      const leaf = mesh(
        tree,
        new THREE.ConeGeometry(0.32, 2, 4).translate(0, 0.9, 0),
        flat(0x4c9a55),
        -0.12,
        3.2,
        0,
      );
      leaf.rotation.set(0, (i * Math.PI) / 3, 1.95, "YXZ");
    }
  };
  palm(-17, -20, 1, 1);
  palm(-19.5, -18.6, 1, 1.2);
  palm(4.4, -10.8, 1, 1);
  palm(11.6, -11, 1, 1.1);
  for (const [x, z, s] of [
    [22, -34, 5],
    [33, -30, 8],
    [10, -44, 7],
  ])
    mesh(
      scene,
      new THREE.ConeGeometry(s, s * 0.9, 6),
      flat(0x7fa3a8),
      x,
      s * 0.3,
      z,
    );

  stage.clouds(0xffffff, [
    [-20, 15, -36],
    [8, 18, -40],
    [26, 14, -34],
  ]);

  // Tàu Hải Âu: mũi hướng +X, mạn trái ở -Z, mạn phải ở +Z.
  const ship = add(scene, new THREE.Group(), 0, 0, 0);
  const hullShape = (width: number, nose: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(-6.4, -width * 0.8);
    shape.lineTo(-5.8, -width);
    shape.lineTo(4, -width);
    shape.quadraticCurveTo(nose - 0.8, -width * 0.8, nose, 0);
    shape.quadraticCurveTo(nose - 0.8, width * 0.8, 4, width);
    shape.lineTo(-5.8, width);
    shape.lineTo(-6.4, width * 0.8);
    shape.closePath();
    return shape;
  };
  const layer = (
    width: number,
    nose: number,
    height: number,
    y: number,
    color: number,
  ) =>
    mesh(
      ship,
      new THREE.ExtrudeGeometry(hullShape(width, nose), {
        depth: height,
        bevelEnabled: false,
        curveSegments: 8,
      }).rotateX(-Math.PI / 2),
      flat(color),
      0,
      y,
      0,
    );
  layer(1.75, 6.6, 0.9, -1.2, 0xb5382a);
  layer(1.9, 7, 0.14, -0.3, 0xffffff);
  layer(1.95, 7.2, 1.15, -0.16, 0x1f4b9e);
  layer(2.05, 7.5, 0.14, 0.99, 0xf6efe2);
  layer(1.8, 6.9, 0.06, 1.12, 0xc79a6b);
  for (const z of [-1.96, 1.96]) {
    box(ship, [9.6, 0.06, 0.06], 0xffffff, -0.9, 1.62, z);
    for (let x = -5.6; x <= 3.9; x += 0.95)
      box(ship, [0.06, 0.5, 0.06], 0xffffff, x, 1.4, z);
    const name = mesh(
      ship,
      new THREE.PlaneGeometry(2.2, 0.7),
      plate(512, 160, (ctx) => {
        ctx.fillStyle = "#1f4b9e";
        ctx.fillRect(0, 0, 512, 160);
        ctx.fillStyle = "#fff";
        ctx.font = "800 104px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("HẢI ÂU", 256, 88);
      }),
      1.6,
      0.4,
      Math.sign(z) * 1.97,
    );
    name.castShadow = false;
    if (z < 0) name.rotation.y = Math.PI;
  }
  const cabin = add(ship, new THREE.Group(), -4.9, 1.15, 0);
  box(cabin, [1.7, 1.7, 3], 0xf6efe2, 0, 0.85, 0);
  box(cabin, [1.5, 1.1, 2.6], 0xffffff, 0, 2.2, 0);
  box(cabin, [0.06, 0.55, 2.3], 0x284b63, 0.76, 2.35, 0);
  box(cabin, [1.8, 0.16, 3], 0x1f4b9e, 0, 2.82, 0);
  mesh(
    cabin,
    new THREE.CylinderGeometry(0.34, 0.4, 1.4, 12),
    flat(0xe4572e),
    -0.5,
    3.5,
    0.7,
  );
  box(cabin, [0.06, 1.6, 0.06], 0x33424f, 0.4, 3.7, -0.6);
  const screen = mesh(
    cabin,
    new THREE.PlaneGeometry(1.9, 0.95).rotateY(Math.PI / 2),
    label(["CÂN HÀNG v1.0", "AN TOAN"], "#0c3b2a", "#6dffb0"),
    0.87,
    3.45,
    0,
  );
  screen.castShadow = false;
  tag(cabin, "cabin", 4.9);

  const board = add(scene, new THREE.Group(), 4.6, 1.1, -5.4);
  box(board, [0.16, 2.4, 0.16], 0x6b4a30, -0.9, 1.2, 0);
  box(board, [0.16, 2.4, 0.16], 0x6b4a30, 0.9, 1.2, 0);
  box(board, [2.7, 1.45, 0.12], 0x6b4a30, 0, 2.3, 0);
  mesh(
    board,
    new THREE.PlaneGeometry(2.5, 1.25),
    label(
      ["QUY ĐỊNH", "TẢI ≤ 18 000 kg", "LỆCH ≤ 500 kg"],
      "#fff7e6",
      "#1f4b9e",
    ),
    0,
    2.3,
    0.1,
  ).castShadow = false;
  tag(board, "mark", 3.8);

  // Container có gân, cửa và số hiệu ở nóc lẫn hai bên.
  const slotPlace = (index: number) =>
    new THREE.Vector3(
      2.6 - (index % 3) * 2.7,
      1.18 + BOX.y / 2,
      index < 3 ? -0.8 : 0.8,
    );
  const dockPlace = (index: number) =>
    new THREE.Vector3(
      -2.4 + (index % 3) * 2.8 - (index > 2 ? 0.4 : 0),
      1.1 + BOX.y / 2,
      index < 3 ? -6.4 : -8.4,
    );
  const boxes = new Map(
    CARGO.map((item): [string, Crate] => {
      const group = new THREE.Group();
      const hex = `#${item.color.toString(16).padStart(6, "0")}`;
      box(group, [BOX.x, BOX.y, BOX.z], item.color);
      for (let x = -BOX.x / 2 + 0.14; x < BOX.x / 2; x += 0.22)
        for (const z of [-1, 1])
          box(
            group,
            [0.09, BOX.y - 0.16, 0.06],
            item.color,
            x,
            0,
            (z * BOX.z) / 2,
          );
      for (const y of [-1, 1])
        for (const z of [-1, 1])
          box(
            group,
            [BOX.x + 0.04, 0.09, 0.09],
            0x2c3a45,
            0,
            (y * BOX.y) / 2,
            (z * BOX.z) / 2,
          );
      const art = label([item.id], hex);
      const sign = (
        w: number,
        h: number,
        x: number,
        y: number,
        z: number,
        turn: (geometry: THREE.PlaneGeometry) => void,
      ) => {
        const geometry = new THREE.PlaneGeometry(w, h);
        turn(geometry);
        mesh(group, geometry, art, x, y, z).castShadow = false;
      };
      const side = BOX.z / 2 + 0.04;
      sign(1.5, 0.75, 0, 0, side, () => {});
      sign(1.5, 0.75, 0, 0, -side, (g) => g.rotateY(Math.PI));
      sign(1.9, 0.95, 0, BOX.y / 2 + 0.01, 0, (g) => g.rotateX(-Math.PI / 2));
      sign(1.1, 0.55, BOX.x / 2 + 0.01, 0, 0, (g) => g.rotateY(Math.PI / 2));
      const ring = new THREE.LineSegments(
        new THREE.EdgesGeometry(
          new THREE.BoxGeometry(BOX.x + 0.16, BOX.y + 0.16, BOX.z + 0.16),
        ),
        new THREE.LineBasicMaterial({ color: 0xffffff }),
      );
      ring.visible = false;
      group.add(ring);
      tag(group, item.id);
      ship.add(group);
      const crate: Crate = {
        group,
        ring,
        from: new THREE.Vector3(),
        to: new THREE.Vector3(),
        t: 1,
      };
      return [item.id, crate];
    }),
  );

  const gulls = Array.from({ length: 4 }, () => {
    const gull = new THREE.Group();
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.9, 3).rotateX((side * Math.PI) / 2),
        flat(0xffffff),
      );
      wing.position.z = side * 0.4;
      gull.add(wing);
    }
    scene.add(gull);
    return gull;
  });

  let roll = 0;
  let targetRoll = 0;
  let depth = 0;
  let targetDepth = 0;
  let first = true;

  function setLoading(loading: Loading) {
    const { port, starboard, total } = weigh(loading);
    targetRoll = THREE.MathUtils.clamp(
      (-(port - starboard) / 4200) * 0.17,
      -0.24,
      0.24,
    );
    targetDepth = -(total / 19_100) * 0.28;
    for (const [id, item] of boxes) {
      const slot = loading.slots.indexOf(id);
      const place =
        slot >= 0 ? slotPlace(slot) : dockPlace(loading.dock.indexOf(id));
      const parent = slot >= 0 ? ship : scene;
      if (item.group.parent !== parent) parent.attach(item.group);
      if (item.to.equals(place) && !first) continue;
      item.from.copy(item.group.position);
      item.to.copy(place);
      item.t = first || options.calm ? 1 : 0;
      if (item.t === 1) {
        item.group.position.copy(place);
        item.group.quaternion.identity();
      }
    }
    if (first || options.calm) {
      roll = targetRoll;
      depth = targetDepth;
    }
    first = false;
  }

  const upright = new THREE.Quaternion();
  stage.frame((time, dt) => {
    roll = toward(roll, targetRoll, dt, 2.2);
    depth = toward(depth, targetDepth, dt, 2.2);
    ship.rotation.x = roll + Math.sin(time * 0.9) * 0.008;
    ship.position.y = 0.25 + depth + Math.sin(time * 1.1) * 0.04;
    for (const item of boxes.values()) {
      if (item.t >= 1) continue;
      item.t = Math.min(1, item.t + dt / 1.5);
      const k = item.t * item.t * (3 - 2 * item.t);
      item.group.position.lerpVectors(item.from, item.to, k);
      item.group.position.y += Math.sin(k * Math.PI) * 3;
      item.group.quaternion.slerp(upright, k);
      if (item.t === 1) item.group.quaternion.identity();
    }
    gulls.forEach((gull, index) => {
      const angle = time * 0.35 + index * 1.7;
      gull.position.set(
        Math.cos(angle) * (7 + index),
        6.6 + index * 0.5 + Math.sin(time + index) * 0.3,
        Math.sin(angle) * (5 + index) - 3,
      );
      gull.rotation.y = -angle;
      gull.children.forEach((wing, side) => {
        wing.rotation.x = (side ? -1 : 1) * Math.sin(time * 6 + index) * 0.4;
      });
    });
  });

  return {
    setLoading,
    select(id) {
      stage.select(id);
      for (const [key, item] of boxes) item.ring.visible = key === id;
    },
    resetView: stage.resetView,
    dispose: stage.dispose,
  };
}
