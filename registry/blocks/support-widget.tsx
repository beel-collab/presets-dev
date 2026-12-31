"use client";

import { Dialog } from "@base-ui/react/dialog";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { SupportArticleView } from "@/components/presets/support-widget-article";
import { findAnswers } from "@/components/presets/support-widget-find";
import { SupportHome } from "@/components/presets/support-widget-home";
import { flyFrom, useKeyboardRoom, useLayer, usePages, useStepAside } from "@/components/presets/support-widget-hooks";
import { Icon, paths } from "@/components/presets/support-widget-parts";
import { findNews, Peek, Spoken } from "@/components/presets/support-widget-peek";
import { type NewSupportMessage, type SupportAbout, type SupportArticle, type SupportTalk, titleOf, useSupport } from "@/components/presets/support-widget-state";
import { SupportTalkView } from "@/components/presets/support-widget-talk";
import type { SupportTeam } from "@/components/presets/support-widget-time";
import { cn } from "@/lib/utils";

export interface SupportWidgetProps {
  articles: SupportArticle[];
  /** The ids of two to four articles that fit the page people are on. */
  suggested?: string[];
  /** The conversations of this person. Leave it out while you load them. */
  talks?: SupportTalk[];
  team: SupportTeam;
  /** The email of the person, when they are signed in. Without it the first message asks for one. */
  email?: string;
  /** Saves a message. Throw an error when it did not work. */
  onSend: (message: NewSupportMessage) => Promise<unknown>;
  /** People saw the answers in this conversation. */
  onSeen?: (talk: string) => void;
  /** "Did this help?" under an article. */
  onFeedback?: (article: string, helped: boolean) => void;
  /** Shows gray shapes while you load the conversations. */
  loading?: boolean;
  /** Pass it when loading did not work. It is called when people press "Try again". */
  onRetry?: () => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keeps it inside the nearest box with position relative, for a sample. Without it, it sits in the corner of the window. */
  contained?: boolean;
  locale?: string;
  className?: string;
}

// The same one each time, so nothing is worked out again while you load.
const noTalks: SupportTalk[] = [];
const ease = "ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

