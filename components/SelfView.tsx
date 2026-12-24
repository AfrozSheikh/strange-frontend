"use client";

import type { LocalVideoTrack } from "livekit-client";
import { useEffect, useRef } from "react";

/** Small mirrored preview of our own camera, shown in every state (searching or chatting). */
export function SelfView({ track, camOn }: { track?: LocalVideoTrack; camOn: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!track || !el) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);

  return (
    <div className="absolute bottom-3 right-3 aspect-video w-28 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-800 shadow-lg sm:w-44">
      <video
        ref={ref}
        autoPlay
        muted
        playsInline
        className={`h-full w-full -scale-x-100 object-cover ${track && camOn ? "" : "hidden"}`}
      />
      {!(track && camOn) && (
        <div className="flex h-full items-center justify-center text-xs text-zinc-400">
          {track ? "Camera off" : "No camera"}
        </div>
      )}
    </div>
  );
}
