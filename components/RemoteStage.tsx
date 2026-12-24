"use client";

import {
  useConnectionState,
  useLocalParticipant,
  useRemoteParticipants,
  useTracks,
  VideoTrack,
} from "@livekit/components-react";
import { ConnectionState, Track, type LocalAudioTrack, type LocalVideoTrack } from "livekit-client";
import { useEffect, useRef, useState } from "react";

/** How long to wait for the stranger's media before suggesting a skip. */
const JOIN_TIMEOUT_MS = 15_000;

/** Publishes our persistent camera/mic tracks into the current room. Must be inside <LiveKitRoom>. */
export function PublishLocalTracks({ video, audio }: { video?: LocalVideoTrack; audio?: LocalAudioTrack }) {
  const { localParticipant } = useLocalParticipant();
  const connection = useConnectionState();
  // publishTrack is async, so remember what's in flight to avoid publishing a track twice.
  const publishing = useRef(new WeakSet<LocalAudioTrack | LocalVideoTrack>());

  useEffect(() => {
    if (connection !== ConnectionState.Connected) return;
    for (const track of [audio, video]) {
      if (!track || publishing.current.has(track) || localParticipant.getTrackPublication(track.source)) continue;
      publishing.current.add(track);
      localParticipant.publishTrack(track).catch((err) => {
        publishing.current.delete(track);
        console.warn("publish failed", err);
      });
    }
  }, [connection, localParticipant, audio, video]);

  return null;
}

/** The stranger's video, with placeholders for every in-between state. Must be inside <LiveKitRoom>. */
export function RemoteStage({ partnerLeft }: { partnerLeft: boolean }) {
  const connection = useConnectionState();
  const remoteParticipants = useRemoteParticipants();
  const remoteVideo = useTracks([Track.Source.Camera]).find(
    (t) => !t.participant.isLocal && !t.publication.isMuted,
  );
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), JOIN_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  let placeholder: string | null = null;
  if (partnerLeft) placeholder = "Stranger has disconnected.";
  else if (connection === ConnectionState.Reconnecting) placeholder = "Connection unstable, reconnecting…";
  else if (connection === ConnectionState.Disconnected && timedOut) placeholder = "Video connection failed. Press Next to try someone else.";
  else if (remoteParticipants.length === 0)
    placeholder = timedOut ? "Stranger's video couldn't connect. You can still text, or press Next." : "Connecting to stranger…";
  else if (!remoteVideo) placeholder = "Stranger's camera is off.";

  if (remoteVideo && !placeholder) {
    return <VideoTrack trackRef={remoteVideo} className="h-full w-full object-contain" />;
  }
  return <Placeholder>{placeholder}</Placeholder>;
}

export function Placeholder({ children, spinner }: { children: React.ReactNode; spinner?: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-zinc-400">
      {spinner && <span className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-600 border-t-white" />}
      {children}
    </div>
  );
}
