import { writeFileSync } from "node:fs";
import { fenceCode } from "../src/features/contests/code-blocks";
import { sampleContestSeeds } from "../src/features/contest-showcase/catalog";
import {
  ISLAND_STAGE_WINDOWS,
  TREASURE_ISLAND_SLUG,
  treasureIslandSchedule,
} from "../src/features/contest-showcase/treasure-island-schedule";
import {
  hasPrivateIsland,
  TREASURE_ISLAND_STAGES,
} from "./seed-treasure-island";

/**
 * Sinh prisma/supabase-dao-kho-bau.sql từ đề trong seed để dán vào Supabase SQL Editor.
 * Chạy: npx tsx prisma/export-island-sql.ts
 */
if (!hasPrivateIsland)
  throw new Error("Thiếu prisma/private/treasure-island.json.");
const seed = sampleContestSeeds().find(
  (item) => item.slug === TREASURE_ISLAND_SLUG,
)!;
const text = (value: string) => `'${value.replaceAll("'", "''")}'`;
const list = (items: string[]) =>
  `ARRAY[${items.map(text).join(", ")}]::text[]`;
const pad = (n: number) => String(n).padStart(2, "0");
const exercises: string[] = [];
const questions: string[] = [];
const tests: string[] = [];
const ids: string[] = [];
for (const stage of TREASURE_ISLAND_STAGES)
  for (const item of stage.exercises) {
    const id = `dao-kho-bau-3d-${pad(ids.length + 1)}`;
    ids.push(id);
    const prompt = item.kind === "CODE" ? fenceCode(item.prompt) : item.prompt;
    exercises.push(
      `(${text(id)}, ${ids.length}, ${text(item.title)}, ${text(prompt)}, '${item.kind}', '${item.difficulty}')`,
    );
    if (item.kind === "QUIZ")
      item.questions.forEach((question, index) =>
        questions.push(
          `(${text(`${id}-q${pad(index + 1)}`)}, ${text(id)}, ${index}, ${text(question.prompt)}, ${list(question.options)}, ${question.answer}, ${list(question.keys)}, ${text(question.explanation)})`,
        ),
      );
    else
      item.testCases.forEach((test, index) =>
        tests.push(
          `(${text(`${id}-t${pad(index + 1)}`)}, ${text(id)}, ${text(test.input)}, ${text(test.expected)}, ${test.isHidden})`,
        ),
      );
  }
const stages = ISLAND_STAGE_WINDOWS.map((window) => {
  const stage = TREASURE_ISLAND_STAGES.find(
    (item) => item.number === window.number,
  )!;
  const minute = (after: number) => window.day * 1440 + after;
  return `(${stage.number}, ${text(stage.name)}, ${text(window.round)}, ${stage.exercises.length}, ${window.durationMinutes}, ${window.advanceTop ?? "NULL"}, ${minute(window.opensAfter)}, ${minute(window.closesAfter)})`;
});
const total = treasureIslandSchedule(0).durationMinutes;
const rows = (list: string[]) => list.map((row) => `    ${row}`).join(",\n");

