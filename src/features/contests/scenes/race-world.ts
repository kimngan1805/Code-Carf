import * as THREE from "three";
import { createStage, flat, glow, label, noise, toward } from "./stage3d";

export type RaceShip = {
  id: string;
  name: string;
  /** 0 = vạch xuất phát, 1 = về đích. */
  progress: number;
  turbo: boolean;
  stuck: boolean;
  /** Số thủy thủ đứng trên boong. */
  crew: number;
  bot: boolean;
  mine: boolean;
};

export type RaceWorld = {
  set: (ships: RaceShip[], goingOn: boolean) => void;
  /** Ba người đầu lên bục, theo thứ hạng. */
  celebrate: (names: { id: string; name: string }[]) => void;
  resetView: () => void;
  dispose: () => void;
};

const START = -15;
const FINISH = 13;
const ISLE = 21;
export const SAILS = [
  0xf2745f, 0xf6b73c, 0x4fb286, 0x7a6ff0, 0xec5f9b, 0x3fa7d6, 0xb8d43a,
  0xff8f3f, 0x9d5bd2, 0x2fc4b2, 0xe34f4f, 0x5c7cfa,
];
const css = (color: number) => `#${color.toString(16).padStart(6, "0")}`;

export function createRace(
  host: HTMLElement,
  options: { calm: boolean },
): RaceWorld {
  const stage = createStage(
    host,
    { ...options, onPick: () => {} },
    {
      sky: ["#2f6fc4", "#86c5ee", "#ffdcae"],
      fog: [0xffe3bf, 48, 95],
      hemi: [0xd9ecff, 0x3f7590, 1.5],
      sun: [0xffe0b0, 3, [-8, 18, 12]],
    },
    [-9, 20, 38],
    [0.5, 0, 0],
    [10, 50],
  );
  const { scene, group, mesh, box, cyl, ball, many, pines, person, sign } =
    stage;
  stage.water(scene, 130, 100, 0x2f9cc4, 0.14, 70);
  stage.clouds(0xffffff, [
    [-30, 17, -32],
    [0, 20, -40],
    [26, 16, -34],
  ]);

  // Bến xuất phát.
  box(scene, [2.2, 0.5, 24], 0x9a6b42, START - 3.6, 0.35, 0);
  many(
    scene,
    new THREE.CylinderGeometry(0.18, 0.2, 2, 7),
    0x6b4a30,
    [-11, -7, -3, 1, 5, 9].map((z) => [START - 2.5, 0.2, z + 1]),
  );
  // Cổng đích kẻ ca rô.
  const gate = group(scene);
  for (const z of [-11.6, 11.6]) {
    cyl(gate, [0.28, 0.38, 6, 10], 0xfff3dd, FINISH, 2.6, z);
    ball(gate, 0.5, glow(0xffb03a, 0.9), FINISH, 5.9, z, 2);
  }
  many(
    gate,
    new THREE.BoxGeometry(0.22, 0.6, 0.97),
    0xffffff,
    Array.from({ length: 24 }, (_, i) => [
      FINISH,
      4.9 + (i % 2) * 0.6,
      -11.2 + i * 0.97,
    ]),
  );
  many(
    gate,
    new THREE.BoxGeometry(0.22, 0.6, 0.97),
    0x22384f,
    Array.from({ length: 24 }, (_, i) => [
      FINISH,
      5.5 - (i % 2) * 0.6,
      -11.2 + i * 0.97,
    ]),
  );
  const buoys = many(
    scene,
    new THREE.SphereGeometry(0.22, 10, 8),
    0xff7043,
    [-12, 12].flatMap((z) =>
      Array.from({ length: 11 }, (_, i) => [START + i * 2.8, 0.15, z]),
    ),
  );
  stage.frame((time) => {
    buoys.position.y = Math.sin(time * 1.6) * 0.08;
  });

  // Đảo đích và bục vinh danh.
  mesh(
    scene,
    new THREE.CylinderGeometry(6, 8, 1.6, 22),
    0xf1d6a0,
    ISLE,
    0.1,
    0,
  );
  mesh(
    scene,
    new THREE.CylinderGeometry(5.2, 5.6, 0.5, 22),
    0x78b65c,
    ISLE,
    0.95,
    0,
  );
  pines(
    scene,
    [
      [ISLE + 3.4, 1.1, -2.8, 1.1],
      [ISLE + 2.2, 1.1, -4, 0.9],
      [ISLE + 4.1, 1.1, 2.2, 0.8],
      [ISLE + 3.2, 1.1, 3.6, 1],
    ],
    0x3d8a57,
  );
  cyl(scene, [0.7, 1.1, 6, 14], 0xfff6e8, ISLE + 4, 4, 0);
  cyl(scene, [0.82, 0.92, 1.2, 14], 0xe2574c, ISLE + 4, 4.2, 0);
  ball(scene, 0.6, glow(0xffd166, 1.2), ISLE + 4, 7.4, 0, 2);
  mesh(scene, new THREE.ConeGeometry(0.95, 1, 14), 0xe2574c, ISLE + 4, 8.3, 0);
  // Bục nhìn về phía máy quay lúc trao giải: 2, 1, 3 từ trái sang.
  const podium = group(scene, ISLE - 0.8, 1.2, 0);
  podium.rotation.y = -Math.PI / 4;
  const spots = [
    [0, 2.1, 0xffc93c],
    [-2.1, 1.4, 0xcfd8dc],
    [2.1, 0.9, 0xd08a4e],
  ];
  spots.forEach(([x, height, color], index) => {
    box(podium, [1.9, height, 1.6], color, x, height / 2, 0);
    sign(
      podium,
      [String(index + 1)],
      0.9,
      0.7,
      x,
      height - 0.45,
      0.82,
      css(color),
      "#3b2b12",
    );
  });

  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.5, 0.75);
  hullShape.lineTo(1.9, 0.95);
  hullShape.quadraticCurveTo(1.2, -0.2, 0.6, -0.35);
  hullShape.lineTo(-1.1, -0.35);
  hullShape.closePath();
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(1.5, 0.15);
  sailShape.quadraticCurveTo(1.1, 1.4, 0, 2.7);
  sailShape.closePath();

  type Boat = {
    body: THREE.Group;
    tilt: THREE.Group;
    plate: THREE.Mesh;
    sail: THREE.Mesh;
    spray: THREE.Mesh[];
    storm: THREE.Group;
    ring: THREE.Mesh;
    ship: RaceShip;
    x: number;
    z: number;
    scale: number;
    phase: number;
    color: number;
  };
  const boats = new Map<string, Boat>();
  const billboards: THREE.Object3D[] = [];
  let running = false;

  function build(ship: RaceShip): Boat {
    const order = boats.size;
    const color = SAILS[order % SAILS.length];
    const body = group(scene);
    const tilt = group(body);
    const hull = mesh(
      tilt,
      new THREE.ExtrudeGeometry(hullShape, {
        depth: 0.9,
        bevelEnabled: true,
        bevelSize: 0.12,
        bevelThickness: 0.18,
        bevelSegments: 1,
      }),
      0x8a5a34,
      0,
      0,
      -0.45,
    );
    hull.receiveShadow = false;
    box(tilt, [3, 0.14, 1.28], color, 0.05, 0.78, 0).rotation.z = 0.05;
    cyl(tilt, [0.06, 0.09, 3.6, 7], 0x6b4a30, 0.1, 2.4, 0);
    const sail = mesh(
      tilt,
      new THREE.ShapeGeometry(sailShape, 6),
      flat(color, { side: THREE.DoubleSide }),
      0.2,
      1.25,
      0,
    );
    sail.rotation.y = -0.35;
    const jib = mesh(
      tilt,
      new THREE.ShapeGeometry(sailShape, 6),
      flat(0xfff6e6, { side: THREE.DoubleSide }),
      0,
      1.25,
      0.05,
    );
    jib.scale.set(-0.75, 0.75, 1);
    jib.rotation.y = 0.35;
    for (let i = 0; i < Math.min(4, ship.crew); i++) {
      const sailor = person(
        tilt,
        color,
        -1.05 + i * 0.5,
        0.85,
        i % 2 ? -0.2 : 0.2,
      );
      if (ship.bot) {
        // Thủy thủ máy: đầu hộp kim loại có mắt sáng.
        box(sailor, [0.42, 0.36, 0.36], 0xb8c4d0, 0, 1, 0);
        box(sailor, [0.3, 0.08, 0.02], glow(0x6ff3ff, 1.2), 0, 1.02, 0.19);
      }
    }
    const spray = Array.from({ length: 6 }, (_, i) => {
      const drop = ball(body, 0.16, flat(0xffffff), 0, 0, 0);
      drop.castShadow = false;
      drop.userData.phase = i / 6;
      return drop;
    });
    const storm = group(body, 0, 4.1, 0);
    for (const [x, size] of [
      [-0.5, 0.45],
      [0.1, 0.6],
      [0.65, 0.42],
    ])
      ball(storm, size, 0x5b6877, x, 0, 0);
    mesh(
      storm,
      new THREE.ConeGeometry(0.16, 0.9, 4).rotateX(Math.PI),
      glow(0xffd84d, 1.4),
      0.1,
      -0.75,
      0,
    );
    const ring = mesh(
      body,
      new THREE.TorusGeometry(2.1, 0.08, 6, 40).rotateX(Math.PI / 2),
      glow(0xffffff, 0.8),
      0.1,
      0.22,
      0,
    );
    ring.scale.z = 0.5;
    ring.visible = ship.mine;
    const plate = mesh(
      body,
      new THREE.PlaneGeometry(3.6, 0.8),
      label([ship.name], css(color), "#ffffff", 4.5),
      0,
      5.7,
      0,
    );
    plate.castShadow = plate.receiveShadow = false;
    billboards.push(plate);
    return {
      body,
      tilt,
      plate,
      sail,
      spray,
      storm,
      ring,
      ship,
      x: START,
      z: 0,
      scale: 1,
      phase: order * 1.7,
      color,
    };
  }

  stage.frame((time, dt) => {
    for (const boat of boats.values()) {
      const { ship } = boat;
      const goal = START + (FINISH + 1.5 - START) * ship.progress;
      const before = boat.x;
      boat.x = toward(boat.x, goal, dt, ship.turbo ? 2.4 : 1.7);
      const speed = dt > 0 ? (boat.x - before) / dt : 0;
      const moving = Math.min(1, speed / 2);
      boat.body.position.z = toward(boat.body.position.z, boat.z, dt, 2);
      boat.body.scale.setScalar(boat.scale);
      boat.body.position.x = boat.x;
      boat.body.position.y = 0.25 + Math.sin(time * 1.8 + boat.phase) * 0.1;
      boat.tilt.rotation.z =
        Math.sin(time * 1.5 + boat.phase) * 0.04 + moving * 0.14;
      boat.tilt.rotation.x =
        Math.sin(time * 1.2 + boat.phase) * 0.06 +
        (ship.stuck ? Math.sin(time * 26) * 0.12 : 0);
      boat.sail.scale.x = toward(
        boat.sail.scale.x,
        ship.turbo ? 1.45 : 1,
        dt,
        5,
      );
      boat.storm.visible = ship.stuck;
      const wake = running || moving > 0.05 ? 0.15 + moving : 0;
      for (const drop of boat.spray) {
        const k = (drop.userData.phase + time * 1.4) % 1;
        drop.visible = wake > 0 && !ship.stuck;
        drop.position.set(
          -1.5 - k * (1 + wake * 2.4),
          0.1 + Math.sin(k * Math.PI) * 0.6 * wake,
          (drop.userData.phase - 0.5) * (0.6 + k * 1.6),
        );
        drop.scale.setScalar((1 - k) * (0.5 + wake));
      }
      if (boat.ring.visible) boat.ring.rotation.y = Math.sin(time * 2) * 0.04;
    }
    for (const item of billboards)
      item.quaternion.copy(stage.camera.quaternion);
  });

  // Pháo hoa: mỗi chùm là các mảnh nhỏ bung ra rồi rơi.
  const SHARDS = 46;
  const BURSTS = 7;
  const fire = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.16, 0.16, 0.16),
    new THREE.MeshBasicMaterial({ toneMapped: false }),
    SHARDS * BURSTS,
  );
  fire.frustumCulled = false;
  fire.visible = false;
  const tint = new THREE.Color();
  for (let i = 0; i < SHARDS * BURSTS; i++)
    fire.setColorAt(
      i,
      tint.set(SAILS[Math.floor(i / SHARDS + (i % 2) * 3) % SAILS.length]),
    );
  scene.add(fire);
  const shard = new THREE.Object3D();
  stage.frame((time) => {
    if (!fire.visible) return;
    for (let b = 0; b < BURSTS; b++) {
      const beat = time * 0.55 + b / BURSTS;
      const k = stage.calm ? 0.35 : beat % 1;
      const round = stage.calm ? 0 : Math.floor(beat);
      const seed = b * 13 + round * 7;
      for (let i = 0; i < SHARDS; i++) {
        const turn = noise(i + 3) * Math.PI * 2;
        const rise = noise(i + 91) * 2 - 1;
        const flatness = Math.sqrt(1 - rise * rise);
        const reach = (1 - (1 - k) ** 3) * (2.6 + noise(seed) * 1.4);
        shard.position.set(
          ISLE - 7 + noise(seed + 1) * 13 + Math.cos(turn) * flatness * reach,
          8.5 + noise(seed + 2) * 4 + rise * reach - k * k * 3,
          -7 + noise(seed + 3) * 9 + Math.sin(turn) * flatness * reach,
        );
        shard.rotation.set(k * 8, k * 6 + i, 0);
        shard.scale.setScalar(Math.max(0.01, 1.2 * (1 - k)));
        shard.updateMatrix();
        fire.setMatrixAt(b * SHARDS + i, shard.matrix);
      }
    }
    fire.instanceMatrix.needsUpdate = true;
  });

  let celebrated = false;
  return {
    set(ships, goingOn) {
      running = goingOn;
      for (const ship of ships) {
        const known = boats.get(ship.id);
        if (known) known.ship = ship;
        else {
          const boat = build(ship);
          boats.set(ship.id, boat);
          // Vào xem giữa chừng thì tàu hiện đúng chỗ, không chạy lại từ đầu.
          boat.x = START + (FINISH + 1.5 - START) * ship.progress;
        }
      }
      const list = [...boats.values()];
      const gap = Math.min(4.6, 21 / Math.max(1, list.length));
      list.forEach((boat, index) => {
        boat.z = (index - (list.length - 1) / 2) * gap;
        boat.scale = Math.max(0.42, Math.min(1.15, gap / 3.4));
        // Tàu nhỏ lại thì bảng tên vẫn giữ cỡ dễ đọc.
        boat.plate.scale.setScalar(Math.max(1, 0.85 / boat.scale));
      });
    },
    celebrate(names) {
      if (celebrated) return;
      celebrated = true;
      names.slice(0, 3).forEach(({ id, name }, index) => {
        const [x, height] = spots[index];
        const color = boats.get(id)?.color ?? SAILS[index];
        const hero = person(podium, color, x, height, 0);
        hero.scale.setScalar(1.35);
        if (index === 0)
          mesh(
            hero,
            new THREE.CylinderGeometry(0.2, 0.15, 0.2, 5, 1, true),
            flat(0xffd166, {
              emissive: 0xffb703,
              emissiveIntensity: 0.6,
              side: THREE.DoubleSide,
            }),
            0,
            1.22,
            0,
          );
        const plate = sign(
          podium,
          [name],
          2,
          0.5,
          x,
          height + 2.15 + (index === 0 ? 0.15 : 0),
          0,
          css(color),
          "#ffffff",
        );
        // Bục xoay sẵn về máy quay nên bảng tên chỉ cần đứng yên.
        plate.renderOrder = 1;
        stage.frame((time) => {
          hero.position.y =
            height + Math.abs(Math.sin(time * 3.2 + index)) * 0.35;
        });
      });
      for (const boat of boats.values()) boat.body.visible = false;
      // Dọn đường nhìn lên bục.
      gate.visible = false;
      fire.visible = true;
      stage.focus([ISLE - 9.2, 6.2, 8.4], [ISLE - 0.6, 4.1, -0.2]);
    },
    resetView: stage.resetView,
    dispose: stage.dispose,
  };
}
