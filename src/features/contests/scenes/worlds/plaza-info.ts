import type { SceneInfo } from "../scene-info";

export const info: SceneInfo = {
  hint: "Bấm vào quầy vé và từng khối tượng để xem số liệu mẫu. Kéo thanh để nâng khối, xem mặt nào không sơn.",
  clues: [
    {
      id: "ticket",
      label: "Quầy vé",
      text: "Người lớn trả đủ, học sinh 50%, người cao tuổi 70%. Vé đoàn từ 10 người trở lên giảm 20%.",
    },
    {
      id: "box",
      label: "1. Khối hộp",
      text: "HOP 2 3 4: đáy 2 × 3 m, cao 4 m. Không sơn mặt đáy chạm đất.",
    },
    {
      id: "ball",
      label: "2. Khối cầu",
      text: "CAU 1.5: bán kính 1.5 m, treo lơ lửng nên sơn hết.",
    },
    {
      id: "tube",
      label: "3. Khối trụ",
      text: "TRU 1 5: bán kính đáy 1 m, cao 5 m. Không sơn mặt đáy chạm đất.",
    },
    {
      id: "paint",
      label: "Thùng sơn",
      text: "Một lít sơn phủ được 8 m². In tổng số lít với 2 chữ số thập phân.",
    },
  ],
  controls: [
    {
      label: "Nâng khối",
      min: 0,
      max: 10,
      start: 0,
      show: (value) => `${value * 10}%`,
    },
  ],
};
