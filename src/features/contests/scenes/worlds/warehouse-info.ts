import type { SceneInfo } from "../scene-info";

export const CRATES = [4, 7, 2, 3, 5, 1, 9, 4];
export const TRUCK_LIMIT = 15;
export const ROBOTS = [3, 5, 8];
export const ORDER = 7;

/** Đoạn thùng đang chọn; kéo ngược hai đầu vẫn hiểu đúng. */
export function segment(values: number[]) {
  const from = Math.min(values[0], values[1]);
  const to = Math.max(values[0], values[1]);
  const kg = CRATES.slice(from - 1, to).reduce((sum, item) => sum + item, 0);
  return { from, to, kg };
}

export const info: SceneInfo = {
  hint: "Kéo hai đầu để chọn đoạn thùng thử. Kéo thời gian để xem từng robot gói được bao nhiêu hộp.",
  clues: [
    {
      id: "belt",
      label: "Băng chuyền",
      text: "Ví dụ bài 1: các thùng nặng 4 7 2 3 5 1 9 4, chỉ được lấy một đoạn liên tiếp.",
    },
    {
      id: "truck",
      label: "Xe chở thuốc",
      text: "Ví dụ bài 1: tải tối đa K = 15.",
    },
    ...ROBOTS.map((pace, index) => ({
      id: `r${index + 1}`,
      label: `Robot ${index + 1}`,
      text: `Ví dụ bài 2: robot ${index + 1} gói một hộp mất ${pace} giây. Cả kho cần ít nhất ${ORDER} hộp.`,
    })),
  ],
  controls: [
    { label: "Từ thùng", min: 1, max: 8, start: 1 },
    { label: "Đến thùng", min: 1, max: 8, start: 1 },
    {
      label: "Thời gian",
      min: 0,
      max: 24,
      start: 0,
      show: (value) => `${value} giây`,
    },
  ],
  readout(values) {
    const { from, to, kg } = segment(values);
    const done = ROBOTS.map((pace) => Math.floor(values[2] / pace));
    return `Đoạn ${from}–${to}: ${to - from + 1} thùng, nặng ${kg} (tải ${TRUCK_LIMIT}). Sau ${values[2]} giây: ${done.join(" + ")} = ${done.reduce((a, b) => a + b)} hộp.`;
  },
};
