"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Icon, paths } from "@/components/presets/support-widget-parts";
import type { ShownTalk } from "@/components/presets/support-widget-state";
import { cn } from "@/lib/utils";

export interface SupportNews {
  id: string;
  talk: string;
  title: string;
  text: string;
  name?: string;
  src?: string;
  isFailed?: boolean;
}

/** The one thing worth telling: a message that was not sent, or else the newest answer. */
export function findNews(talks: ShownTalk[]): SupportNews | undefined {
  for (const { id, messages } of talks) {
    const failed = messages.find(({ state }) => state === "failed");
    if (failed) return { id: `failed ${failed.id}`, talk: id, title: "Your message was not sent", text: failed.text, isFailed: true };
  }
  const talk = talks.find(({ unread }) => unread);
  const answer = talk?.messages.findLast(({ from }) => from === "team");
  if (!talk || !answer) return;
  const { id, name = "Support", src, text } = answer;
  return { id, talk: talk.id, title: `${name} answered`, text: text.replace(/[*_`#]/g, "").replace(/\s+/g, " "), name, src };
}

const showTime = 9000;

export interface PeekProps {
  news?: SupportNews;
  onOpen: (talk: string) => void;
  onDone: (id: string, byPerson: boolean) => void;
  className?: string;
}

/** The start of a new answer next to the closed button. It comes once, and leaves the number on the button behind. */
export function Peek({ news, onOpen, onDone, className }: PeekProps) {
  const box = useRef<HTMLDivElement>(null);
  // The words stay while it fades out.
  const [last, setLast] = useState(news);
  if (news && news.id !== last?.id) setLast(news);

  const isOver = useEffectEvent((id: string) => onDone(id, false));
  const id = news?.id;
  useEffect(() => {
    if (!id) return;
    let timer = setTimeout(function check() {
      // It never goes away while people point at it, or stand on it with the keyboard.
      if (box.current?.matches(":hover, :focus-within")) timer = setTimeout(check, 1500);
      else isOver(id);
    }, showTime);
    return () => clearTimeout(timer);
  }, [id]);

  if (!last) return null;
  return (
    <div
      ref={box}
      inert={!news}
      data-slot="support-widget-peek"
      className={cn(
        "absolute right-4 bottom-19 w-80 max-w-[calc(100%-2rem)] origin-bottom-right rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) text-sm text-popover-foreground transition-[opacity,translate,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-3 starting:scale-95 starting:opacity-0",
        !news && "pointer-events-none! translate-y-6 scale-75 opacity-0",
        className,
      )}
    >
      <button type="button" onClick={() => onOpen(last.talk)} className="flex w-full cursor-pointer items-start gap-3 rounded-xl p-3.5 pr-11 text-left outline-ring transition-colors hover:bg-accent focus-visible:outline-2">
        {last.name && <Avatar name={last.name} src={last.src} size="sm" aria-hidden="true" />}
        <span className="min-w-0 flex-1">
          <span className={cn("block font-semibold", last.isFailed && "text-destructive")}>{last.title}</span>
          <span className="mt-0.5 line-clamp-2 leading-5 text-muted-foreground">{last.isFailed ? "Open it to send it again." : last.text}</span>
        </span>
      </button>
      <Button variant="ghost" size="icon" aria-label="Hide this" onClick={() => onDone(last.id, true)} className="absolute top-2 right-2 size-8 text-muted-foreground">
        <Icon path={paths.close} />
      </Button>
    </div>
  );
}

/** Says a new answer once to screen readers, also while the panel is open. */
export function Spoken({ news }: { news?: SupportNews }) {
  const [said, setSaid] = useState({ id: news?.id, text: "" });
  if (news && news.id !== said.id) setSaid({ id: news.id, text: news.isFailed ? news.title : `${news.title}. ${news.text}` });
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {said.text}
    </p>
  );
}
