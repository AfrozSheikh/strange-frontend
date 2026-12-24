"use client";

import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { Controls } from "@/components/Controls";
import { Placeholder, PublishLocalTracks, RemoteStage } from "@/components/RemoteStage";
import { ReportDialog } from "@/components/ReportDialog";
import { SelfView } from "@/components/SelfView";
import { ROOM_OPTIONS } from "@/lib/roomOptions";
import { useLocalMedia } from "@/lib/useLocalMedia";
import { useMatch } from "@/lib/useMatch";

export default function ChatPage() {
  const media = useLocalMedia();
  const { state, messages, partnerTyping, online, notice, next, stop, report, sendChat, sendTyping } = useMatch(
    media.ready,
  );
  const [reportOpen, setReportOpen] = useState(false);

  const match = state.status === "connected" || state.status === "partner_left" ? state.match : null;
  const partnerLeft = state.status === "partner_left";
  const stopped = state.status === "stopped";

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (reportOpen) setReportOpen(false);
      else if (!stopped && media.ready) next();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reportOpen, stopped, media.ready, next]);

  if (state.status === "banned") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-2xl font-bold text-rose-400">You&apos;ve been temporarily banned</h1>
        <p className="max-w-md text-zinc-400">
          Several people reported you for breaking the <Link href="/terms" className="underline">rules</Link>. You can
          chat again after {new Date(state.until).toLocaleString()}.
        </p>
        <Link href="/" className="mt-4 text-sky-400 hover:underline">
          Back to home
        </Link>
      </main>
    );
  }

  const statusLines: string[] = [];
  if (media.error) statusLines.push("Camera and microphone are needed to chat.");
  else if (!media.ready) statusLines.push("Starting your camera…");
  else if (state.status === "connecting") statusLines.push("Connecting to server…");
  else if (stopped) statusLines.push("You stopped chatting. Press Start to meet someone new.");
  else if (state.status === "searching") statusLines.push("Looking for someone you can chat with…");
  else statusLines.push("You're now chatting with a random stranger. Say hi!");
  if (partnerLeft) statusLines.push("Stranger has disconnected.");
  if (media.ready && !media.video) statusLines.push("No camera found: you're on voice and text only.");
  if (media.deviceNotice) statusLines.push(media.deviceNotice);
  if (notice) statusLines.push(notice);

  let stage: React.ReactNode;
  if (media.error) {
    stage = (
      <Placeholder>
        <p className="max-w-sm text-red-400">{media.error}</p>
        <button onClick={media.retry} className="rounded-lg bg-zinc-800 px-4 py-2 text-zinc-100 hover:bg-zinc-700">
          Try again
        </button>
      </Placeholder>
    );
  } else if (match) {
    stage = (
      <LiveKitRoom
        key={match.roomName}
        serverUrl={match.url}
        token={match.token}
        connect
        audio={false}
        video={false}
        options={ROOM_OPTIONS}
        className="h-full w-full"
      >
        <RoomAudioRenderer />
        <PublishLocalTracks video={media.video} audio={media.audio} />
        <RemoteStage partnerLeft={partnerLeft} />
      </LiveKitRoom>
    );
  } else {
    stage = (
      <Placeholder spinner={!stopped}>
        {stopped ? "Press Start to meet someone." : media.ready ? "Looking for a stranger…" : "Starting camera…"}
      </Placeholder>
    );
  }

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight">
          strangr<span className="text-sky-500">.</span>
        </Link>
        <span className="text-sm text-zinc-500">
          {online !== null && (
            <>
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500 align-middle" />
              {online.toLocaleString()} online
            </>
          )}
        </span>
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:grid lg:grid-cols-[1fr_380px]">
        <section className="flex min-h-0 flex-col gap-3">
          <div className="relative h-[50dvh] overflow-hidden rounded-2xl bg-zinc-900 lg:h-auto lg:flex-1">
            {stage}
            <SelfView track={media.video} camOn={media.camOn} />
          </div>
          <Controls
            stopped={stopped}
            canReport={match !== null}
            micOn={media.micOn}
            camOn={media.camOn}
            hasCamera={!!media.video}
            onToggleMic={media.toggleMic}
            onToggleCam={media.toggleCam}
            onNext={next}
            onStop={stop}
            onReport={() => setReportOpen(true)}
          />
        </section>
        <section className="min-h-48 flex-1 lg:min-h-0">
          <ChatPanel
            messages={messages}
            statusLines={statusLines}
            partnerTyping={partnerTyping}
            canSend={state.status === "connected"}
            onSend={sendChat}
            onTyping={sendTyping}
          />
        </section>
      </main>

      {reportOpen && (
        <ReportDialog
          onClose={() => setReportOpen(false)}
          onSubmit={(reason) => {
            setReportOpen(false);
            report(reason);
          }}
        />
      )}
    </div>
  );
}
