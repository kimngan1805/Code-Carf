import { TREASURE_ISLAND_SLUG } from "@/features/contest-showcase/treasure-island-schedule";

/**
 * Các cuộc thi đang hiện cho người dùng. Những cuộc thi khác tạm ẩn (dữ liệu vẫn giữ nguyên);
 * đặt `null` để hiện lại tất cả.
 */
export const VISIBLE_CONTESTS: readonly string[] | null = [
  TREASURE_ISLAND_SLUG,
];

export const isContestVisible = (slug: string) =>
  VISIBLE_CONTESTS === null || VISIBLE_CONTESTS.includes(slug);

/**
 * Cuộc thi mẫu vẫn trưng bày ở trang Thi đấu dù các cuộc thi khác đang ẩn, mỗi cuộc một loại.
 * Nội dung nằm trong catalog, không cần dữ liệu và không đăng ký được.
 */
export const SHOWN_SAMPLES: readonly string[] = [
  "cpp-knowledge-arena",
  "bug-hunt-java",
  "sql-detective",
  "ctf-mat-ma",
  "team-hackathon-2026",
];

export const isSampleShown = (slug: string) =>
  VISIBLE_CONTESTS === null || SHOWN_SAMPLES.includes(slug);
