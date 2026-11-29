"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  CameraOff,
  CircleStop,
  Hand,
  LoaderCircle,
  LogOut,
  MessageCircleQuestion,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  MonitorX,
  Presentation,
  Sailboat,
  Users,
  Video,
  Volume2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/features/admin/components/confirm-button";
import { useContestAction } from "@/features/admin/components/use-action";
import { cn } from "@/lib/utils";
import { endSessionAction, raiseHandAction } from "../actions";
import { ChatPanel } from "./chat-panel";
import { LessonPicker } from "./lesson-picker";
import { LessonStage } from "./lesson-stage";
import { LiveEnded, LiveLoading, LiveLost } from "./live-parts";
import { RoundButton, Stage } from "./meeting-stage";
import { PeoplePanel } from "./people-panel";
import { RaceView } from "./race-view";
import { StartRace, type RaceChoice } from "./start-race";
import { StudentPoll } from "./student-poll";
import { TeacherPeople, TeacherPoll } from "./teacher-panels";
import { useLive } from "./use-live";
import type { PresentableLesson } from "../present/service";
import { useMeeting } from "./use-meeting";

type Panel = "people" | "lesson" | "poll" | "race" | "chat";
const TITLES: Record<Panel, string> = {
  people: "Thành viên",
  lesson: "Trình chiếu bài học",
  poll: "Câu hỏi",
  race: "Đua code",
  chat: "Trò chuyện",
};

/**
 * Phòng học toàn màn hình, mở ra là vào thẳng phòng họp (micro và camera tắt sẵn). Câu hỏi, trò
 * chuyện, thành viên là ngăn bên phải; ngăn đang ẩn vẫn giữ nguyên nội dung đang gõ.
 */
