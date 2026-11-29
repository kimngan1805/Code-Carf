"use client";

import { useState } from "react";
import {
  LoaderCircle,
  MessageCircleQuestion,
  MicOff,
  MonitorUp,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { useContestAction } from "@/features/admin/components/use-action";
import {
  closePollAction,
  lowerHandAction,
  muteParticipantAction,
  openPollAction,
  setPresenterAction,
} from "../actions";
import type { LiveState } from "../live";
import { PeoplePanel } from "./people-panel";
import { PollChart } from "./poll-chart";
import type { Meeting } from "./use-meeting";

const field =
  "block w-full rounded-xl border-2 border-input bg-background px-3.5 py-2.5 text-sm focus-visible:border-primary focus-visible:outline-none";

type Props = {
  classroomId: string;
  state: LiveState;
  refresh: () => Promise<void>;
};

/** Giảng viên đặt câu hỏi và xem phiếu chạy. */
export function TeacherPoll({ classroomId, state, refresh }: Props) {
  const { poll } = state;
  const { pending, error, run } = useContestAction();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [answer, setAnswer] = useState<number | null>(null);
  const asking = poll && !poll.closed;
  return (
    <div className="space-y-5">
      {poll?.counts && (
        <section aria-label="Kết quả câu hỏi" className="space-y-4 p-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold tracking-wide text-accent-strong uppercase">
              {asking ? "Đang hỏi" : "Đã đóng"}
            </p>
            <p
              aria-live="polite"
              className="text-sm font-semibold tabular-nums"
            >
              {poll.voted} người trả lời
            </p>
          </div>
          <h2 className="text-lg font-bold break-words">{poll.question}</h2>
          <PollChart
            options={poll.options}
            counts={poll.counts}
            answer={poll.answer}
          />
          {asking && (
            <Button
              disabled={pending}
              onClick={async () => {
                await run(() => closePollAction(classroomId));
                await refresh();
              }}
              className="rounded-full"
            >
              Đóng câu hỏi và công bố
            </Button>
          )}
        </section>
      )}
      {!asking && (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (
              await run(() =>
                openPollAction(classroomId, {
                  question,
                  options,
                  answer,
                }),
              )
            ) {
              setQuestion("");
              setOptions(["", ""]);
              setAnswer(null);
              await refresh();
            }
          }}
          className="space-y-4 p-1"
        >
          <h2 className="flex items-center gap-2 font-bold">
            <MessageCircleQuestion
              className="size-5 text-primary"
              aria-hidden
            />
            Hỏi cả lớp
          </h2>
          <label className="sr-only" htmlFor="poll-question">
            Câu hỏi
          </label>
          <input
            id="poll-question"
            maxLength={300}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Nội dung câu hỏi"
            className={`${field} font-semibold`}
          />
          <ul className="space-y-2">
            {options.map((option, index) => (
              <li key={index} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="poll-answer"
                  aria-label={`Lựa chọn ${index + 1} là đáp án đúng`}
                  checked={answer === index}
                  onChange={() => setAnswer(index)}
                  onClick={() => answer === index && setAnswer(null)}
                  className="size-5 shrink-0 accent-success"
                />
                <input
                  aria-label={`Lựa chọn ${index + 1}`}
                  maxLength={120}
                  value={option}
                  onChange={(event) =>
                    setOptions((list) =>
                      list.map((value, at) =>
                        at === index ? event.target.value : value,
                      ),
                    )
                  }
                  placeholder={`Lựa chọn ${String.fromCharCode(65 + index)}`}
                  className={field}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={options.length <= 2}
                  aria-label={`Xóa lựa chọn ${index + 1}`}
                  onClick={() => {
                    setOptions((list) => list.filter((_, at) => at !== index));
                    setAnswer((value) =>
                      value === null || value === index
                        ? null
                        : value > index
                          ? value - 1
                          : value,
                    );
                  }}
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Đánh dấu vòng tròn nếu câu hỏi có đáp án đúng. Để trống khi chỉ lấy
            ý kiến.
          </p>
          <div className="flex flex-wrap justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={options.length >= 6}
              onClick={() => setOptions((list) => [...list, ""])}
              className="rounded-full"
            >
              <Plus className="size-4" aria-hidden />
              Thêm lựa chọn
            </Button>
            <Button
              type="submit"
              disabled={
                pending ||
                question.trim().length < 3 ||
                options.some((option) => !option.trim())
              }
              className="rounded-full"
            >
              {pending && (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              )}
              Gửi cho cả lớp
            </Button>
          </div>
        </form>
      )}
      <ActionNotice error={error} message="" />
    </div>
  );
}

/** Danh sách người trong phòng, kèm quyền của giảng viên: hạ tay, tắt micro, cho trình chiếu. */
export function TeacherPeople({
  classroomId,
  state,
  refresh,
  meeting,
}: Props & { meeting: Meeting }) {
  const { error, run } = useContestAction();
  return (
    <div className="space-y-3">
      <PeoplePanel
        state={state}
        action={(person) => {
          const inRoom = meeting.room?.remoteParticipants.get(person.id);
          // 3 = SCREEN_SHARE trong giao thức LiveKit.
          const presenter = !!inRoom?.permissions?.canPublishSources.some(
            (source) => Number(source) === 3,
          );
          return (
            <span className="flex shrink-0">
              {person.handRaised && person.present && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    await run(() => lowerHandAction(classroomId, person.id));
                    await refresh();
                  }}
                  className="rounded-full"
                >
                  Hạ tay
                </Button>
              )}
              {inRoom?.isMicrophoneEnabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Tắt micro của ${person.name}`}
                  title="Tắt micro"
                  onClick={() =>
                    run(() => muteParticipantAction(classroomId, person.id))
                  }
                >
                  <MicOff className="size-4" aria-hidden />
                </Button>
              )}
              {inRoom && (
                <Button
                  type="button"
                  variant={presenter ? "default" : "ghost"}
                  size="sm"
                  aria-pressed={presenter}
                  aria-label={`${presenter ? "Thu quyền" : "Cho"} ${person.name} trình chiếu`}
                  title={
                    presenter ? "Thu quyền trình chiếu" : "Cho trình chiếu"
                  }
                  onClick={() =>
                    run(() =>
                      setPresenterAction(classroomId, person.id, !presenter),
                    )
                  }
                >
                  <MonitorUp className="size-4" aria-hidden />
                </Button>
              )}
            </span>
          );
        }}
      />
      <ActionNotice error={error} message="" />
    </div>
  );
}
