"use client";

import {
  createLocalAudioTrack,
  createLocalTracks,
  LocalAudioTrack,
  LocalVideoTrack,
  Track,
  TrackEvent,
  VideoPresets,
  type LocalTrack,
} from "livekit-client";
import { useCallback, useEffect, useState } from "react";

export type LocalMedia = {
  video?: LocalVideoTrack;
  audio?: LocalAudioTrack;
  /** True once we have at least a microphone. */
  ready: boolean;
  error: string | null;
  /** Set when a device stops working mid-session (unplugged, taken by another app…). */
  deviceNotice: string | null;
  micOn: boolean;
  camOn: boolean;
  toggleMic: () => void;
  toggleCam: () => void;
  retry: () => void;
};

const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const VIDEO = { resolution: VideoPresets.h540.resolution, facingMode: "user" as const };

function describe(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError") return "Camera and microphone access was blocked. Allow it in your browser's site settings, then try again.";
  if (name === "NotFoundError") return "No microphone was found. Connect one and try again.";
  if (name === "NotReadableError") return "Your camera or microphone is being used by another app. Close it and try again.";
  return "Couldn't start your camera or microphone.";
}

/**
 * Camera + mic tracks created once and reused for every stranger, so pressing Next doesn't
 * re-prompt or re-open the camera. Muting the camera releases it (the camera light turns off).
 */
export function useLocalMedia(): LocalMedia {
  const [video, setVideo] = useState<LocalVideoTrack>();
  const [audio, setAudio] = useState<LocalAudioTrack>();
  const [error, setError] = useState<string | null>(null);
  const [deviceNotice, setDeviceNotice] = useState<string | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let created: LocalTrack[] = [];

    (async () => {
      setError(null);
      try {
        created = await createLocalTracks({ audio: AUDIO, video: VIDEO });
      } catch (err) {
        // No usable camera: fall back to voice + text rather than blocking the user entirely.
        try {
          created = [await createLocalAudioTrack(AUDIO)];
        } catch {
          if (!cancelled) setError(describe(err));
          return;
        }
      }
      if (cancelled) {
        created.forEach((t) => t.stop());
        return;
      }
      const v = created.find((t) => t.kind === Track.Kind.Video) as LocalVideoTrack | undefined;
      setVideo(v);
      setAudio(created.find((t) => t.kind === Track.Kind.Audio) as LocalAudioTrack | undefined);
      setCamOn(!!v);
      setMicOn(true);
    })();

    return () => {
      cancelled = true;
      created.forEach((t) => t.stop());
    };
  }, [attempt]);

  // Keep the buttons in sync with the real track state (LiveKit may mute a track itself), and when a
  // device dies, mute its track: pressing Camera on / Unmute then re-acquires the device.
  useEffect(() => {
    const bindings = [
      { track: video, setOn: setCamOn, label: "camera", button: "Camera on" },
      { track: audio, setOn: setMicOn, label: "microphone", button: "Unmute" },
    ].flatMap(({ track, setOn, label, button }) => {
      if (!track) return [];
      const onMuted = () => setOn(false);
      const onUnmuted = () => setOn(true);
      const onEnded = () => {
        setOn(false);
        setDeviceNotice(`Your ${label} stopped working. Press ${button} to reconnect it.`);
        void track.mute();
      };
      track.on(TrackEvent.Muted, onMuted).on(TrackEvent.Unmuted, onUnmuted).on(TrackEvent.Ended, onEnded);
      return [() => track.off(TrackEvent.Muted, onMuted).off(TrackEvent.Unmuted, onUnmuted).off(TrackEvent.Ended, onEnded)];
    });
    return () => bindings.forEach((unbind) => unbind());
  }, [video, audio]);

  const toggle = useCallback(
    async (track: LocalAudioTrack | LocalVideoTrack | undefined, on: boolean, setOn: (on: boolean) => void) => {
      if (!track) return;
      setOn(!on);
      try {
        if (on) await track.mute();
        else {
          await track.unmute();
          setDeviceNotice(null);
        }
      } catch {
        setOn(false);
        setDeviceNotice("Couldn't turn that device back on. Check it's connected and not used by another app.");
      }
    },
    [],
  );
  const toggleMic = useCallback(() => void toggle(audio, micOn, setMicOn), [toggle, audio, micOn]);
  const toggleCam = useCallback(() => void toggle(video, camOn, setCamOn), [toggle, video, camOn]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { video, audio, ready: !!audio, error, deviceNotice, micOn, camOn, toggleMic, toggleCam, retry };
}
