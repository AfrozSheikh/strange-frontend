"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
        strangr<span className="text-sky-500">.</span>
      </h1>
      <p className="mt-4 max-w-md text-center text-lg text-zinc-400">
        Talk to strangers face to face. One click to meet someone new, one key to skip.
      </p>

      <div className="mt-10 w-full max-w-md rounded-2xl bg-zinc-900 p-6">
        <ul className="space-y-2 text-sm text-zinc-400">
          <li>• You&apos;ll be paired with a random person for video and text chat.</li>
          <li>• Press Next (or Esc) any time to meet someone else.</li>
          <li>• Report anyone who breaks the rules; repeat offenders get banned.</li>
        </ul>
        <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-sky-500"
          />
          <span>
            I am 18 or older and agree to the{" "}
            <Link href="/terms" className="text-sky-400 underline">
              rules and privacy terms
            </Link>
            .
          </span>
        </label>
        <button
          onClick={() => router.push("/chat")}
          disabled={!agreed}
          className="mt-6 w-full rounded-xl bg-sky-600 py-3 text-lg font-semibold transition hover:bg-sky-500 disabled:opacity-40"
        >
          Start chatting
        </button>
      </div>
      <Link href="/terms" className="mt-6 text-sm text-zinc-500 hover:text-zinc-300">
        Rules &amp; privacy
      </Link>
    </main>
  );
}
