import { TrackSource } from "livekit-server-sdk";
import { expect, it } from "vitest";
import { meetingGrant, meetingRoom, studentSources } from "./meeting-rules";

it("limits students to camera and microphone until allowed to present", () => {
  const room = meetingRoom("s1");
  expect(meetingGrant(room, false)).toMatchObject({
    room: "class-s1",
    roomJoin: true,
    canPublishSources: [TrackSource.CAMERA, TrackSource.MICROPHONE],
  });
  expect(meetingGrant(room, true).canPublishSources).toBeUndefined();
  expect(studentSources(true)).toContain(TrackSource.SCREEN_SHARE);
  for (const teacher of [true, false])
    expect(meetingGrant(room, teacher).roomAdmin).toBeUndefined();
});
