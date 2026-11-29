import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { AppError } from "@/lib/errors";
import { getContest } from "@/features/contests/service";
import { parseContestDetailTab } from "@/features/contests/tab-url";
import {
  ContestDetailTabs,
  ContestOpenLeaderboardButton,
  ContestTabProvider,
} from "@/features/contests/components/contest-detail-tabs";
import {
  ContestDetailAside,
  ContestDetailHero,
  ContestDetailTabs as ShowcaseDetailTabs,
} from "@/features/contest-showcase/components/contest-detail";
import { ContestArena } from "@/features/contest-showcase/components/contest-arenas";
import { getShowcaseContest } from "@/features/contest-showcase/service";
import {
  journeyForLearner,
  profileForStages,
} from "@/features/contest-showcase/catalog";
import { Countdown } from "@/features/contests/components/countdown";
import { ParticipationAction } from "@/features/contests/components/participation-action";
import { getContestPhase, getExamPhase } from "@/features/contests/time";
import { ContestAutoRefresh } from "@/features/contests/components/contest-auto-refresh";
import { OverallRanking } from "@/features/contests/components/overall-ranking";
import { OwnWork } from "@/features/contests/components/own-work";
import { StageStandings } from "@/features/contests/components/stage-standings";

function scheduleDate(date: Date | null) {
  if (!date) return "Chưa công bố";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

export default async function ContestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const initialTab = parseContestDetailTab(query.tab);
  const contest = await getContest(slug).catch((error: unknown) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
  const now = contest.serverNow;
  const phase = getContestPhase(contest, now);
  const examPhase = getExamPhase(contest, now);
  const attemptExpired =
    !!contest.participant?.deadlineAt && +contest.participant.deadlineAt <= now;
  const attemptClosed = !!contest.participant?.finishedAt || attemptExpired;
  const target =
    phase === "upcoming"
      ? contest.startsAt
      : phase === "live"
        ? contest.endsAt
        : examPhase === "upcoming"
          ? contest.examStartsAt
          : examPhase === "live"
            ? contest.examEndsAt
            : null;
  const countdownLabel =
    phase === "upcoming"
      ? "MỞ ĐĂNG KÝ SAU"
      : phase === "live"
        ? "ĐÓNG ĐĂNG KÝ SAU"
        : examPhase === "upcoming"
          ? "BẮT ĐẦU THI SAU"
          : "ĐÓNG LÀM BÀI SAU";
  // Thể thức đấu loại: đồng hồ và nút vào thi theo chặng kế tiếp thay vì cả 3 ngày thi.
  const staged = contest.stages.some((stage) => stage.opensAt);
  const openStage = contest.stages.find((stage) => stage.status === "open");
  const nextStage = contest.stages.find((stage) =>
    ["upcoming", "waiting", "awaiting"].includes(stage.status),
  );
  const lastResult = [...contest.stages]
    .reverse()
    .find((stage) => stage.result);
  const stageClock = !staged
    ? null
    : openStage?.closesAt
      ? {
          label: `CHẶNG ${openStage.number} ĐÓNG SAU`,
          target: new Date(openStage.closesAt),
        }
      : nextStage?.status === "upcoming" && nextStage.opensAt
        ? {
            label: `CHẶNG ${nextStage.number} MỞ SAU`,
            target: new Date(nextStage.opensAt),
          }
        : nextStage?.status === "awaiting" &&
            nextStage.closesAt &&
            +new Date(nextStage.closesAt) > now
          ? {
              label: `KẾT QUẢ CHẶNG ${nextStage.number} SAU`,
              target: new Date(nextStage.closesAt),
            }
          : null;
  const stageNote = !nextStage
    ? "Không còn chặng nào để thi"
    : nextStage.status === "upcoming"
      ? `Chặng ${nextStage.number} mở lúc ${scheduleDate(nextStage.opensAt ? new Date(nextStage.opensAt) : null)}`
      : nextStage.status === "awaiting"
        ? `Đang chờ kết quả chặng ${nextStage.number}`
        : `Chờ kết quả chặng ${nextStage.number - 1}`;
  const stageOutcome = !lastResult?.result
    ? null
    : lastResult.result.advanced
      ? lastResult.number === contest.stages.at(-1)?.number
        ? `Bạn đã hoàn thành chung kết, hạng ${contest.overall.find((entry) => entry.me)?.rank ?? lastResult.result.rank} chung cuộc!`
        : null
      : `Bạn dừng lại ở chặng ${lastResult.number}${lastResult.result.totalTimeMs != null ? `, hạng ${lastResult.result.rank} với ${lastResult.result.totalScore} điểm vòng` : ""}. Cảm ơn bạn đã tham gia!`;
  const showcase = await getShowcaseContest(slug, now);
  // Bản đồ hành trình theo tình trạng thật: khung giờ, đi tiếp hay dừng lại ở từng chặng.
  if (showcase.profile.journey)
    showcase.profile = {
      ...profileForStages(showcase.profile, contest.stages),
      journey: journeyForLearner(showcase.profile.journey, contest.stages),
    };
  const action = (
    <div id="vao-thi" className="scroll-mt-24 space-y-4">
      {contest.participant?.disqualifiedAt ? (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <strong className="block">Bạn đã bị truất quyền thi</strong>
          {contest.participant.disqualifiedReason}
        </p>
      ) : staged && contest.participant && (stageOutcome || attemptClosed) ? (
        <p className="rounded-xl bg-muted px-4 py-3 text-sm font-semibold text-primary">
          {stageOutcome ?? "Bạn đã hoàn thành lượt thi"}
        </p>
      ) : staged && contest.participant && examPhase === "live" ? (
        stageClock && (
          <div className="rounded-xl bg-secondary/40 px-4 py-3 text-center text-primary">
            <p className="mb-1 text-[11px] font-semibold">{stageClock.label}</p>
            <Countdown key={now} target={+stageClock.target} serverNow={now} />
          </div>
        )
      ) : attemptClosed ? (
        <p className="rounded-xl bg-muted px-4 py-3 text-sm font-semibold text-primary">
          {contest.participant?.finishedAt
            ? "Bạn đã hoàn thành lượt thi"
            : "Lượt làm bài của bạn đã hết giờ"}
        </p>
      ) : (
        target && (
          <div className="rounded-xl bg-secondary/40 px-4 py-3 text-center text-primary">
            <p className="mb-1 text-[11px] font-semibold">
              {contest.participant?.deadlineAt
                ? "THỜI GIAN CÒN LẠI"
                : countdownLabel}
            </p>
            <Countdown
              key={now}
              target={+(contest.participant?.deadlineAt ?? target)}
              serverNow={now}
            />
            {contest.participant?.deadlineAt && (
              <p className="mt-1 text-xs">
                Hạn nộp: {scheduleDate(contest.participant.deadlineAt)}
              </p>
            )}
          </div>
        )
      )}
      {!contest.participant?.disqualifiedAt && (
        <ParticipationAction
          slug={slug}
          phase={phase}
          examPhase={examPhase}
          registered={!!contest.participant}
          finished={!!contest.participant?.finishedAt}
          attemptStarted={!!contest.participant?.startedAt}
          attemptExpired={attemptExpired}
          durationMinutes={contest.durationMinutes}
          stage={
            staged
              ? {
                  open: openStage
                    ? {
                        number: openStage.number,
                        minutes: openStage.durationMinutes,
                      }
                    : null,
                  note: stageNote,
                }
              : null
          }
          canParticipate={contest.canParticipate}
          needsFaceCheck={
            contest.requireFaceCheck && !contest.participant?.faceVerifiedAt
          }
        />
      )}
      {contest.canParticipate && contest.participant && (
        <ContestOpenLeaderboardButton />
      )}
      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0" aria-hidden />
        {contest.requireFaceCheck
          ? "Yêu cầu camera khi vào thi"
          : "Không yêu cầu camera"}
      </p>
    </div>
  );
  const results = staged ? (
    contest.stageStandings.length > 0 ? (
      <div className="space-y-6">
        <OverallRanking
          entries={contest.overall}
          final={contest.stages.every((stage) => stage.finalized)}
        />
        <StageStandings
          key={contest.stageStandings.length}
          stages={contest.stageStandings}
        />
      </div>
    ) : (
      <p className="rounded-2xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">
        {contest.participant || !contest.canParticipate
          ? "Bảng xếp hạng hiện sau khi chặng đầu tiên chốt kết quả."
          : "Đăng ký tham gia để xem bảng xếp hạng từng chặng."}
      </p>
    )
  ) : undefined;
  const overviewContent = (
    <div className="space-y-10">
      <ContestArena contest={showcase} startHref="#vao-thi" />
      <OwnWork stages={contest.ownWork} />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <ShowcaseDetailTabs contest={showcase} signedIn />
        </div>
        <div className="order-first lg:order-none">
          <ContestDetailAside contest={showcase} action={action} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {staged && <ContestAutoRefresh slug={slug} />}
      <ContestDetailHero
        contest={showcase}
        back={{ href: "/contests", label: "Tất cả cuộc thi" }}
      />

      <ContestTabProvider key={slug} slug={slug} initialTab={initialTab}>
        <ContestDetailTabs
          canViewLeaderboard={
            contest.canParticipate && Boolean(contest.participant)
          }
          overview={overviewContent}
          leaderboard={results}
        />
      </ContestTabProvider>
    </div>
  );
}
