import type { RoomOptions } from "livekit-client";

/**
 * Tuned for 1:1 calls on a small server where bandwidth is the main cost:
 * one ~540p layer capped at 600 kbps (no simulcast; there is only one viewer),
 * DTX to send almost nothing during silence, RED for resilient audio.
 * Roughly 0.5 GB per call-hour of server egress.
 */
export const ROOM_OPTIONS: RoomOptions = {
  adaptiveStream: true,
  dynacast: true,
  // Our camera/mic tracks are reused across strangers, so leaving a room must not stop them.
  stopLocalTrackOnUnpublish: false,
  disconnectOnPageLeave: true,
  publishDefaults: {
    simulcast: false,
    videoEncoding: { maxBitrate: 600_000, maxFramerate: 24 },
    degradationPreference: "balanced",
    dtx: true,
    red: true,
  },
};