/** A help button in the corner of your app. It opens a panel with answers, and a way to write to your team. */
export function SupportWidget({
  articles,
  suggested = articles.slice(0, 3).map(({ id }) => id),
  talks: given = noTalks,
  team,
  email,
  onSend,
  onSeen,
  onFeedback,
  loading = given === noTalks,
  onRetry,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  contained = false,
  locale = "en-US",
  className,
}: SupportWidgetProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  // Nothing of the panel is in the page until people need it. After that it stays, with all that is in it.
  const [wasOpened, setWasOpened] = useState(open);
  if (open && !wasOpened) setWasOpened(true);
  const { layer, isSheet, measure } = useLayer();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  /** The same element, for what has to start when it is there. */
  const [sheet, setSheet] = useState<HTMLElement | null>(null);
  /** Open from the start, it does not take the focus from the page. */
  const isFromStart = useRef(open);

  const { stack, opened, show, startOf } = usePages(popup);
  const top = stack[stack.length - 1];
  const [search, setSearch] = useState("");
  const support = useSupport({ talks: given, onSend, onSeen, reading: open && top.startsWith("talk:") ? top.slice(5) : undefined });
  const { talks, told, tell } = support;

  const unread = talks.reduce((sum, talk) => sum + (talk.unread ?? 0), 0);
  const news = findNews(talks);
  const isNews = news !== undefined && told !== news.id;
  useEffect(() => {
    // It is in the open panel already, so it does not come up again after closing.
    if (open && isNews) tell(news.id);
  }, [open, isNews, news?.id, tell]);
  useStepAside(trigger, layer);
  useKeyboardRoom(open && isSheet && !contained ? sheet : null);
  useEffect(() => {
    if (!open) isFromStart.current = false;
  }, [open]);

  function setOpen(next: boolean) {
    setInner(next);
    onOpenChange?.(next);
  }

  const goToArticle = (id: string, section?: number) => show([...stack, `article:${id}`], section === undefined ? undefined : `[data-section="${section}"]`);

  /** Takes along what people searched for and read. */
  function ask(about: SupportAbout) {
    const words = search.trim();
    support.carry({ ...(words && { search: words }), ...about });
    const from = popup.current?.querySelector("[data-support-search]")?.getBoundingClientRect();
    show([...stack, `talk:${support.next}`]);
    if (words && from && top === "home") requestAnimationFrame(() => flyFrom(from, popup.current?.querySelector(`[data-view="talk:${support.next}"] [data-carried=search]`)));
  }

  function draw(view: string): ReactNode {
    const [kind, id] = view.split(/:(.*)/);
    if (kind === "talk") {
      // What people searched for went along, so the next question starts empty.
      return <SupportTalkView id={id} talk={talks.find((talk) => talk.id === id)} support={support} team={team} email={email} onSent={() => setSearch("")} locale={locale} />;
    }
    const article = articles.find((one) => one.id === id);
    if (article) {
      return (
        <SupportArticleView
          article={article}
          others={findAnswers(articles, `${article.title} ${search}`).flatMap((found) => (found.article.id === id ? [] : [found.article])).slice(0, 2)}
          onArticle={goToArticle}
          onAsk={() => ask({ article: { id, title: article.title } })}
          onFeedback={(helped) => onFeedback?.(id, helped)}
        />
      );
    }
    return (
      <SupportHome
        articles={articles}
        suggested={suggested.flatMap((one) => articles.find((article) => article.id === one) ?? [])}
        talks={talks}
        loading={loading}
        onRetry={onRetry}
        team={team}
        search={search}
        onSearch={setSearch}
        onArticle={goToArticle}
        onTalk={(talk) => show([...stack, `talk:${talk}`])}
        onAsk={() => ask({})}
        hasDraft={support.textOf(support.next).trim() !== ""}
        locale={locale}
      />
    );
  }

  const talk = talks.find(({ id }) => top === `talk:${id}`);
  const title = talk ? titleOf(talk.messages) || "Conversation" : top.startsWith("talk:") ? "New message" : "Help";
  const label = ["Help", unread && `${unread} new ${unread === 1 ? "answer" : "answers"}`, news?.isFailed && "a message was not sent"].filter(Boolean).join(", ");

  return (
    <div
      ref={measure}
      data-slot="support-widget"
      className={cn("pointer-events-none inset-0 z-40 overflow-clip *:pointer-events-auto print:hidden", contained ? "absolute" : "fixed", isSheet && open && !contained && "z-50", className)}
    >
      <Dialog.Root
        open={open}
        onOpenChange={(next, details) => {
          // Escape belongs to the page while people work there.
          const at = document.activeElement;
          if (details.reason === "escape-key" && at !== document.body && !popup.current?.contains(at)) return details.cancel();
          setOpen(next);
        }}
        // On a wide screen people go on using the page behind it. On a phone it covers the page.
        modal={isSheet && !contained}
        disablePointerDismissal
      >
        <Dialog.Trigger
          ref={trigger}
          aria-label={label}
          inert={open}
          className={cn(
            "absolute right-4 grid size-12 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-lg outline-ring transition-[scale,opacity,translate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-3 active:scale-95 data-aside:translate-y-20",
            ease,
            contained ? "bottom-4" : "bottom-[max(1rem,env(safe-area-inset-bottom))]",
            open && "scale-75 opacity-0",
          )}
        >
          <Icon path="M9 9.2a3 3 0 0 1 5.9.7c0 2-2.9 2.4-2.9 4.3M12 17.6v.1" className="size-7" />
          {(unread > 0 || news?.isFailed) && (
            <span className={cn("absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-background bg-destructive px-1 text-xs leading-none font-semibold text-background tabular-nums transition-[scale] duration-300 starting:scale-0", ease)}>
              {news?.isFailed ? "!" : Math.min(unread, 99)}
            </span>
          )}
        </Dialog.Trigger>
        <Peek
          news={support.isReady && !open && isNews ? news : undefined}
          onOpen={(id) => {
            show(["home", `talk:${id}`]);
            setOpen(true);
          }}
          onDone={(id, byPerson) => {
            tell(id);
            if (byPerson) trigger.current?.focus();
          }}
          className={contained ? undefined : "mb-[max(0rem,calc(env(safe-area-inset-bottom)-1rem))]"}
        />
        <Spoken news={news} />

        {layer && (
          <Dialog.Portal container={layer} keepMounted={wasOpened}>
            <Dialog.Popup
              ref={popup}
              render={<div ref={setSheet} />}
              // Hidden with visibility, so every page keeps its scroll position.
              hidden={false}
              inert={!open}
              aria-modal={(isSheet && !contained) || undefined}
              initialFocus={(from) => (isFromStart.current ? false : from === "touch" ? popup.current : (startOf(top) ?? popup.current))}
              finalFocus={trigger}
              className={cn(
                "absolute flex flex-col overflow-clip bg-popover text-popover-foreground outline-none ease-[cubic-bezier(0.32,0.72,0,1)] data-closed:invisible motion-reduce:transition-none",
                isSheet
                  ? cn(
                      "inset-x-0 top-[var(--sheet-top,0px)] h-[var(--sheet-height,100%)] transition-[translate] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] data-closed:transition-[translate,visibility] data-closed:translate-y-full data-starting-style:translate-y-full",
                      // The shadow fills the place of the phone keyboard while it moves.
                      !contained && "shadow-[0_20rem_0_0_var(--popover)] [--safe-bottom:env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]",
                    )
                  : // It opens out of the round button, and folds back into it.
                    "right-4 bottom-4 h-[min(40rem,calc(100%-2rem))] w-96 rounded-xl border border-transparent shadow-(--shadow-popup) transition-[clip-path,opacity] duration-350 data-closed:transition-[clip-path,opacity,visibility] data-closed:delay-[0ms,120ms,0ms] data-closed:duration-[350ms,150ms,350ms] [clip-path:inset(-3rem_-3rem_-3rem_-3rem_round_0.75rem)] data-closed:opacity-0 data-closed:[clip-path:inset(calc(100%-3rem)_0rem_0rem_calc(100%-3rem)_round_1.5rem)] data-starting-style:opacity-0 data-starting-style:[clip-path:inset(calc(100%-3rem)_0rem_0rem_calc(100%-3rem)_round_1.5rem)]",
              )}
            >
              <header className="flex h-14 shrink-0 items-center gap-1 px-2.5">
                {stack.length > 1 && (
                  <Button variant="ghost" size="icon" aria-label="Back" onClick={() => show(stack.slice(0, -1))} className="text-muted-foreground pointer-coarse:size-11">
                    <Icon path={paths.back} className="size-5" />
                  </Button>
                )}
                <Dialog.Title className={cn("min-w-0 flex-1 truncate text-sm font-semibold", stack.length === 1 && "pl-2.5 text-base")}>{title}</Dialog.Title>
                <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close help" className="text-muted-foreground pointer-coarse:size-11" />}>
                  <Icon path={paths.close} className="size-5" />
                </Dialog.Close>
              </header>
              <div className="relative min-h-0 flex-1 overflow-clip">
                {opened.map((view) => (
                  <div
                    key={view}
                    data-view={view}
                    inert={view !== top}
                    className={cn(
                      "absolute inset-0 flex flex-col duration-300",
                      // Going back, the page has to be visible at once, or it could not take the focus.
                      view === top ? "transition-[opacity,translate]" : "transition-[opacity,translate,visibility]",
                      ease,
                      // What you came from waits on the left. What you left waits on the right.
                      view !== top && (stack.includes(view) ? "invisible -translate-x-10 opacity-0" : "invisible translate-x-10 opacity-0"),
                      view !== "home" && "starting:translate-x-10 starting:opacity-0",
                    )}
                  >
                    {draw(view)}
                  </div>
                ))}
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        )}
      </Dialog.Root>
    </div>
  );
}
