"use client";

import { useEffect, useRef, useState } from "react";
import { SupportWidget } from "@/components/presets/support-widget";
import type { NewSupportMessage, SupportTalk } from "@/components/presets/support-widget-state";
import { cn } from "@/lib/utils";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { articles, talks as firstTalks, team as realTeam } from "./sample";

// The page around the widget is only a sample. In your app, put <SupportWidget /> in the layout, without "contained".
const pages = {
  Deployments: {
    title: "Deployments",
    note: "6 today, 1 of them failed",
    help: ["failed-deploy", "roll-back", "waiting"],
    rows: [
      ["16:45", "Keep the cart at sign-in", "web, by Mira Solberg", "Building"],
      ["15:30", "Import up to 50,000 rows", "api, by Noah Lindqvist", "Live"],
      ["13:00", "Try the new queue", "worker, by Holly Shaw", "Failed"],
      ["11:30", "Page about webhooks", "docs, by Tomas Berg", "Live"],
      ["10:15", "Faster search for members", "web, by Ines Duarte", "Live"],
      ["9:05", "Update the date library", "web, by Alice Osborn", "Live"],
    ],
  },
  Billing: {
    title: "Billing",
    note: "The next invoice is on January 1",
    help: ["card", "seats", "waiting"],
    rows: [
      ["$278", "December 2026", "12 seats, 3,800 extra minutes", "Paid"],
      ["$245", "November 2026", "11 seats, 2,500 extra minutes", "Paid"],
      ["$220", "October 2026", "11 seats", "Paid"],
      ["$192", "September 2026", "9 seats, 1,200 extra minutes", "Paid"],
    ],
  },
};
type Page = keyof typeof pages;

// In this sample somebody is always there. Yours has the real hours of your team.
const team = { ...realTeam, hours: { days: [0, 1, 2, 3, 4, 5, 6], from: 0, to: 24, timeZone: "America/New_York" } };

const answers = ["Hello Lena, thank you for writing. I am looking at it now, and tell you more in a few minutes.", "Got it, thank you. That helps me find it."];

export default function SupportWidgetBasic() {
  const [page, setPage] = useState<Page>("Deployments");
  const [open, setOpen] = useState(true);
  const [talks, setTalks] = useState<SupportTalk[]>(firstTalks);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const { title, note, help, rows } = pages[page];

  function add(id: string, message: SupportTalk["messages"][number]) {
    const isAnswer = message.from === "team";
    setTalks((old) => {
      const talk = old.find((one) => one.id === id) ?? { id, messages: [] };
      return [{ ...talk, messages: [...talk.messages, message], unread: (talk.unread ?? 0) + (isAnswer ? 1 : 0) }, ...old.filter((one) => one.id !== id)];
    });
  }

  // Stands in for your server: it saves the message, and later Paige answers.
  async function send({ id, talk, text, about }: NewSupportMessage) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    add(talk, { id, from: "person", text, about, at: Date.now() });
    const answer = answers[Math.min(timers.current.length, 1)];
    timers.current.push(setTimeout(() => add(talk, { id: `answer-${id}`, from: "team", name: "Paige Nash", text: answer, at: Date.now() }), 6000));
  }

  return (
    <div className="@container relative h-[44rem] w-full overflow-hidden rounded-xl border border-transparent bg-background shadow-(--shadow-box)">
      {/* On a phone the help covers the page, so the keyboard must not get behind it. */}
      <div className={cn("flex h-full flex-col", open && "@max-lg:invisible")}>
        <header className="flex h-14 shrink-0 items-center gap-6 border-b px-4">
          <PresetsLogo />
          <nav aria-label="Presets" className="flex h-full gap-5 text-sm">
            {(Object.keys(pages) as Page[]).map((name) => (
              <button
                key={name}
                type="button"
                aria-current={page === name ? "page" : undefined}
                onClick={() => setPage(name)}
                className="-mb-px cursor-pointer border-b-2 border-transparent text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current]:border-foreground aria-[current]:text-foreground"
              >
                {name}
              </button>
            ))}
          </nav>
        </header>
        <div className="max-w-lg px-4 pt-6 @4xl:max-w-[34rem] @4xl:px-6">
          <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{note}</p>
          <ul className="mt-6 divide-y border-y text-sm">
            {rows.map(([first, name, what, who]) => (
              <li key={first + name} className="flex min-h-14 items-center gap-4 py-2.5">
                <span className="w-12 shrink-0 font-medium tabular-nums">{first}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{name}</span>
                  <span className="block truncate text-muted-foreground">{what}</span>
                </span>
                <span className="shrink-0 text-muted-foreground">{who}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SupportWidget
        contained
        articles={articles}
        open={open}
        onOpenChange={setOpen}
        suggested={help}
        talks={talks}
        team={team}
        email="lena@presets.example"
        onSend={send}
        onSeen={(id) => setTalks((old) => old.map((talk) => (talk.id === id ? { ...talk, unread: 0 } : talk)))}
      />
    </div>
  );
}
