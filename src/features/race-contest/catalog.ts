/** Ba cuộc thi đua code, luôn mở. Thông tin nằm trong code nên không cần nạp dữ liệu. */
export const RACE_CONTESTS = [
  {
    slug: "cpp",
    setId: "cpp",
    title: "Đua Code C++",
    tagline: "Vòng lặp, mảng, hàm và những lỗi kinh điển trên biển.",
    topics: ["C++", "Mảng", "Hàm"],
  },
  {
    slug: "python",
    setId: "python",
    title: "Đua Code Python",
    tagline: "Danh sách, từ điển, hàm và lỗi kiểu dữ liệu giữa gió mùa.",
    topics: ["Python", "Danh sách", "Từ điển"],
  },
  {
    slug: "thuat-toan",
    setId: "thuat-toan",
    title: "Đua Code Thuật toán",
    tagline: "Tìm nhị phân, ngăn xếp, đệ quy và đồ thị cùng vượt sóng.",
    topics: ["Thuật toán", "Cấu trúc dữ liệu"],
  },
] as const;

export type RaceContest = (typeof RACE_CONTESTS)[number];

export const RACE_MINUTES_CONTEST = 5;
export const ENTRY_SIZES = [1, 2, 3, 4] as const;

export const findRaceContest = (slug: unknown) =>
  RACE_CONTESTS.find((item) => item.slug === slug) ?? null;

export const raceHref = (slug: string) => `/contests/dua-code/${slug}`;

export const formatRaceTime = (ms: number) => {
  const seconds = Math.max(0, Math.round(ms / 100) / 10);
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds - minutes * 60).toFixed(1).padStart(4, "0")}`;
};
