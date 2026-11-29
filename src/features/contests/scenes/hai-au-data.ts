/** Dữ kiện vụ tàu Hải Âu (chặng 1). Dùng chung cho cảnh 3D, bảng dữ kiện và test kiểm đề. */
export type Cargo = {
  id: string;
  side: "port" | "starboard";
  goods: string;
  kg: number;
  color: number;
};

export const CARGO: Cargo[] = [
  { id: "A1", side: "port", goods: "Gạo", kg: 2950, color: 0xe4572e },
  { id: "A2", side: "port", goods: "Máy bơm", kg: 4800, color: 0x1f6fd1 },
  { id: "A3", side: "port", goods: "Gạch men", kg: 3900, color: 0xf2b134 },
  { id: "B1", side: "starboard", goods: "Vải", kg: 1900, color: 0x2a9d8f },
  { id: "B2", side: "starboard", goods: "Cà phê", kg: 2700, color: 0x8e5bb5 },
  { id: "B3", side: "starboard", goods: "Trà", kg: 2850, color: 0xd94f70 },
];

export const LIMIT_KG = 18_000;
export const MAX_LEAN_KG = 500;

export const sideName = (side: Cargo["side"]) =>
  side === "port" ? "mạn trái" : "mạn phải";

/** Thẻ dữ kiện không phải container. */
export const EXTRA_CLUES = [
  {
    id: "cabin",
    label: "Màn hình buồng lái",
    text: "Phần mềm cân hàng v1.0 · 6 container · Kết luận: AN TOAN.",
  },
  {
    id: "mark",
    label: "Biển quy định ở cầu cảng",
    text: "Tàu Hải Âu: tổng hàng không quá 18 000 kg. Hai mạn lệch nhau không quá 500 kg.",
  },
];

export type Loading = { slots: (string | null)[]; dock: string[] };

export const startLoading = (): Loading => ({
  slots: CARGO.map((item) => item.id),
  dock: [],
});

export const cargo = (id: string) => CARGO.find((item) => item.id === id)!;

/** Ô 0–2 ở mạn trái, 3–5 ở mạn phải. */
export function weigh({ slots }: Loading) {
  const sum = (ids: (string | null)[]) =>
    ids.reduce((total, id) => total + (id ? cargo(id).kg : 0), 0);
  const port = sum(slots.slice(0, 3));
  const starboard = sum(slots.slice(3));
  return { port, starboard, total: port + starboard };
}

export function swap(loading: Loading, a: string, b: string): Loading {
  return {
    ...loading,
    slots: loading.slots.map((id) => (id === a ? b : id === b ? a : id)),
  };
}

export function toggleDock(loading: Loading, id: string): Loading {
  if (loading.dock.includes(id)) {
    // Đưa về đúng ô cũ, ô đó đã có thùng khác thì vào ô trống đầu tiên.
    const home = CARGO.findIndex((item) => item.id === id);
    const slot =
      loading.slots[home] === null ? home : loading.slots.indexOf(null);
    return {
      dock: loading.dock.filter((item) => item !== id),
      slots: loading.slots.map((item, index) => (index === slot ? id : item)),
    };
  }
  return {
    dock: [...loading.dock, id],
    slots: loading.slots.map((item) => (item === id ? null : item)),
  };
}