export function MeetRoom({
  classroomId,
  className,
  teacher,
  raceSets = [],
  lessons = [],
}: {
  classroomId: string;
  className: string;
  teacher: boolean;
  raceSets?: RaceChoice[];
  /** Bài của lộ trình, chỉ giảng viên có. */
  lessons?: PresentableLesson[];
}) {
  const router = useRouter();
  const { state, lost, refresh } = useLive(classroomId);
  const meeting = useMeeting(classroomId);
  const { join, leave, toggle, status, room, error, chat } = meeting;
  const { run } = useContestAction();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [readChat, setReadChat] = useState(0);
  const [seenPoll, setSeenPoll] = useState("");
  // Cuộc đua đang hiện trên màn hình; hết đua vẫn giữ để xem bục, đến khi tự đóng.
  const [noMeeting, setNoMeeting] = useState(false);
  const [shownRace, setShownRace] = useState("");
  const back = `/${teacher ? "gv" : "hv"}/classes/${classroomId}`;
  const live = !!state;

  useEffect(() => {
    if (!live) return;
    // Chờ một nhịp để lần chạy thử của Strict Mode không vào phòng hai lần.
    const timer = setTimeout(
      () => void join({ camera: false, microphone: false }),
      0,
    );
    return () => clearTimeout(timer);
  }, [live, join]);
  useEffect(() => {
    if (!live) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [live]);

  // Học viên có câu hỏi mới thì ngăn Câu hỏi tự mở, mỗi câu một lần.
  const pollId = state?.poll && !state.poll.closed ? state.poll.id : "";
  if (!teacher && pollId && pollId !== seenPoll) {
    setSeenPoll(pollId);
    setPanel("poll");
  }
  const race = state?.race ?? null;
  const racing = !!race && !race.ended;
  if (racing && race.id !== shownRace) {
    setShownRace(race.id);
    setPanel(null);
  }
  const inRace = !!race && race.id === shownRace;
  // Đang mở ngăn trò chuyện thì mọi tin coi như đã đọc.
  if (panel === "chat" && readChat !== chat.length) setReadChat(chat.length);

  if (state === undefined) return <LiveLoading />;
  if (state === null) return <LiveEnded back={back} />;

  const me = room?.localParticipant;
  const sources = me?.permissions?.canPublishSources ?? [];
  // Học viên chưa được phép thì máy chủ họp không nhận màn hình chia sẻ (3 = SCREEN_SHARE).
  const canShare = me
    ? sources.length === 0 || sources.some((source) => Number(source) === 3)
    : teacher;
  const presenting = state.present;
  const connected =
    !!room && (status === "connected" || status === "reconnecting");
  // Nút luôn hiện; phòng họp chưa nối được thì bấm vào là nối hoặc nói rõ vì sao.
  const device = (kind: "microphone" | "camera" | "screen") => {
    if (me) void toggle(kind);
    else if (status === "off") setNoMeeting(true);
    else
      void join({
        camera: kind === "camera",
        microphone: kind === "microphone",
      });
  };
  const hands = state.people.filter(
    (item) => item.handRaised && item.present,
  ).length;
  const badges: Record<Panel, number> = {
    people: teacher ? hands : 0,
    lesson: 0,
    poll:
      !teacher && state.poll && !state.poll.closed && state.poll.mine === null
        ? 1
        : 0,
    race: 0,
    chat: panel === "chat" ? 0 : Math.max(0, chat.length - readChat),
  };
  const exit = () => {
    leave();
    router.push(back);
  };

  return createPortal(
    <div
      role="region"
      aria-label="Phòng học"
      className="fixed inset-0 z-45 flex flex-col bg-foreground text-primary-foreground"
    >
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold sm:text-lg">
            {state.session.title}
          </h1>
          <p className="truncate text-xs text-primary-foreground/70">
            {className}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold tabular-nums">
          <Users className="size-3.5" aria-hidden />
          {room
            ? room.remoteParticipants.size + 1
            : state.people.filter((item) => item.present).length}
        </span>
      </header>
      {lost && (
        <div className="px-4">
          <LiveLost />
        </div>
      )}
      <div className="relative flex min-h-0 flex-1 gap-3 px-3">
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col gap-3",
            inRace && "hidden",
          )}
        >
          {presenting && (
            <LessonStage
              classroomId={classroomId}
              present={presenting}
              teacher={teacher}
              refresh={refresh}
            />
          )}
          <section
            aria-label="Phòng họp"
            className={cn(
              "flex min-h-0 min-w-0 flex-col overflow-y-auto",
              presenting ? "shrink-0" : "flex-1",
              // Đang chiếu mà chưa có phòng họp thì nhường hết chỗ cho bài.
              presenting && !connected && "hidden",
            )}
          >
            {room && (status === "connected" || status === "reconnecting") ? (
              <>
                {status === "reconnecting" && (
                  <p
                    role="status"
                    className="mb-2 rounded-xl bg-primary-foreground/15 p-2 text-center text-sm"
                  >
                    Mạng chập chờn, đang nối lại...
                  </p>
                )}
                {!room.canPlaybackAudio && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void room.startAudio()}
                    className="mx-auto mb-2 rounded-full"
                  >
                    <Volume2 className="size-4" aria-hidden />
                    Bấm để nghe tiếng
                  </Button>
                )}
                <Stage room={room} strip={!!presenting} />
              </>
            ) : (
              <div className="m-auto space-y-4 p-6 text-center">
                {status === "connecting" ? (
                  <>
                    <LoaderCircle
                      className="mx-auto size-10 animate-spin"
                      aria-hidden
                    />
                    <p role="status">Đang vào phòng...</p>
                  </>
                ) : status === "off" ? (
                  <>
                    <Video className="mx-auto size-10" aria-hidden />
                    <p className="font-semibold">Phòng họp chưa được bật</p>
                    <p className="text-sm text-primary-foreground/70">
                      {teacher
                        ? "Máy chủ thiếu LIVEKIT_URL, LIVEKIT_API_KEY hoặc LIVEKIT_API_SECRET nên chưa có tiếng và hình. Trình chiếu bài, câu hỏi và đua code vẫn dùng được."
                        : "Trường chưa bật tiếng và hình. Bạn vẫn xem được bài trình chiếu, trả lời câu hỏi và giơ tay."}
                    </p>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() =>
                      void join({ camera: false, microphone: false })
                    }
                    className="rounded-full"
                  >
                    <Video className="size-4" aria-hidden />
                    Vào lại phòng
                  </Button>
                )}
              </div>
            )}
          </section>
        </div>
        {inRace && (
          <RaceView
            url={`/api/classes/${encodeURIComponent(classroomId)}/race`}
            classroomId={classroomId}
            teacher={teacher}
            onClose={() => setShownRace("")}
            onEnded={refresh}
          />
        )}
        <aside
          aria-label={panel ? TITLES[panel] : undefined}
          hidden={!panel}
          className={cn(
            "absolute inset-x-3 inset-y-0 z-10 flex-col rounded-2xl bg-background text-foreground lg:static lg:w-96 lg:shrink-0",
            panel && "flex",
          )}
        >
          <div className="flex items-center justify-between px-4 pt-3">
            <h2 className="font-bold">{panel && TITLES[panel]}</h2>
            <button
              type="button"
              aria-label="Đóng ngăn"
              onClick={() => setPanel(null)}
              className="grid size-9 place-items-center rounded-full hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <div hidden={panel !== "people"}>
              {teacher ? (
                <TeacherPeople
                  classroomId={classroomId}
                  state={state}
                  refresh={refresh}
                  meeting={meeting}
                />
              ) : (
                <PeoplePanel state={state} />
              )}
            </div>
            {teacher && (
              <div hidden={panel !== "lesson"}>
                <LessonPicker
                  classroomId={classroomId}
                  lessons={lessons}
                  current={presenting?.roomId ?? null}
                  onPicked={async () => {
                    await refresh();
                    setPanel(null);
                  }}
                />
              </div>
            )}
            <div hidden={panel !== "poll"}>
              {teacher ? (
                <TeacherPoll
                  classroomId={classroomId}
                  state={state}
                  refresh={refresh}
                />
              ) : (
                <StudentPoll state={state} refresh={refresh} />
              )}
            </div>
            {teacher && (
              <div hidden={panel !== "race"}>
                <StartRace
                  classroomId={classroomId}
                  sets={raceSets}
                  racing={racing}
                  onStarted={refresh}
                />
              </div>
            )}
            <div hidden={panel !== "chat"} className="h-full">
              <ChatPanel meeting={meeting} />
            </div>
          </div>
        </aside>
      </div>
      {noMeeting && status === "off" && (
        <p
          role="alert"
          className="mx-auto mt-2 max-w-2xl rounded-xl bg-primary-foreground px-4 py-2 text-center text-sm text-destructive"
        >
          {teacher
            ? "Chưa có máy chủ họp: thêm LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET ở Render rồi deploy lại để bật micro, camera và chia sẻ màn hình."
            : "Phòng họp chưa được bật, hãy báo giảng viên."}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mx-auto mt-2 max-w-xl rounded-xl bg-primary-foreground px-4 py-2 text-center text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <div
        role="toolbar"
        aria-label="Điều khiển phòng học"
        className="flex flex-wrap items-center justify-center gap-2 px-3 py-3 sm:gap-3 sm:py-4"
      >
        <>
          <RoundButton
            on={!!me?.isMicrophoneEnabled}
            label={me?.isMicrophoneEnabled ? "Tắt micro" : "Bật micro"}
            onClick={() => device("microphone")}
          >
            {me?.isMicrophoneEnabled ? (
              <Mic className="size-5" aria-hidden />
            ) : (
              <MicOff className="size-5" aria-hidden />
            )}
          </RoundButton>
          <RoundButton
            on={!!me?.isCameraEnabled}
            label={me?.isCameraEnabled ? "Tắt camera" : "Bật camera"}
            onClick={() => device("camera")}
          >
            {me?.isCameraEnabled ? (
              <Camera className="size-5" aria-hidden />
            ) : (
              <CameraOff className="size-5" aria-hidden />
            )}
          </RoundButton>
          {canShare && (
            <RoundButton
              on={!!me?.isScreenShareEnabled}
              label={
                me?.isScreenShareEnabled
                  ? "Dừng trình chiếu"
                  : "Chia sẻ màn hình"
              }
              onClick={() => device("screen")}
            >
              {me?.isScreenShareEnabled ? (
                <MonitorX className="size-5" aria-hidden />
              ) : (
                <MonitorUp className="size-5" aria-hidden />
              )}
            </RoundButton>
          )}
        </>
        {!teacher && (
          <RoundButton
            on={state.myHand}
            label={state.myHand ? "Hạ tay" : "Giơ tay"}
            onClick={async () => {
              await run(() => raiseHandAction(classroomId, !state.myHand));
              await refresh();
            }}
          >
            <Hand className="size-5" aria-hidden />
          </RoundButton>
        )}
        <span aria-hidden className="h-8 w-px bg-primary-foreground/20" />
        {(
          [
            ["people", Users],
            ["lesson", Presentation],
            ["poll", MessageCircleQuestion],
            ["race", Sailboat],
            ["chat", MessageSquare],
          ] as const
        )
          .filter(([key]) => teacher || (key !== "race" && key !== "lesson"))
          .map(([key, Icon]) => (
            <RoundButton
              key={key}
              on={panel === key}
              label={TITLES[key]}
              onClick={() => setPanel(panel === key ? null : key)}
            >
              <Icon className="size-5" aria-hidden />
              {badges[key] > 0 && (
                <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-accent-strong px-1 text-[11px] font-bold text-primary-foreground tabular-nums">
                  {badges[key]}
                </span>
              )}
            </RoundButton>
          ))}
        <span aria-hidden className="h-8 w-px bg-primary-foreground/20" />
        <RoundButton danger label="Rời phòng" onClick={exit}>
          <LogOut className="size-5" aria-hidden />
        </RoundButton>
        {teacher && (
          <ConfirmButton
            variant="destructive"
            className="h-11 rounded-full sm:h-12"
            danger
            title="Kết thúc buổi học?"
            description="Mọi người sẽ rời phòng và câu hỏi đang mở sẽ đóng."
            confirmLabel="Kết thúc"
            action={() => endSessionAction(classroomId)}
            onDone={exit}
          >
            <CircleStop className="size-4" aria-hidden />
            Kết thúc
          </ConfirmButton>
        )}
      </div>
    </div>,
    document.body,
  );
}
