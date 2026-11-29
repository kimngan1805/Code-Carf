-- Câu điền key: có key thì thí sinh gõ đáp án thay vì chọn. Chỉ thêm cột, không đổi dữ liệu cũ.
ALTER TABLE "QuizQuestion" ADD COLUMN "keys" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
