"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

export type MatchInfo = { url: string; token: string; roomName: string };

export type MatchState =
  | { status: "connecting" }
  | { status: "searching" }
  | { status: "connected"; match: MatchInfo }
  | { status: "partner_left"; match: MatchInfo }
  | { status: "stopped" }
  | { status: "banned"; until: string };

export type ReportReason = "nudity" | "harassment" | "underage" | "spam" | "other";

export type ChatMessage = { id: number; from: "me" | "stranger" | "system"; text: string };

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";
const CLIENT_ID_KEY = "strangr.clientId";

/** Anonymous per-browser id, used so bans follow a device rather than a shared IP. */
function getClientId(): string {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

let messageId = 0;

/**
 * Talks to the matchmaking server: tracks where the user is in the find/chat/skip cycle and
 * carries the text chat. Does nothing until `enabled` (i.e. camera/mic are ready).
 */
export function useMatch(enabled: boolean) {
  const [state, setStateValue] = useState<MatchState>({ status: "connecting" });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [online, setOnline] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  // Socket handlers read the latest state through this ref instead of a stale closure.
  const stateRef = useRef(state);
  const setState = useCallback((next: MatchState) => {
    stateRef.current = next;
    setStateValue(next);
  }, []);

  const addMessage = useCallback((from: ChatMessage["from"], text: string) => {
    setMessages((prev) => [...prev, { id: ++messageId, from, text }]);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const socket = io(BACKEND_URL, { transports: ["websocket"], auth: { clientId: getClientId() } });
    socketRef.current = socket;

    socket.on("connect", () => {
      setNotice(null);
      // The server forgets us on reconnect (new socket id), so search again unless the user stopped.
      const { status } = stateRef.current;
      if (status === "stopped" || status === "banned") return;
      setState({ status: "searching" });
      socket.emit("find");
    });
    socket.on("connect_error", (err) => {
      setNotice(
        err.message === "too_many_connections"
          ? "Too many open tabs from your network. Close some and refresh."
          : "Can't reach the server. Retrying…",
      );
    });
    socket.on("searching", () => {
      if (stateRef.current.status !== "stopped") setState({ status: "searching" });
    });
    socket.on("matched", (match: MatchInfo) => {
      // Matched just as the user pressed Stop; the server ends that match when it handles "stop".
      if (stateRef.current.status === "stopped") return;
      setNotice(null);
      setMessages([]);
      setPartnerTyping(false);
      setState({ status: "connected", match });
    });
    socket.on("partner_left", () => {
      const current = stateRef.current;
      setPartnerTyping(false);
      if (current.status === "connected") setState({ status: "partner_left", match: current.match });
    });
    socket.on("chat", ({ text }: { text: string }) => {
      setPartnerTyping(false);
      addMessage("stranger", text);
    });
    socket.on("typing", ({ typing }: { typing: boolean }) => setPartnerTyping(typing));
    socket.on("online", ({ count }: { count: number }) => setOnline(count));
    socket.on("banned", ({ until }: { until: string }) => setState({ status: "banned", until }));
    socket.on("report_received", () => setNotice("Thanks, your report was sent to the moderators."));
    socket.on("server_restarting", () => setNotice("Server is restarting, reconnecting you…"));
    socket.on("disconnect", () => {
      const { status } = stateRef.current;
      if (status !== "banned" && status !== "stopped") setState({ status: "connecting" });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [enabled, setState, addMessage]);

  const next = useCallback(() => {
    setNotice(null);
    setState({ status: "searching" });
    socketRef.current?.emit("next");
  }, [setState]);

  const stop = useCallback(() => {
    setNotice(null);
    setState({ status: "stopped" });
    socketRef.current?.emit("stop");
  }, [setState]);

  const report = useCallback(
    (reason: ReportReason) => {
      setState({ status: "searching" });
      socketRef.current?.emit("report", { reason });
    },
    [setState],
  );

  const sendChat = useCallback(
    (text: string) => {
      socketRef.current?.emit("chat", { text }, (res: { ok: boolean; error?: string }) => {
        if (res.ok) addMessage("me", text);
        else addMessage("system", res.error ?? "Message not sent.");
      });
    },
    [addMessage],
  );

  const sendTyping = useCallback((typing: boolean) => {
    socketRef.current?.emit("typing", { typing });
  }, []);

  return { state, messages, partnerTyping, online, notice, next, stop, report, sendChat, sendTyping };
}
