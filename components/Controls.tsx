"use client";

const btn = "rounded-xl px-4 py-2.5 font-medium transition disabled:opacity-40";

type Props = {
  stopped: boolean;
  canReport: boolean;
  micOn: boolean;
  camOn: boolean;
  hasCamera: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onNext: () => void;
  onStop: () => void;
  onReport: () => void;
};

export function Controls(p: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        onClick={p.onToggleMic}
        aria-pressed={!p.micOn}
        className={`${btn} ${p.micOn ? "bg-zinc-800 hover:bg-zinc-700" : "bg-amber-600 hover:bg-amber-500"}`}
      >
        {p.micOn ? "Mute" : "Unmute"}
      </button>
      <button
        onClick={p.onToggleCam}
        disabled={!p.hasCamera}
        aria-pressed={!p.camOn}
        className={`${btn} ${p.camOn ? "bg-zinc-800 hover:bg-zinc-700" : "bg-amber-600 hover:bg-amber-500"}`}
      >
        {p.camOn ? "Camera off" : "Camera on"}
      </button>

      {p.stopped ? (
        <button onClick={p.onNext} className={`${btn} bg-sky-600 hover:bg-sky-500`}>
          Start
        </button>
      ) : (
        <>
          <button onClick={p.onStop} className={`${btn} bg-zinc-800 hover:bg-zinc-700`}>
            Stop
          </button>
          <button onClick={p.onNext} title="Shortcut: Esc" className={`${btn} bg-sky-600 hover:bg-sky-500`}>
            Next <span className="hidden text-xs opacity-70 sm:inline">(Esc)</span>
          </button>
        </>
      )}
      <button onClick={p.onReport} disabled={!p.canReport} className={`${btn} bg-rose-700 hover:bg-rose-600`}>
        Report
      </button>
    </div>
  );
}
