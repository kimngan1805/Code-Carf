import { parseKeyAnswers } from "@/features/grading/contest-quiz";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getParticipantDetail } from "@/features/admin/contest-read";
import { formatContestDate } from "@/features/contests/time";
import { formatStageTime } from "@/features/contests/components/stage-time";
import { AppError } from "@/lib/errors";

export const metadata = { title: "Hồ sơ thí sinh · Code Carf" };

const EVENTS: Record<string, string> = {
  TAB_SWITCH: "Chuyển tab",
  WINDOW_BLUR: "Rời cửa sổ",
  FULLSCREEN_EXIT: "Thoát toàn màn hình",
  PASTE: "Dán nội dung",
  FACE_MISSING: "Không thấy khuôn mặt",
  FACE_MISMATCH: "Khuôn mặt không khớp",
  MULTIPLE_FACES: "Nhiều khuôn mặt",
};

const letter = (index: number) =>
  index < 0 ? "bỏ trống" : String.fromCharCode(65 + index);

export default async function ParticipantPage({
  params,
}: {
  params: Promise<{ slug: string; userId: string }>;
}) {
  const { slug, userId } = await params;
  const { person, stages, events, contest } = await getParticipantDetail(
    slug,
    userId,
  ).catch((error: unknown) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
  return (
    <div className="space-y-5">
      <Link
        href={`/admin/contests/${slug}/participants`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Danh sách thí sinh
      </Link>
      <section className="rounded-2xl border bg-background p-5 sm:p-6">
        <h2 className="text-xl font-bold">{person.name}</h2>
        <p className="text-sm text-muted-foreground">
          {person.email} · đăng ký {formatContestDate(person.joinedAt)}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Trạng thái", person.stateNote],
            ["Điểm vòng gần nhất", person.totalScore ?? "—"],
            ["Hạng", person.rank ?? "—"],
            ["Cảnh báo", `${person.violations}/${contest.violationThreshold}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-muted/60 p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        {person.disqualifiedReason && (
          <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            Truất quyền: {person.disqualifiedReason}
          </p>
        )}
      </section>
      {stages.length === 0 && (
        <p className="rounded-2xl border border-dashed bg-background p-6 text-center text-sm text-muted-foreground">
          Thí sinh chưa vào thi chặng nào.
        </p>
      )}
      {stages.map((stage) => (
        <section
          key={stage.id}
          className="rounded-2xl border bg-background p-5 sm:p-6"
        >
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-accent-strong">
                {stage.round}
              </p>
              <h3 className="text-lg font-bold">
                Chặng {stage.number}: {stage.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {stage.attempt
                  ? `Vào thi ${formatContestDate(stage.attempt.startedAt)}`
                  : "Không vào thi"}
              </p>
            </div>
            {stage.result && (
              <p className="text-right text-sm">
                <strong>
                  {stage.result.score}/{stage.maxScore} điểm
                </strong>
                <span className="block text-xs text-muted-foreground">
                  hạng {stage.result.rank} ·{" "}
                  {formatStageTime(stage.result.timeMs)} · tổng vòng{" "}
                  {stage.result.totalScore}
                </span>
              </p>
            )}
          </div>
          <ul className="mt-4 space-y-2">
            {stage.exercises.map(({ submission, ...exercise }) => (
              <li key={exercise.id} className="rounded-xl border p-3 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-semibold">{exercise.title}</span>
                  <span className="tabular-nums">
                    {submission
                      ? `${submission.score ?? 0}/${exercise.points} điểm`
                      : "Chưa nộp"}
                  </span>
                </div>
                {submission && (
                  <>
                    <p className="text-xs text-muted-foreground">
                      {submission.autoSubmitted ? "Tự nộp" : "Nộp"} lúc{" "}
                      {formatContestDate(submission.createdAt)} ·{" "}
                      {submission.feedback ?? "Đang chấm"}
                    </p>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-xs font-semibold text-primary">
                        Xem bài làm
                      </summary>
                      {submission.exercise.kind === "QUIZ" ? (
                        <ol className="mt-2 space-y-1 text-xs">
                          {submission.exercise.quizQuestions.map(
                            (question, index) => {
                              const chosen =
                                submission.quizAnswers[index] ?? -1;
                              return (
                                <li key={index}>
                                  Câu {index + 1}:{" "}
                                  {question.keys.length
                                    ? `điền "${parseKeyAnswers(submission.source, index + 1)[index]}", đáp án "${question.keys[0]}"`
                                    : `chọn ${letter(chosen)}, đáp án ${letter(question.answer)}`}{" "}
                                  <span
                                    className={
                                      chosen === question.answer
                                        ? "font-semibold text-success"
                                        : "font-semibold text-destructive"
                                    }
                                  >
                                    {chosen === question.answer
                                      ? "đúng"
                                      : "sai"}
                                  </span>
                                </li>
                              );
                            },
                          )}
                        </ol>
                      ) : (
                        <pre className="mt-2 max-h-96 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs">
                          {submission.source}
                        </pre>
                      )}
                    </details>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="rounded-2xl border bg-background p-5 sm:p-6">
        <h3 className="text-lg font-bold">Giám sát</h3>
        {events.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Không ghi nhận hành vi bất thường.
          </p>
        ) : (
          <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto text-sm">
            {events.map((event) => (
              <li key={event.id} className="flex justify-between gap-3">
                <span>{EVENTS[event.type] ?? event.type}</span>
                <span className="text-muted-foreground">
                  {formatContestDate(event.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
