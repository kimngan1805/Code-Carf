import type { SceneInfo } from "../scene-info";

export const SENSORS = [
  { id: "T1", heat: 47.5, smoke: 320, pin: 80 },
  { id: "T2", heat: 45, smoke: 410, pin: 65 },
  { id: "T3", heat: 52.3, smoke: 120, pin: 90 },
  { id: "T4", heat: 38.9, smoke: 510, pin: 15 },
  { id: "T5", heat: 48, smoke: 300, pin: 72 },
  { id: "T6", heat: -1, smoke: 305, pin: 8 },
];

export const info: SceneInfo = {
  hint: "Bấm vào từng trụ cảm biến để đọc số đo. Bật camera nhiệt để xem vùng nóng.",
  clues: [
    ...SENSORS.map((item) => ({
      id: item.id,
      label: item.id,
      text: `Nhiệt ${item.heat === -1 ? "−1" : item.heat.toFixed(1)} °C · Khói ${item.smoke} ppm · Pin ${item.pin}%`,
    })),
    {
      id: "rule",
      label: "Bảng quy định",
      text: "Báo CHÁY khi nhiệt độ trên 45 °C và khói từ 300 ppm trở lên. Nhiệt −1 nghĩa là cảm biến mất tín hiệu.",
    },
  ],
  controls: [
    {
      label: "Camera nhiệt",
      min: 0,
      max: 1,
      start: 0,
      show: (value) => (value ? "bật" : "tắt"),
    },
  ],
};
