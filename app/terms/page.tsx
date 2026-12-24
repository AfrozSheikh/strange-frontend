import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Rules & privacy | strangr",
  description: "Community rules, terms of use and privacy information for strangr.",
};

// NOTE: starting-point text only. Have it reviewed for the countries you operate in before launch.
export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12 leading-relaxed text-zinc-300">
      <Link href="/" className="text-xl font-bold tracking-tight text-zinc-100">
        strangr<span className="text-sky-500">.</span>
      </Link>
      <h1 className="mt-8 text-3xl font-bold text-zinc-100">Rules &amp; privacy</h1>
      <p className="mt-2 text-sm text-zinc-500">Last updated: December 24, 2026</p>

      <Section title="Who can use strangr">
        You must be at least 18 years old. By using strangr you agree to these rules. We may end chats or block access
        for anyone who breaks them.
      </Section>

      <Section title="Community rules">
        <ul className="list-disc space-y-1 pl-5">
          <li>No nudity, sexual content or sexual behaviour on camera.</li>
          <li>No harassment, hate speech, threats or bullying.</li>
          <li>Nothing illegal, and nothing involving minors, ever.</li>
          <li>No spam, advertising, links or attempts to move people to other sites.</li>
          <li>Don&apos;t record or share other people without their consent.</li>
        </ul>
        Report anyone who breaks these rules with the Report button. Users who are reported by several different people
        are banned automatically, and moderators review reports.
      </Section>

      <Section title="Strangers are strangers">
        You don&apos;t know who you&apos;re talking to. Never share personal details such as your full name, address,
        school, workplace, passwords or payment information. Skip anyone who makes you uncomfortable.
      </Section>

      <Section title="What we store">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Video and audio are never recorded.</strong> They travel directly through our media server and are
            not saved.
          </li>
          <li>
            Text messages are relayed by our server and kept in memory only while your chat lasts. If someone reports
            a chat, that chat&apos;s text is saved with the report.
          </li>
          <li>
            Reports (reason, chat text, IP addresses and an anonymous device ID) are kept for 90 days for moderation,
            then deleted automatically.
          </li>
          <li>Bans store your IP address or anonymous device ID until the ban ends.</li>
          <li>We don&apos;t use accounts, advertising trackers or analytics cookies.</li>
        </ul>
      </Section>

      <Section title="Illegal content">
        We cooperate with law enforcement and report child sexual abuse material to the relevant authorities.
      </Section>

      <Section title="No warranty">
        strangr is provided as is. We can&apos;t guarantee the behaviour of other users and aren&apos;t responsible for
        what they say or show.
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 space-y-2">
      <h2 className="text-lg font-semibold text-zinc-100">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
