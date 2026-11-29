import {
  languages as allLanguages,
  type SubmissionLanguage,
} from "@/features/grading/languages";
import { TREASURE_ISLAND_SLUG } from "@/features/contest-showcase/treasure-island-schedule";

export const languages = allLanguages;
export type SolutionLanguage = SubmissionLanguage;

/** Ngôn ngữ được dùng trong cuộc thi; Đảo Kho Báu C++ chỉ nhận C++. */
export function contestLanguages(slug: string) {
  return slug === TREASURE_ISLAND_SLUG
    ? allLanguages.filter((item) => item.id === "cpp")
    : allLanguages;
}
