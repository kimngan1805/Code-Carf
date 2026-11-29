import { z } from "zod";

const name = z
  .string()
  .trim()
  .min(3, "Tên lớp cần ít nhất 3 ký tự.")
  .max(80, "Tên lớp tối đa 80 ký tự.");
const description = z
  .string()
  .trim()
  .max(500, "Giới thiệu tối đa 500 ký tự.")
  .default("");

export const createClassSchema = z.object({
  name,
  description,
  pathId: z.string().min(1, "Hãy chọn lộ trình cho lớp.").max(100),
  autoAdd: z.boolean(),
  emails: z.string().max(20_000, "Danh sách email quá dài.").default(""),
});

export const updateClassSchema = z.object({
  name,
  description,
  autoAdd: z.boolean(),
  joinOpen: z.boolean(),
});

export const postSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Hãy nhập nội dung.")
    .max(3000, "Bài đăng tối đa 3.000 ký tự."),
});

export const sessionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Tên buổi học cần ít nhất 3 ký tự.")
    .max(120, "Tên buổi học tối đa 120 ký tự."),
});

export const pollSchema = z
  .object({
    question: z
      .string()
      .trim()
      .min(3, "Câu hỏi cần ít nhất 3 ký tự.")
      .max(300, "Câu hỏi tối đa 300 ký tự."),
    options: z
      .array(
        z
          .string()
          .trim()
          .min(1, "Lựa chọn không được để trống.")
          .max(120, "Mỗi lựa chọn tối đa 120 ký tự."),
      )
      .min(2, "Cần ít nhất 2 lựa chọn.")
      .max(6, "Tối đa 6 lựa chọn."),
    answer: z.number().int().min(0).nullable(),
  })
  .refine((poll) => poll.answer === null || poll.answer < poll.options.length, {
    message: "Đáp án đúng không hợp lệ.",
  });
