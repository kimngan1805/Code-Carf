import { earlierInRound } from "@/features/contests/stages";

export type ScheduleStage = {
  number: number;
  round: string;
  opensAt: Date | null;
  closesAt: Date | null;
  durationMinutes: number;
  advanceTop: number | null;
};

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/**
 * Xếp lịch nhanh cho mọi chặng: mỗi chặng mở `windowMinutes`, cách nhau `gapMinutes`. Chọn
 * `dayPerRound` thì mỗi vòng bắt đầu cùng giờ ở một ngày kế tiếp.
 */
export function quickSchedule<T extends ScheduleStage>(
  stages: T[],
  options: {
    firstOpensAt: Date;
    windowMinutes: number;
    gapMinutes: number;
    durationMinutes: number;
    dayPerRound: boolean;
  },
) {
  let cursor = +options.firstOpensAt;
  let day = 0;
  return stages.map((stage, index) => {
    if (
      options.dayPerRound &&
      index > 0 &&
      stage.round !== stages[index - 1].round
    ) {
      day += 1;
      // Vòng trước kéo dài quá một ngày thì lùi thêm ngày để không chồng giờ.
      while (+options.firstOpensAt + day * DAY < cursor) day += 1;
      cursor = +options.firstOpensAt + day * DAY;
    }
    const opensAt = new Date(cursor);
    const closesAt = new Date(cursor + options.windowMinutes * MINUTE);
    cursor = +closesAt + options.gapMinutes * MINUTE;
    return {
      ...stage,
      opensAt,
      closesAt,
      durationMinutes: options.durationMinutes,
    };
  });
}

/** Dời các chặng sau `index` để không chặng nào mở trước khi chặng liền trước đóng. */
export function pushLaterStages<T extends ScheduleStage>(
  stages: T[],
  index: number,
) {
  const next = [...stages];
  for (let i = index + 1; i < next.length; i++) {
    const previous = next[i - 1];
    const stage = next[i];
    if (!previous.closesAt || !stage.opensAt || !stage.closesAt) continue;
    const overlap = +previous.closesAt - +stage.opensAt;
    if (overlap <= 0) break;
    next[i] = {
      ...stage,
      opensAt: new Date(+stage.opensAt + overlap),
      closesAt: new Date(+stage.closesAt + overlap),
    };
  }
  return next;
}

export type CheckItem = { label: string; ok: boolean; hint: string };

/** Những điều kiện cần có trước khi xuất bản; mục nào chưa đạt thì kèm việc cần làm. */
export function publishChecklist(
  contest: {
    title: string;
    description: string;
    startsAt: Date | null;
    endsAt: Date | null;
  },
  stages: (ScheduleStage & {
    exercises: { kind: string; title: string; ready: boolean }[];
  })[],
  grader: "mock" | "judge0" | "local",
  now: number,
): CheckItem[] {
  const empty = stages.filter((stage) => stage.exercises.length === 0);
  const broken = stages.flatMap((stage) =>
    stage.exercises.filter((exercise) => !exercise.ready),
  );
  const unscheduled = stages.filter(
    (stage) => !stage.opensAt || !stage.closesAt,
  );
  const overlap = stages.find(
    (stage, index) =>
      index > 0 &&
      stage.opensAt &&
      stages[index - 1].closesAt &&
      +stage.opensAt < +stages[index - 1].closesAt!,
  );
  const first = stages[0]?.opensAt ?? null;
  const noCut = stages.filter(
    (stage, index) =>
      index < stages.length - 1 &&
      stages[index + 1].round !== stage.round &&
      stage.advanceTop === null,
  );
  const hasCode = stages.some((stage) =>
    stage.exercises.some((exercise) => exercise.kind === "CODE"),
  );
  return [
    {
      label: "Tên và giới thiệu cuộc thi",
      ok: !!contest.title.trim() && !!contest.description.trim(),
      hint: "Điền tên và đoạn giới thiệu ở tab Thông tin.",
    },
    {
      label: `${stages.length} chặng đều có đề`,
      ok: stages.length > 0 && empty.length === 0,
      hint: `Chưa có đề: chặng ${empty.map((stage) => stage.number).join(", ")}.`,
    },
    {
      label: "Mọi bài đã có câu hỏi hoặc test chấm điểm",
      ok: broken.length === 0,
      hint: `Chưa hoàn chỉnh: ${broken.map((item) => item.title).join(", ")}.`,
    },
    {
      label: "Lịch các chặng nối tiếp nhau",
      ok: unscheduled.length === 0 && !overlap,
      hint: unscheduled.length
        ? `Chưa có lịch: chặng ${unscheduled.map((stage) => stage.number).join(", ")}.`
        : `Chặng ${overlap?.number} mở trước khi chặng trước đóng.`,
    },
    {
      label: "Chặng 1 mở ở tương lai",
      ok: !!first && +first > now,
      hint: "Dời lịch ở tab Lịch thi, giờ mở chặng 1 phải sau hiện tại.",
    },
    {
      label: "Thời gian đăng ký đóng trước khi thi",
      ok:
        !!contest.startsAt &&
        !!contest.endsAt &&
        !!first &&
        +contest.startsAt < +contest.endsAt &&
        +contest.endsAt <= +first &&
        +contest.endsAt > now,
      hint: "Đặt giờ mở, đóng đăng ký ở tab Thông tin; giờ đóng còn ở tương lai và không sau giờ mở chặng 1.",
    },
    {
      label: "Cuối mỗi vòng có số người đi tiếp",
      ok: noCut.length === 0,
      hint: `Đặt "Lấy top" cho chặng ${noCut.map((stage) => stage.number).join(", ")}.`,
    },
    {
      label: "Bộ chấm code sẵn sàng",
      ok: !hasCode || grader !== "mock",
      hint: "Bộ chấm đang ở chế độ giả lập (GRADER_ADAPTER=mock), bài code sẽ không được chấm thật.",
    },
  ];
}

/** Tổng số chặng của vòng và vị trí chặng trong vòng, vd. "chặng 2/3 của Vòng loại". */
export function placeInRound(stages: { round: string }[], index: number) {
  const before = earlierInRound(stages, index).length;
  const total = stages.filter(
    (stage) => stage.round === stages[index].round,
  ).length;
  return { position: before + 1, total };
}
