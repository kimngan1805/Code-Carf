/**
 * Lịch 3 ngày của "Đảo Kho Báu C++" theo thể thức đấu loại. Mỗi chặng mở trong một khung giờ
 * chung (giờ Việt Nam); hết khung giờ thì chốt bảng xếp hạng chặng, chỉ người đi tiếp mới vào
 * được chặng sau. Top N chỉ đặt ở cuối mỗi vòng, các chặng giữa vòng ai đã vào thi đều đi tiếp.
 */
export const TREASURE_ISLAND_SLUG = "dao-kho-bau-cpp";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** 19:00 giờ Việt Nam (UTC+7) là 12:00 UTC. */
const EVENING_UTC_HOUR = 12;

export type IslandStageWindow = {
  number: number;
  round: string;
  /** Ngày thi (0, 1, 2) và giờ mở/đóng khung tính bằng phút từ 19:00 hôm đó. */
  day: number;
  opensAfter: number;
  closesAfter: number;
  /** Thời gian làm chặng kể từ lúc vào. */
  durationMinutes: number;
  /** null = ai đủ điều kiện cũng đi tiếp. */
  advanceTop: number | null;
};

export const ISLAND_STAGE_WINDOWS: IslandStageWindow[] = [
  {
    number: 1,
    round: "Vòng loại",
    day: 0,
    opensAfter: 0,
    closesAfter: 45,
    durationMinutes: 20,
    advanceTop: null,
  },
  {
    number: 2,
    round: "Vòng loại",
    day: 0,
    opensAfter: 60,
    closesAfter: 105,
    durationMinutes: 20,
    advanceTop: null,
  },
  {
    number: 3,
    round: "Vòng loại",
    day: 0,
    opensAfter: 120,
    closesAfter: 165,
    durationMinutes: 15,
    advanceTop: 60,
  },
  {
    number: 4,
    round: "Bán kết",
    day: 1,
    opensAfter: 0,
    closesAfter: 60,
    durationMinutes: 30,
    advanceTop: null,
  },
  {
    number: 5,
    round: "Bán kết",
    day: 1,
    opensAfter: 75,
    closesAfter: 120,
    durationMinutes: 25,
    advanceTop: null,
  },
  {
    number: 6,
    round: "Bán kết",
    day: 1,
    opensAfter: 135,
    closesAfter: 195,
    durationMinutes: 40,
    advanceTop: 15,
  },
  {
    number: 7,
    round: "Chung kết",
    day: 2,
    opensAfter: 0,
    closesAfter: 60,
    durationMinutes: 45,
    advanceTop: null,
  },
  {
    number: 8,
    round: "Chung kết",
    day: 2,
    opensAfter: 90,
    closesAfter: 165,
    durationMinutes: 60,
    advanceTop: null,
  },
];

/**
 * Giờ mở chặng 1. Mặc định là 19:00 (giờ Việt Nam) gần nhất còn cách ít nhất 6 tiếng, để học
 * viên kịp đăng ký. `demo` dời lịch để chặng 1 vừa mở 5 phút trước, tiện chạy thử.
 */
export function islandFirstEvening(now: number, demo = false) {
  if (demo) return now - 5 * MINUTE;
  const today = new Date(now);
  today.setUTCHours(EVENING_UTC_HOUR, 0, 0, 0);
  let start = +today;
  while (start < now + 6 * 60 * MINUTE) start += DAY;
  return start;
}

/** Khung giờ thật của từng chặng và lịch cả cuộc thi (đăng ký đóng đúng lúc chặng 1 mở). */
export function treasureIslandSchedule(now: number, demo = false) {
  const first = islandFirstEvening(now, demo);
  const stages = ISLAND_STAGE_WINDOWS.map((stage) => ({
    ...stage,
    opensAt: new Date(first + stage.day * DAY + stage.opensAfter * MINUTE),
    closesAt: new Date(first + stage.day * DAY + stage.closesAfter * MINUTE),
  }));
  const examStartsAt = stages[0].opensAt;
  const examEndsAt = stages[stages.length - 1].closesAt;
  return {
    stages,
    startsAt: new Date(Math.min(now, +examStartsAt) - DAY),
    endsAt: examStartsAt,
    examStartsAt,
    examEndsAt,
    /** Lượt thi kéo dài hết 3 ngày; mỗi chặng có đồng hồ riêng. */
    durationMinutes: Math.ceil((+examEndsAt - +examStartsAt) / MINUTE),
  };
}
