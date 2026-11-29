"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DisconnectReason,
  Room,
  RoomEvent,
  Track,
  type Participant,
} from "livekit-client";
import { CHAT_TOPIC, MAX_CHAT, readChat, type ChatMessage } from "../chat";

export type MeetingStatus =
  "idle" | "connecting" | "connected" | "reconnecting" | "off";

const deviceError = (error: unknown, device: string) => {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError")
    return `Trình duyệt chưa cho dùng ${device}. Bấm biểu tượng cạnh thanh địa chỉ để cho phép.`;
  if (name === "NotFoundError") return `Không tìm thấy ${device} trên máy.`;
  if (name === "NotReadableError")
    return `${device} đang được ứng dụng khác dùng.`;
  return `Chưa bật được ${device}.`;
};

export const isTeacher = (person: Participant) => {
  try {
    return JSON.parse(person.metadata ?? "{}").teacher === true;
  } catch {
    return false;
  }
};

/** Kết nối phòng họp. `version` đổi mỗi khi phòng thay đổi để giao diện vẽ lại. */
export function useMeeting(classroomId: string) {
  const [status, setStatus] = useState<MeetingStatus>("idle");
  const [room, setRoom] = useState<Room | null>(null);
  const [, setVersion] = useState(0);
  const [error, setError] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const current = useRef<Room | null>(null);

  useEffect(
    () => () => {
      void current.current?.disconnect();
      current.current = null;
    },
    [],
  );

  const join = useCallback(
    async (options: { camera: boolean; microphone: boolean }) => {
      if (current.current) return;
      setError("");
      setStatus("connecting");
      const next = new Room({ adaptiveStream: true, dynacast: true });
      current.current = next;
      // Mở âm thanh ngay trong cú bấm, chờ mạng xong thì trình duyệt không cho nữa.
      void next.startAudio().catch(() => undefined);
      const touch = () => setVersion((value) => value + 1);
      for (const event of [
        RoomEvent.ParticipantConnected,
        RoomEvent.ParticipantDisconnected,
        RoomEvent.TrackSubscribed,
        RoomEvent.TrackUnsubscribed,
        RoomEvent.TrackPublished,
        RoomEvent.TrackUnpublished,
        RoomEvent.TrackMuted,
        RoomEvent.TrackUnmuted,
        RoomEvent.LocalTrackPublished,
        RoomEvent.LocalTrackUnpublished,
        RoomEvent.ActiveSpeakersChanged,
        RoomEvent.ParticipantPermissionsChanged,
        RoomEvent.AudioPlaybackStatusChanged,
      ] as const)
        next.on(event, touch);
      next.on(RoomEvent.Reconnecting, () => setStatus("reconnecting"));
      next.on(RoomEvent.Reconnected, () => setStatus("connected"));
      next.on(RoomEvent.DataReceived, (payload, sender, _kind, topic) => {
        if (topic !== CHAT_TOPIC) return;
        const message = readChat(payload, sender);
        if (message) setChat((list) => [...list.slice(-199), message]);
      });
      next.on(RoomEvent.Disconnected, (reason) => {
        if (current.current !== next) return;
        current.current = null;
        setRoom(null);
        setStatus("idle");
        if (reason === DisconnectReason.DUPLICATE_IDENTITY)
          setError("Bạn vừa vào phòng ở một cửa sổ khác.");
        else if (reason === DisconnectReason.PARTICIPANT_REMOVED)
          setError("Giảng viên đã mời bạn ra khỏi phòng họp.");
        else if (
          reason !== DisconnectReason.CLIENT_INITIATED &&
          reason !== DisconnectReason.ROOM_DELETED
        )
          setError("Mất kết nối phòng họp. Bấm vào lại nhé.");
      });
      try {
        const response = await fetch(
          `/api/classes/${encodeURIComponent(classroomId)}/meeting`,
          { method: "POST" },
        );
        const body = await response.json();
        if (!response.ok) throw new Error(body.error?.message);
        if (!body.data.enabled) {
          current.current = null;
          setStatus("off");
          return;
        }
        await next.connect(body.data.url, body.data.token);
        if (current.current !== next) {
          void next.disconnect();
          return;
        }
        setRoom(next);
        setStatus("connected");
        await next.startAudio().catch(() => undefined);
      } catch (cause) {
        const stale = current.current !== next;
        if (!stale) current.current = null;
        void next.disconnect();
        if (stale) return;
        setStatus("idle");
        setError(
          cause instanceof Error && cause.message && cause.name === "Error"
            ? cause.message
            : "Chưa vào được phòng họp. Vui lòng thử lại.",
        );
        return;
      }
      // Thiết bị lỗi không làm hỏng việc vào phòng: vẫn nghe và xem được.
      if (options.microphone)
        await next.localParticipant
          .setMicrophoneEnabled(true)
          .catch((cause) => setError(deviceError(cause, "micro")));
      if (options.camera)
        await next.localParticipant
          .setCameraEnabled(true)
          .catch((cause) => setError(deviceError(cause, "camera")));
      touch();
    },
    [classroomId],
  );

  const leave = useCallback(() => void current.current?.disconnect(), []);

  const toggle = useCallback(
    async (device: "microphone" | "camera" | "screen") => {
      const me = current.current?.localParticipant;
      if (!me) return;
      setError("");
      try {
        if (device === "microphone")
          await me.setMicrophoneEnabled(!me.isMicrophoneEnabled);
        else if (device === "camera")
          await me.setCameraEnabled(!me.isCameraEnabled);
        else
          await me.setScreenShareEnabled(!me.isScreenShareEnabled, {
            audio: true,
            contentHint: "detail",
          });
      } catch (cause) {
        // Bấm hủy ở hộp chọn màn hình không phải lỗi.
        if (
          device === "screen" &&
          cause instanceof Error &&
          cause.name === "NotAllowedError"
        )
          return;
        setError(
          deviceError(
            cause,
            device === "microphone"
              ? "micro"
              : device === "camera"
                ? "camera"
                : "chia sẻ màn hình",
          ),
        );
      }
      setVersion((value) => value + 1);
    },
    [],
  );

  const send = useCallback(async (text: string) => {
    const me = current.current?.localParticipant;
    const value = text.trim().slice(0, MAX_CHAT);
    if (!me || !value) return false;
    const id = crypto.randomUUID();
    try {
      await me.publishData(
        new TextEncoder().encode(JSON.stringify({ id, text: value })),
        { reliable: true, topic: CHAT_TOPIC },
      );
    } catch {
      setError("Chưa gửi được tin. Vui lòng thử lại.");
      return false;
    }
    setChat((list) => [
      ...list.slice(-199),
      {
        id: `${me.identity}:${id}`,
        from: me.identity,
        name: me.name || "Bạn",
        text: value,
        at: Date.now(),
      },
    ]);
    return true;
  }, []);

  return { status, room, error, chat, join, leave, toggle, send };
}
export type Meeting = ReturnType<typeof useMeeting>;

export const allPeople = (room: Room): Participant[] => [
  room.localParticipant,
  ...room.remoteParticipants.values(),
];

/** Màn hình đang được chia sẻ, ưu tiên của giảng viên. */
export function sharedScreen(room: Room) {
  const sharing = allPeople(room).filter((person) => {
    const publication = person.getTrackPublication(Track.Source.ScreenShare);
    return publication?.track && !publication.isMuted;
  });
  return sharing.find(isTeacher) ?? sharing[0] ?? null;
}
