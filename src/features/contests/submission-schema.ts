import { z } from "zod";
import { MAX_KEY_LENGTH } from "@/features/quiz/keys";
import { submissionLanguages } from "@/features/grading/languages";
import { MAX_SOURCE_LENGTH } from "@/features/grading/submit";

export const contestSubmissionSchema = z.object({
  exerciseId: z.string().min(1).max(100),
  language: z.enum(submissionLanguages),
  source: z
    .string()
    .min(1)
    .max(MAX_SOURCE_LENGTH)
    .refine((value) => value.trim().length > 0),
});

/** Bài trắc nghiệm trong phòng thi: mỗi câu là vị trí đã chọn (-1 là bỏ trống) hoặc chữ đã điền. */
export const contestQuizSubmissionSchema = z
  .object({
    exerciseId: z.string().min(1).max(100),
    answers: z
      .array(
        z.union([
          z.number().int().min(-1).max(20),
          z.string().max(MAX_KEY_LENGTH * 2),
        ]),
      )
      .min(1)
      .max(100),
  })
  .strict();
