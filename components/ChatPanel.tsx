"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatMessage } from "@/lib/useMatch";

type Props = {
  messages: ChatMessage[];
  /** System lines shown above the conversation (status, notices). */
  statusLines: string[];
  partnerTyping: boolean;
  canSend: boolean;
  onSend: (text: string) => void;
  onTyping: (typing: boolean) => void;
};

/** Text chat with the stranger. Messages are relayed (and filtered) by the backend. */
export function ChatPanel({ messages, statusLines, partnerTyping, canSend, onSend, onTyping }: Props) {
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const typingRef = useRef(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length, partnerTyping, statusLines.length]);

  useEffect(() => {
    if (canSend) return;
    // The chat ended: drop our pending typing indicator.
    clearTimeout(typingTimer.current);
    typingRef.current = false;
  }, [canSend]);

  function setTyping(typing: boolean) {
    if (typingRef.current === typing) return;
    typingRef.current = typing;
    onTyping(typing);
  }

  function onChange(value: string) {
    setDraft(value);
    if (!canSend) return;
    setTyping(value.length > 0);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTyping(false), 3000);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !canSend) return;
    onSend(text);
    setDraft("");
    clearTimeout(typingTimer.current);
    setTyping(false);
  }

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl bg-zinc-900">
      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-4 text-sm" aria-live="polite">
        {statusLines.map((line) => (
          <SystemLine key={line}>{line}</SystemLine>
        ))}
        {messages.map((m) =>
          m.from === "system" ? (
            <SystemLine key={m.id}>{m.text}</SystemLine>
          ) : (
            <p key={m.id} className="break-words">
              <span className={m.from === "me" ? "font-semibold text-sky-400" : "font-semibold text-rose-400"}>
                {m.from === "me" ? "You" : "Stranger"}:
              </span>{" "}
              {m.text}
            </p>
          ),
        )}
        {partnerTyping && canSend && <SystemLine>Stranger is typing…</SystemLine>}
      </div>
      <form onSubmit={onSubmit} className="flex gap-2 border-t border-zinc-800 p-3">
        <input
          value={draft}
          onChange={(e) => onChange(e.target.value)}
          disabled={!canSend}
          maxLength={500}
          enterKeyHint="send"
          aria-label="Message"
          placeholder={canSend ? "Type a message…" : "Waiting for a stranger…"}
          className="min-w-0 flex-1 rounded-lg bg-zinc-800 px-3 py-2 outline-none placeholder:text-zinc-500 focus:ring-2 focus:ring-sky-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!canSend || !draft.trim()}
          className="rounded-lg bg-sky-600 px-4 py-2 font-medium hover:bg-sky-500 disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}

function SystemLine({ children }: { children: React.ReactNode }) {
  return <p className="text-zinc-500 italic">{children}</p>;
}
