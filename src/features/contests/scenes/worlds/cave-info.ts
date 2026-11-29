import type { SceneInfo } from "../scene-info";

export const info: SceneInfo = {
  hint: "Bấm vào từng khoang để xem ô nhớ. Kéo thanh để robot đi sâu vào hang. Màu đỏ là chỗ bộ nhớ bị dùng sai.",
  clues: [
    {
      id: "k1",
      label: "1. Ba viên pin",
      text: "a, b, c là ba viên pin thật. x, y màu đỏ là bản sao trong hàm: đổi chỗ bản sao thì pin thật vẫn đứng yên.",
    },
    {
      id: "k2",
      label: "2. Vực sâu nhất",
      text: "Mảng có 5 ô: 3 8 6 20 18. Con trỏ p đi tiếp ra ngoài ô cuối, đọc vào vùng nhớ không thuộc mảng.",
    },
    {
      id: "k3",
      label: "3. Các khoang đã sập",
      text: "Danh sách liên kết: −4 → 7 → −2 → −9 → 5 → 8. Nút đỏ mang mã âm, phải gỡ khỏi danh sách.",
    },
    {
      id: "k4",
      label: "4. Hộp đen",
      text: "Hộp có 3 ô, lần lượt ghi 4 8 1 9 2 6 5 và quay vòng. Cảnh chỉ chiếu năm lần ghi đầu. Mũi tên chỉ ô sắp bị ghi đè.",
    },
  ],
  controls: [
    {
      label: "Robot",
      min: 0,
      max: 4,
      start: 0,
      show: (value) => (value ? `khoang ${value}` : "toàn cảnh"),
    },
  ],
};