writeFileSync(
  "prisma/supabase-dao-kho-bau.sql",
  `-- ============================================================================
-- CODE CARF: đề thi Đảo Kho Báu C++ (8 chặng, ${ids.length} bài, ${questions.length} câu chọn đáp án và điền key, ${tests.length} test)
--
-- CÁCH CHẠY: Supabase > SQL Editor > New query > dán TOÀN BỘ file này > Run.
-- Chạy SAU KHI đã deploy bản code có cảnh 3D (bản deploy tự thêm cột còn thiếu).
-- Lỗi ở đâu thì hủy hết, không để lại dữ liệu dở. Chạy xong hiện bảng tổng kết.
--
-- AN TOÀN: chỉ động tới cuộc thi Đảo Kho Báu C++. Tự dừng nếu đã có người vào thi hoặc
-- nộp bài. Giữ nguyên tài khoản, người đã đăng ký, các cuộc thi và lộ trình khác. Chưa có cuộc
-- thi thì tạo bản nháp; đã có thì giữ trạng thái xuất bản. Chặng 1 chưa mở thì giữ lịch cũ,
-- ngược lại xếp lịch mới (3 tối liền, từ 19:00 gần nhất còn cách ít nhất 6 tiếng).
-- Chạy lại lần hai sẽ không làm gì, để không đè lên đề ban tổ chức đã sửa trên web.
--
-- FILE CÓ ĐÁP ÁN, đừng gửi cho thí sinh. Sinh tự động bởi prisma/export-island-sql.ts.
-- ============================================================================
DO $island$
DECLARE
  -- Đổi thành true nếu muốn đè lại đề đã nạp (mất các chỉnh sửa đề trên web).
  v_ghi_de boolean := false;

  v_contest text; v_first timestamp(3); v_old text[]; v_keep boolean;
  v_now timestamp := now() AT TIME ZONE 'UTC';
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('code-carf-dao-kho-bau'));
  IF (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public'
        AND (table_name, column_name) IN (('ContestStage','round'), ('ContestStage','opensAt'),
          ('ContestParticipant','disqualifiedAt'), ('ContestStageResult','totalScore'), ('QuizQuestion','keys'))) < 5
     OR to_regclass('public."ContestLog"') IS NULL THEN
    RAISE EXCEPTION 'Database chưa có đủ cột của phần thi đấu. Hãy deploy bản code mới trước rồi chạy lại file này. Chưa có gì bị thay đổi.';
  END IF;

  SELECT "id" INTO v_contest FROM public."Contest" WHERE "slug" = ${text(seed.slug)} FOR UPDATE;
  IF v_contest IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM public."Submission" WHERE "contestId" = v_contest)
       OR EXISTS (SELECT 1 FROM public."ContestDraft" WHERE "contestId" = v_contest)
       OR EXISTS (SELECT 1 FROM public."ContestParticipant" WHERE "contestId" = v_contest AND "startedAt" IS NOT NULL)
       OR EXISTS (SELECT 1 FROM public."ContestStageAttempt" a JOIN public."ContestStage" s ON s."id" = a."stageId" WHERE s."contestId" = v_contest)
       OR EXISTS (SELECT 1 FROM public."ContestStageResult" r JOIN public."ContestStage" s ON s."id" = r."stageId" WHERE s."contestId" = v_contest) THEN
      RAISE EXCEPTION 'Đảo Kho Báu C++ đã có người vào thi, không thay đề để giữ nguyên kết quả. Chưa có gì bị thay đổi.';
    END IF;
    IF NOT v_ghi_de AND EXISTS (SELECT 1 FROM public."ContestExercise" WHERE "contestId" = v_contest AND starts_with("exerciseId", 'dao-kho-bau-3d-')) THEN
      RAISE NOTICE 'Đề đã được nạp từ trước, không thay đổi gì.';
      RETURN;
    END IF;
  ELSE
    v_contest := gen_random_uuid()::text;
    INSERT INTO public."Contest" ("id","slug","title","description","status","durationMinutes","creatorId")
    VALUES (v_contest, ${text(seed.slug)}, ${text(seed.title)}, ${text(seed.description)}, 'DRAFT', ${total},
      (SELECT u."id" FROM public."User" u JOIN public."Role" r ON r."id" = u."roleId" WHERE r."name"::text = 'ADMIN' ORDER BY u."createdAt" LIMIT 1));
  END IF;

  -- Gỡ đề cũ; chỉ xóa bài soạn riêng cho cuộc thi và không dùng ở nơi nào khác.
  SELECT array_agg("exerciseId") INTO v_old FROM public."ContestExercise" WHERE "contestId" = v_contest;
  DELETE FROM public."ContestExercise" WHERE "contestId" = v_contest;
  DELETE FROM public."Exercise" e WHERE e."id" = ANY(v_old)
    AND e."roomId" IS NULL AND e."creatorId" IS NULL
    AND NOT EXISTS (SELECT 1 FROM public."ContestExercise" c WHERE c."exerciseId" = e."id")
    AND NOT EXISTS (SELECT 1 FROM public."Submission" s WHERE s."exerciseId" = e."id")
    AND NOT EXISTS (SELECT 1 FROM public."ExerciseReport" r WHERE r."exerciseId" = e."id");
  IF EXISTS (SELECT 1 FROM public."Exercise" WHERE starts_with("id", 'dao-kho-bau-3d-')) THEN
    RAISE EXCEPTION 'Một số bài của Đảo Kho Báu đang được dùng ở nơi khác nên không thay được. Chưa có gì bị thay đổi.';
  END IF;

  INSERT INTO public."Exercise" ("id","title","prompt","kind","difficulty")
  SELECT x.id, x.title, x.prompt, x.kind::public."ExerciseKind", x.difficulty::public."Difficulty" FROM (VALUES
${rows(exercises)}
  ) AS x(id, pos, title, prompt, kind, difficulty);

  INSERT INTO public."ContestExercise" ("contestId","exerciseId","position")
  SELECT v_contest, "id", right("id", 2)::int FROM public."Exercise" WHERE starts_with("id", 'dao-kho-bau-3d-');

  INSERT INTO public."QuizQuestion" ("id","exerciseId","position","prompt","options","answer","keys","explanation") VALUES
${rows(questions)};

  INSERT INTO public."TestCase" ("id","exerciseId","input","expected","isHidden") VALUES
${rows(tests)};

  -- Lịch: 19:00 giờ Việt Nam là 12:00 UTC.
  v_keep := (SELECT count(*) FROM public."ContestStage" WHERE "contestId" = v_contest) = 8
    AND (SELECT "opensAt" > v_now AND "closesAt" IS NOT NULL FROM public."ContestStage" WHERE "contestId" = v_contest AND "number" = 1);
  v_first := date_trunc('day', v_now) + interval '12 hours';
  WHILE v_first < v_now + interval '6 hours' LOOP
    v_first := v_first + interval '1 day';
  END LOOP;

  INSERT INTO public."ContestStage" ("id","contestId","number","name","round","exerciseCount","durationMinutes","advanceTop","opensAt","closesAt","finalizedAt")
  SELECT gen_random_uuid()::text, v_contest, s.number, s.name, s.round, s.count, s.minutes, s.top::int,
    v_first + make_interval(mins => s.opens), v_first + make_interval(mins => s.closes), NULL
  FROM (VALUES
${rows(stages)}
  ) AS s(number, name, round, count, minutes, top, opens, closes)
  ON CONFLICT ("contestId","number") DO UPDATE SET
    "name" = excluded."name",
    "exerciseCount" = excluded."exerciseCount",
    "round" = CASE WHEN v_keep THEN "ContestStage"."round" ELSE excluded."round" END,
    "durationMinutes" = CASE WHEN v_keep THEN "ContestStage"."durationMinutes" ELSE excluded."durationMinutes" END,
    "advanceTop" = CASE WHEN v_keep THEN "ContestStage"."advanceTop" ELSE excluded."advanceTop" END,
    "opensAt" = CASE WHEN v_keep THEN "ContestStage"."opensAt" ELSE excluded."opensAt" END,
    "closesAt" = CASE WHEN v_keep THEN "ContestStage"."closesAt" ELSE excluded."closesAt" END,
    "finalizedAt" = NULL;
  IF NOT coalesce(v_keep, false) THEN
    UPDATE public."Contest" SET
      "startsAt" = v_now - interval '1 day',
      "endsAt" = v_first,
      "examStartsAt" = v_first,
      "examEndsAt" = v_first + make_interval(mins => ${total}),
      "durationMinutes" = ${total}
    WHERE "id" = v_contest;
  END IF;
END
$island$;

SELECT s."number" AS "Chặng", s."name" AS "Tên", c."status"::text AS "Trạng thái",
  to_char(s."opensAt" + interval '7 hours', 'HH24:MI DD/MM') AS "Mở (giờ VN)",
  count(DISTINCT e."id") AS "Số bài",
  count(DISTINCT q."id") AS "Câu hỏi",
  count(DISTINCT t."id") AS "Test"
FROM public."Contest" c
JOIN public."ContestStage" s ON s."contestId" = c."id"
LEFT JOIN public."ContestExercise" x ON x."contestId" = c."id"
  AND x."position" > (SELECT coalesce(sum(b."exerciseCount"), 0) FROM public."ContestStage" b WHERE b."contestId" = c."id" AND b."number" < s."number")
  AND x."position" <= (SELECT sum(b."exerciseCount") FROM public."ContestStage" b WHERE b."contestId" = c."id" AND b."number" <= s."number")
LEFT JOIN public."Exercise" e ON e."id" = x."exerciseId"
LEFT JOIN public."QuizQuestion" q ON q."exerciseId" = e."id"
LEFT JOIN public."TestCase" t ON t."exerciseId" = e."id"
WHERE c."slug" = ${text(seed.slug)}
GROUP BY c."id", c."status", s."id" ORDER BY s."number";
`,
);
console.log(
  `Đã ghi prisma/supabase-dao-kho-bau.sql: ${ids.length} bài, ${questions.length} câu hỏi, ${tests.length} test.`,
);
