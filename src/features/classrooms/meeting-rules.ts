import { TrackSource, type VideoGrant } from "livekit-server-sdk";

export const meetingRoom = (sessionId: string) => `class-${sessionId}`;

/** Học viên bật được camera và micro; chia sẻ màn hình thì cần giảng viên cho phép. */
export const studentSources = (present: boolean) => [
  TrackSource.CAMERA,
  TrackSource.MICROPHONE,
  ...(present
    ? [TrackSource.SCREEN_SHARE, TrackSource.SCREEN_SHARE_AUDIO]
    : []),
];

export function meetingGrant(room: string, teacher: boolean): VideoGrant {
  return {
    room,
    roomJoin: true,
    canSubscribe: true,
    canPublish: true,
    canPublishData: true,
    canPublishSources: teacher ? undefined : studentSources(false),
    canUpdateOwnMetadata: false,
  };
}
