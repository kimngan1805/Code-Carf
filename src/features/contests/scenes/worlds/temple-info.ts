import type { SceneInfo } from "../scene-info";

export const DOORS = ["Đầu đọc thẻ", "Bảng trực", "Tủ kính", "Cửa xoay", "Két"];

export const info: SceneInfo = {
  hint: "Bấm vào thiết bị ở từng lớp cửa để xem dữ kiện. Kéo thanh để đi sâu vào đền.",
  clues: [
    {
      id: "d1",
      label: "1. Đầu đọc thẻ",
      text: "Thẻ mẫu 4006381333931. 12 số đầu nhân xen kẽ 1 và 3 rồi cộng lại, số cuối là số kiểm tra.",
    },
    {
      id: "d2",
      label: "2. Bảng trực đêm",
      text: "Ca trực mẫu: 0–480, 450–900, 1000–1440 (phút trong ngày).",
    },
    {
      id: "d3",
      label: "3. Tủ kính cổ vật",
      text: "Nhiệt độ mẫu: 17 18 20 22 23 19 21 20 18. Tranh lụa an toàn từ 18 đến 22 độ.",
    },
    {
      id: "d4",
      label: "4. Cửa xoay",
      text: "Nhật ký mẫu: V V R V V R R. V là vào, R là ra.",
    },
    {
      id: "d5",
      label: "5. Két xoay",
      text: "Mật mã mẫu: 90 10 60 60. Núm đang ở vạch 0, các vạch 0–99 nối vòng.",
    },
  ],
  controls: [
    {
      label: "Đi vào",
      min: 0,
      max: 5,
      start: 0,
      show: (value) => (value ? `lớp cửa ${value}` : "toàn cảnh"),
    },
  ],
};
