"use client";

import { useEffect, useRef } from "react";
import { Maximize, MicOff } from "lucide-react";
import { Track, type Participant, type Room } from "livekit-client";
import { cn } from "@/lib/utils";
import { initials } from "./class-cover";
import { allPeople, isTeacher, sharedScreen } from "./use-meeting";

function VideoView({
  person,
  source,
  contain = false,
  mirror = false,
}: {
  person: Participant;
  source: Track.Source;
  contain?: boolean;
  mirror?: boolean;
}) {
  const element = useRef<HTMLVideoElement>(null);
  const track = person.getTrackPublication(source)?.track;
  useEffect(() => {
    const target = element.current;
    if (!track || !target) return;
    track.attach(target);
    return () => {
      track.detach(target);
    };
  }, [track]);
  return (
    <video
      ref={element}
      autoPlay
      playsInline
      muted
      className={cn(
        "size-full",
        contain ? "object-contain" : "object-cover",
        mirror && "-scale-x-100",
      )}
    />
  );
}

function AudioView({
  person,
  source,
}: {
  person: Participant;
  source: Track.Source;
}) {
  const element = useRef<HTMLAudioElement>(null);
  const track = person.getTrackPublication(source)?.track;
  useEffect(() => {
    const target = element.current;
    if (!track || !target) return;
    track.attach(target);
    return () => {
      track.detach(target);
    };
  }, [track]);
  return <audio ref={element} autoPlay />;
}

function Tile({
  person,
  self,
  small,
}: {
  person: Participant;
  self: boolean;
  small?: boolean;
}) {
  const name = person.name || "Thành viên";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-brand-blue",
        small ? "aspect-video w-40 shrink-0 sm:w-48" : "aspect-video",
        person.isSpeaking && "ring-4 ring-highlight",
      )}
    >
      {person.isCameraEnabled ? (
        <VideoView person={person} source={Track.Source.Camera} mirror={self} />
      ) : (
        <div className="grid size-full place-items-center">
          <span
            aria-hidden
            className={cn(
              "grid place-items-center rounded-full bg-primary-foreground/20 font-bold text-primary-foreground",
              small ? "size-12 text-xl" : "size-20 text-3xl",
            )}
          >
            {initials(name)}
          </span>
        </div>
      )}
      <p className="absolute inset-x-2 bottom-2 flex items-center gap-1.5 text-xs font-semibold text-primary-foreground">
        <span className="flex min-w-0 items-center gap-1.5 rounded-lg bg-foreground/65 px-2 py-1">
          {!person.isMicrophoneEnabled && (
            <MicOff
              className="size-3.5 shrink-0 text-brand-orange"
              aria-label="Đang tắt micro"
            />
          )}
          <span className="truncate">
            {name}
            {self && " (bạn)"}
          </span>
        </span>
        {isTeacher(person) && (
          <span className="shrink-0 rounded-lg bg-primary px-2 py-1">
            Giảng viên
          </span>
        )}
      </p>
    </div>
  );
}

export function Stage({
  room,
  strip = false,
}: {
  room: Room;
  /** Đang chiếu bài: hình mọi người thu thành một dải nhỏ. */
  strip?: boolean;
}) {
  const screenBox = useRef<HTMLDivElement>(null);
  const people = allPeople(room).sort(
    (a, b) =>
      Number(isTeacher(b)) - Number(isTeacher(a)) ||
      Number(b.isCameraEnabled) - Number(a.isCameraEnabled),
  );
  const sharing = sharedScreen(room);
  const me = room.localParticipant;
  return (
    <>
      {strip ? (
        <div className="flex gap-3 overflow-x-auto p-1">
          {people.map((person) => (
            <Tile
              key={person.identity}
              person={person}
              self={person === me}
              small
            />
          ))}
        </div>
      ) : sharing ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div
            ref={screenBox}
            className="relative min-h-48 flex-1 overflow-hidden rounded-2xl bg-foreground"
          >
            <VideoView
              person={sharing}
              source={Track.Source.ScreenShare}
              contain
            />
            <p className="absolute top-3 left-3 rounded-full bg-foreground/70 px-3 py-1 text-xs font-semibold text-primary-foreground">
              {sharing === me
                ? "Bạn đang trình chiếu"
                : `${sharing.name} đang trình chiếu`}
            </p>
            <button
              type="button"
              aria-label="Xem toàn màn hình"
              onClick={() =>
                void screenBox.current?.requestFullscreen?.().catch(() => {})
              }
              className="absolute top-2 right-2 grid size-9 place-items-center rounded-full bg-foreground/70 text-primary-foreground hover:bg-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Maximize className="size-4" aria-hidden />
            </button>
          </div>
          <div className="flex shrink-0 gap-3 overflow-x-auto p-1">
            {people.map((person) => (
              <Tile
                key={person.identity}
                person={person}
                self={person === me}
                small
              />
            ))}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "m-auto grid w-full gap-3",
            people.length === 1 && "max-w-4xl",
            people.length === 2 && "max-w-6xl",
            people.length > 1 && "sm:grid-cols-2",
            people.length > 4 && "lg:grid-cols-3",
            people.length > 9 && "xl:grid-cols-4",
          )}
        >
          {people.map((person) => (
            <Tile key={person.identity} person={person} self={person === me} />
          ))}
        </div>
      )}
      {[...room.remoteParticipants.values()].flatMap((person) =>
        [Track.Source.Microphone, Track.Source.ScreenShareAudio].map(
          (source) => (
            <AudioView
              key={`${person.identity}-${source}`}
              person={person}
              source={source}
            />
          ),
        ),
      )}
    </>
  );
}

export function RoundButton({
  on,
  danger,
  label,
  onClick,
  children,
}: {
  on?: boolean;
  danger?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "relative grid size-11 place-items-center rounded-full transition-colors sm:size-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        danger
          ? "bg-destructive text-primary-foreground hover:bg-destructive/90"
          : on
            ? "bg-primary-foreground text-primary"
            : "bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25",
      )}
    >
      {children}
    </button>
  );
}
