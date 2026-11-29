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
