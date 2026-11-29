import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export type Vec = [number, number, number];

export type Mood = {
  /** Màu trời từ đỉnh xuống chân trời. */
  sky: [string, string, string];
  fog: [color: number, near: number, far: number];
  hemi: [sky: number, ground: number, power: number];
  sun: [color: number, power: number, at: Vec];
};

export type StageOptions = {
  onPick: (id: string) => void;
  calm: boolean;
};

export const flat = (
  color: number,
  extra: THREE.MeshStandardMaterialParameters = {},
) =>
  new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: 0.85,
    ...extra,
  });

export const glow = (color: number, power = 1) =>
  flat(color, { emissive: color, emissiveIntensity: power });

/** Số giả ngẫu nhiên cố định, để cảnh giống nhau ở mọi máy. */
export const noise = (n: number) => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

export function plate(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
}

/** Bảng chữ: chữ tự thu nhỏ cho vừa khung. */
export function label(
  lines: string[],
  background: string,
  color = "#fff",
  ratio = 2,
) {
  const width = 512;
  const height = Math.round(width / ratio);
  return plate(width, height, (ctx) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, width - 20, height - 20);
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const row = (height - 40) / lines.length;
    lines.forEach((text, index) => {
      let size = row * 0.8;
      do {
        ctx.font = `800 ${size}px sans-serif`;
        size -= 4;
      } while (ctx.measureText(text).width > width - 60 && size > 12);
      ctx.fillText(text, width / 2, 20 + row * (index + 0.54));
    });
  });
}

export type Stage = ReturnType<typeof createStage>;

