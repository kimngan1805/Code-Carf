import type { SceneInfo } from "../scene-info";

export const MAP = ["S...#.", ".##...", "....#T", "#.#...", "L.#..."];

/** Phút dung nham tới từng ô của bản đồ mẫu (vách đá và ô không tới được là Infinity). */
export function lavaTimes(map: string[]) {
  const time = map.map((row) => [...row].map(() => Infinity));
  const queue: [number, number][] = [];
  map.forEach((row, r) =>
    [...row].forEach((char, c) => {
      if (char !== "L") return;
      time[r][c] = 0;
      queue.push([r, c]);
    }),
  );
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const next = map[r + dr]?.[c + dc];
      if (!next || next === "#" || time[r + dr][c + dc] !== Infinity) continue;
      time[r + dr][c + dc] = time[r][c] + 1;
      queue.push([r + dr, c + dc]);
    }
  }
  return time;
}

export const info: SceneInfo = {
  hint: "Đây là bản đồ của ví dụ mẫu. Kéo thời gian để xem dung nham lan tới đâu.",
  clues: [
    {
      id: "village",
      label: "Làng (S)",
      text: "Dân làng xuất phát ở đây, mỗi phút đi một bước sang 4 ô kề.",
    },
    {
      id: "ship",
      label: "Tàu (T)",
      text: "Phải tới tàu trước khi dung nham tới ô này.",
    },
    {
      id: "lava",
      label: "Miệng núi lửa (L)",
      text: "Mỗi phút dung nham lan sang 4 ô kề, không qua được vách đá.",
    },
  ],
  controls: [
    {
      label: "Thời gian",
      min: 0,
      max: 10,
      start: 0,
      show: (value) => `phút ${value}`,
    },
  ],
};
