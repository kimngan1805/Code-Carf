import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * Đề 8 chặng của "Đảo Kho Báu C++" (khớp với ISLAND_STAGES trong
 * src/features/contest-showcase/catalog.ts). Đề thật kèm đáp án nằm ở
 * prisma/private/treasure-island.json, không đưa lên git vì kho mã công khai. Máy không có file đó
 * (CI, người khác tải mã về) dùng đề mẫu để mọi thứ vẫn chạy được.
 */
export type CodeStageExercise = {
  kind: "CODE";
  title: string;
  prompt: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  testCases: { input: string; expected: string; isHidden: boolean }[];
};

export type QuizStageExercise = {
  kind: "QUIZ";
  title: string;
  prompt: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  questions: {
    prompt: string;
    options: string[];
    /** Vị trí đáp án đúng trong `options`. */
    answer: number;
    /** Có key thì thí sinh điền chữ thay vì chọn. */
    keys: string[];
    explanation: string;
  }[];
};

export type StageExercise = CodeStageExercise | QuizStageExercise;

export type SeedStage = {
  /** Số chặng trên bản đồ (khớp ISLAND_STAGES và ISLAND_STAGE_WINDOWS). */
  number: number;
  name: string;
  exercises: StageExercise[];
};

const FILE = path.join(process.cwd(), "prisma/private/treasure-island.json");

/** false = đang dùng đề mẫu. */
export const hasPrivateIsland = existsSync(FILE);

const real = hasPrivateIsland
  ? (JSON.parse(readFileSync(FILE, "utf8")) as {
      stages: SeedStage[];
      solutions: Record<string, string>;
    })
  : null;

const sample = (title: string): StageExercise => ({
  kind: "QUIZ",
  title,
  difficulty: "EASY",
  prompt: "Đề mẫu. Đề thật nằm ở prisma/private, không có trong kho mã.",
  questions: [
    {
      prompt: "Giá trị của 7 / 2 trong C++ là bao nhiêu?",
      options: [],
      answer: 0,
      keys: ["3"],
      explanation: "Chia hai số nguyên bỏ phần lẻ.",
    },
    {
      prompt: "Kiểu nào lưu được số 3.14?",
      options: ["int", "double", "bool"],
      answer: 1,
      keys: [],
      explanation: "double lưu số thực.",
    },
  ],
});

const sampleStages = (): SeedStage[] =>
  (
    [
      ["Bến cảng khởi hành", 1],
      ["Rừng biến số", 1],
      ["Hồ vòng lặp", 1],
      ["Đền hàm", 5],
      ["Hang con trỏ", 4],
      ["Tượng đá OOP", 2],
      ["Kim tự tháp thuật toán", 2],
      ["Núi lửa trùm cuối", 1],
    ] as const
  ).map(([name, count], index) => ({
    number: index + 1,
    name,
    exercises: Array.from({ length: count }, (_, n) =>
      sample(`Chặng ${index + 1} · Bài mẫu ${n + 1}`),
    ),
  }));

/** Đề của 8 chặng theo thứ tự; khung giờ và top N nằm trong ISLAND_STAGE_WINDOWS. */
export const TREASURE_ISLAND_STAGES: SeedStage[] =
  real?.stages ?? sampleStages();

/** Thứ tự làm bài: hết chặng 1 rồi đến chặng 2, ... chặng 8. */
export const TREASURE_ISLAND_EXERCISES: StageExercise[] =
  TREASURE_ISLAND_STAGES.flatMap((stage) => stage.exercises);

/** Lời giải đúng của các bài code (theo tên bài), cho thí sinh ảo của bản demo. */
export const ISLAND_SOLUTIONS: Record<string, string> = real?.solutions ?? {};