/** Khung dựng cảnh dùng chung: trời, đèn, góc nhìn, bấm chọn, vòng vẽ và dọn dẹp. */
export function createStage(
  host: HTMLElement,
  options: StageOptions,
  mood: Mood,
  home: Vec,
  look: Vec,
  reach: [number, number] = [6, 30],
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const canvas = renderer.domElement;
  canvas.style.cssText =
    "display:block;width:100%;height:100%;touch-action:none;cursor:grab";
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(...mood.fog);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  camera.position.set(...home);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...look);
  controls.enableDamping = true;
  controls.enablePan = false;
  [controls.minDistance, controls.maxDistance] = reach;
  controls.maxPolarAngle = 1.48;

  const add = <T extends THREE.Object3D>(
    parent: THREE.Object3D,
    object: T,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  };
  const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) =>
    add(parent, new THREE.Group(), x, y, z);
  const mesh = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material | number,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const object = new THREE.Mesh(
      geometry,
      typeof material === "number" ? flat(material) : material,
    );
    object.castShadow = object.receiveShadow = true;
    return add(parent, object, x, y, z);
  };
  const box = (
    parent: THREE.Object3D,
    size: Vec,
    material: THREE.Material | number,
    x = 0,
    y = 0,
    z = 0,
  ) => mesh(parent, new THREE.BoxGeometry(...size), material, x, y, z);
  const cyl = (
    parent: THREE.Object3D,
    [top, bottom, height, sides = 12]: number[],
    material: THREE.Material | number,
    x = 0,
    y = 0,
    z = 0,
  ) =>
    mesh(
      parent,
      new THREE.CylinderGeometry(top, bottom, height, sides),
      material,
      x,
      y,
      z,
    );
  const ball = (
    parent: THREE.Object3D,
    radius: number,
    material: THREE.Material | number,
    x = 0,
    y = 0,
    z = 0,
    detail = 1,
  ) =>
    mesh(
      parent,
      new THREE.IcosahedronGeometry(radius, detail),
      material,
      x,
      y,
      z,
    );
  /** Bảng chữ quay mặt về +Z. */
  const sign = (
    parent: THREE.Object3D,
    lines: string[],
    width: number,
    height: number,
    x = 0,
    y = 0,
    z = 0,
    background = "#fff7e6",
    color = "#1f4b9e",
  ) => {
    const object = mesh(
      parent,
      new THREE.PlaneGeometry(width, height),
      label(lines, background, color, width / height),
      x,
      y,
      z,
    );
    object.castShadow = object.receiveShadow = false;
    return object;
  };
  /** Biển gỗ có hai chân. */
  const board = (
    parent: THREE.Object3D,
    lines: string[],
    x: number,
    y: number,
    z: number,
    turn = 0,
  ) => {
    const object = group(parent, x, y, z);
    object.rotation.y = turn;
    for (const leg of [-0.9, 0.9])
      box(object, [0.16, 2.4, 0.16], 0x6b4a30, leg, 1.2, -0.06);
    box(object, [2.9, 1.55, 0.12], 0x6b4a30, 0, 2.3, 0);
    sign(object, lines, 2.7, 1.35, 0, 2.3, 0.07);
    return object;
  };
  /** Nhiều vật giống nhau trong một lượt vẽ. Mỗi điểm: x, y, z, cỡ, góc xoay. */
  const many = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material | number,
    spots: number[][],
  ) => {
    const object = new THREE.InstancedMesh(
      geometry,
      typeof material === "number" ? flat(material) : material,
      spots.length,
    );
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    spots.forEach(([x, y, z, size = 1, angle = 0], index) => {
      turn.setFromAxisAngle(up, angle);
      matrix.compose(
        new THREE.Vector3(x, y, z),
        turn,
        new THREE.Vector3(size, size, size),
      );
      object.setMatrixAt(index, matrix);
    });
    object.castShadow = object.receiveShadow = true;
    parent.add(object);
    return object;
  };
  const pines = (
    parent: THREE.Object3D,
    spots: number[][],
    color = 0x2f6b4a,
  ) => {
    many(
      parent,
      new THREE.CylinderGeometry(0.12, 0.18, 0.8, 6).translate(0, 0.4, 0),
      0x6b4a30,
      spots,
    );
    [
      [0.95, 1.5, 1.3],
      [0.75, 1.3, 2.1],
      [0.5, 1.1, 2.9],
    ].forEach(([radius, height, y], index) =>
      many(
        parent,
        new THREE.ConeGeometry(radius, height, 7).translate(0, y, 0),
        new THREE.Color(color).multiplyScalar(1 + index * 0.14).getHex(),
        spots,
      ),
    );
  };
  /** Dáng người đơn giản, cao khoảng 1,2. */
  const person = (
    parent: THREE.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
  ) => {
    const object = group(parent, x, y, z);
    cyl(object, [0.14, 0.24, 0.8, 8], color, 0, 0.4, 0);
    ball(object, 0.19, 0xf0c9a0, 0, 0.98, 0, 2);
    return object;
  };
  /** Mặt nước gợn sóng. */
  const water = (
    parent: THREE.Object3D,
    width: number,
    depth: number,
    color: number,
    height = 0.1,
    detail = 60,
  ) => {
    const geometry = new THREE.PlaneGeometry(
      width,
      depth,
      detail,
      Math.max(8, Math.round((detail * depth) / width)),
    ).rotateX(-Math.PI / 2);
    const object = mesh(
      parent,
      geometry,
      flat(color, { roughness: 0.35, metalness: 0.15 }),
    );
    object.castShadow = false;
    const still = Float32Array.from(geometry.attributes.position.array);
    const wave = geometry.attributes.position as THREE.BufferAttribute;
    frames.push((time) => {
      for (let i = 0; i < wave.count; i++) {
        const x = still[i * 3];
        const z = still[i * 3 + 2];
        wave.setY(
          i,
          (Math.sin(x * 0.55 + time) +
            Math.cos(z * 0.7 + time * 0.8) * 0.9 +
            Math.sin((x + z) * 1.3 + time * 1.4) * 0.4 -
            1) *
            height,
        );
      }
      wave.needsUpdate = true;
    });
    return object;
  };
  /** Cột khói: các cụm bay lên rồi tan. */
  const smoke = (
    parent: THREE.Object3D,
    count: number,
    x: number,
    y: number,
    z: number,
    color = 0x9aa3ad,
    rise = 4,
    size = 0.45,
  ) => {
    const puffs = Array.from({ length: count }, (_, index) => {
      const puff = ball(
        parent,
        size,
        flat(color, { transparent: true, opacity: 0.5, depthWrite: false }),
        x,
        y,
        z,
      );
      puff.castShadow = false;
      puff.userData.phase = index / count;
      return puff;
    });
    frames.push((time) => {
      for (const puff of puffs) {
        const k = (puff.userData.phase + time * 0.12) % 1;
        puff.position.set(
          x + Math.sin(k * 5 + puff.userData.phase * 9) * 0.35 * k + k * 0.6,
          y + k * rise,
          z,
        );
        puff.scale.setScalar(0.4 + k * 1.3);
        (puff.material as THREE.MeshStandardMaterial).opacity = 0.6 * (1 - k);
      }
    });
  };

  const sky = plate(4, 512, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, mood.sky[0]);
    gradient.addColorStop(0.3, mood.sky[1]);
    gradient.addColorStop(0.49, mood.sky[2]);
    gradient.addColorStop(1, mood.sky[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 4, 512);
  });
  sky.side = THREE.BackSide;
  sky.fog = false;
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(90, 32, 24), sky));
  scene.add(new THREE.HemisphereLight(...mood.hemi));
  const sun = add(
    scene,
    new THREE.DirectionalLight(mood.sun[0], mood.sun[1]),
    ...mood.sun[2],
  );
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -18,
    right: 18,
    top: 16,
    bottom: -16,
    far: 60,
  });

  const clouds = (color: number, spots: Vec[]) =>
    spots.forEach(([x, y, z], order) => {
      const cloud = group(scene, x, y, z);
      for (let i = 0; i < 4; i++)
        ball(
          cloud,
          1.5 + (i % 2) * 0.7,
          flat(color, { emissive: color, emissiveIntensity: 0.25 }),
          i * 1.8,
          (i % 2) * 0.5,
        ).castShadow = false;
      frames.push((_, dt) => {
        cloud.position.x += dt * (0.15 + order * 0.05);
        if (cloud.position.x > 45) cloud.position.x = -45;
      });
    });

  // Nhấp để xem, kéo để xoay: chỉ tính là nhấp khi chuột gần như không di chuyển.
  const pickable: THREE.Object3D[] = [];
  const marks = new Map<string, [object: THREE.Object3D, lift: number]>();
  const tag = (object: THREE.Object3D, id: string, lift = 1.5) => {
    object.userData.pick = id;
    pickable.push(object);
    marks.set(id, [object, lift]);
    return object;
  };
  let selected: string | null = null;
  const pointer = mesh(
    scene,
    new THREE.ConeGeometry(0.28, 0.6, 4).rotateX(Math.PI),
    glow(0xffd166, 0.8),
  );
  pointer.visible = pointer.castShadow = false;

  let goal: { eye: THREE.Vector3; look: THREE.Vector3 } | null = null;
  const focus = (eye: Vec, target: Vec) => {
    goal = {
      eye: new THREE.Vector3(...eye),
      look: new THREE.Vector3(...target),
    };
    if (options.calm) {
      camera.position.copy(goal.eye);
      controls.target.copy(goal.look);
      goal = null;
    }
  };

  let downX = 0;
  let downY = 0;
  const ray = new THREE.Raycaster();
  const onDown = (event: PointerEvent) => {
    goal = null;
    downX = event.clientX;
    downY = event.clientY;
  };
  const onWheel = () => {
    goal = null;
  };
  const onUp = (event: PointerEvent) => {
    if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((event.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    );
    let object: THREE.Object3D | null =
      ray.intersectObjects(pickable, true)[0]?.object ?? null;
    while (object && !object.userData.pick) object = object.parent;
    if (object) options.onPick(object.userData.pick as string);
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: true });

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Khung dọc thì mở rộng góc nhìn để vẫn thấy trọn cảnh.
    camera.fov = Math.min(
      78,
      2 *
        THREE.MathUtils.radToDeg(
          Math.atan(
            Math.tan(THREE.MathUtils.degToRad(19)) *
              Math.max(1, 1.45 / camera.aspect),
          ),
        ),
    );
    camera.updateProjectionMatrix();
  });
  resize.observe(host);
  let visible = true;
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  watcher.observe(host);

  const frames: ((time: number, dt: number) => void)[] = [];
  const timer = new THREE.Timer();
  const at = new THREE.Vector3();
  renderer.setAnimationLoop((now) => {
    timer.update(now);
    if (!visible) return;
    const dt = Math.min(Math.max(timer.getDelta(), 0), 0.05);
    const time = options.calm ? 0 : Math.max(0, timer.getElapsed());
    for (const run of frames) run(time, options.calm ? 1 : dt);
    const mark = selected ? marks.get(selected) : null;
    pointer.visible = Boolean(mark);
    if (mark) {
      mark[0].getWorldPosition(at);
      pointer.position.set(
        at.x,
        at.y + mark[1] + Math.sin(time * 3) * 0.12,
        at.z,
      );
      pointer.rotation.y = time * 1.6;
    }
    if (goal) {
      const k = 1 - Math.exp(-dt * 3);
      camera.position.lerp(goal.eye, k);
      controls.target.lerp(goal.look, k);
      if (camera.position.distanceTo(goal.eye) < 0.05) goal = null;
    }
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    scene,
    camera,
    calm: options.calm,
    add,
    group,
    mesh,
    box,
    cyl,
    ball,
    sign,
    board,
    many,
    pines,
    person,
    water,
    smoke,
    clouds,
    tag,
    focus,
    /** Chạy mỗi khung hình; khi giảm chuyển động thì `dt` = 1 để tới đích ngay. */
    frame: (run: (time: number, dt: number) => void) => frames.push(run),
    select: (id: string | null) => {
      selected = id;
    },
    resetView: () => focus(home, look),
    dispose() {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      watcher.disconnect();
      controls.dispose();
      timer.dispose();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("wheel", onWheel);
      scene.traverse((object) => {
        if (object instanceof THREE.InstancedMesh) object.dispose();
        if (
          !(object instanceof THREE.Mesh) &&
          !(object instanceof THREE.LineSegments)
        )
          return;
        object.geometry.dispose();
        for (const material of [object.material].flat()) {
          (material as THREE.MeshBasicMaterial).map?.dispose();
          material.dispose();
        }
      });
      sun.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/** Tiến dần tới đích, dùng cho mọi chuyển động theo thanh kéo. */
export const toward = (now: number, goal: number, dt: number, speed = 4) =>
  now + (goal - now) * (1 - Math.exp(-dt * speed));
