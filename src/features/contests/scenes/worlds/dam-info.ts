import type { SceneInfo } from "../scene-info";

export const INFLOW = [6, 8, 12, 9, 5, 3, 2, 1];

export const info: SceneInfo = {
  hint: "Bấm phao 1 đến 8 để đọc nước vào từng giờ. Kéo thanh mực nước để hình dung đập.",
  clues: [
    ...INFLOW.map((value, index) => ({
      id: `g${index + 1}`,
      label: `Giờ ${index + 1}`,
      text: `Nước vào trong giờ ${index + 1}: ${value} m.`,
    })),
    {
      id: "rule",
      label: "Bảng vận hành",
      text: "Mực nước ban đầu 82 m. Mỗi giờ nước vào trước, sau đó phần mềm quyết định xả. Sau khi xả mà vẫn trên 95 m thì hú còi sơ tán.",
    },
  ],
  controls: [
    {
      label: "Mực nước thử",
      min: 75,
      max: 108,
      start: 82,
      show: (value) => `${value} m`,
    },
  ],
};
