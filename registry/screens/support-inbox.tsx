"use client";

import { type KeyboardEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { Kbd } from "@/components/presets/kbd";
import { SearchField } from "@/components/presets/search-field";
import { type SidebarFrame, SidebarLayout } from "@/components/presets/sidebar";
import { Skeleton } from "@/components/presets/skeleton";
import { InboxAnswer, type SavedAnswer } from "@/components/presets/support-inbox-answer";
import { useGlide } from "@/components/presets/support-inbox-glide";
import { InboxRow, type RowMenu } from "@/components/presets/support-inbox-row";
import { arrange, belongs, type InboxServer, nameOf, type Question, sortFor, useInbox, type View } from "@/components/presets/support-inbox-state";
import { InboxTeamSelect, InboxViews, InboxViewSelect } from "@/components/presets/support-inbox-views";
import { OwnerMenu, SnoozeMenu, SupportIcon } from "@/components/presets/support-actions";
import { type Desk, firstName, minutesSince, writeWait, writeWhen } from "@/components/presets/support-talk";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";


/** The menu on the left. Without links there is none, for when this page already stands inside your own frame. */
type Frame = Partial<SidebarFrame>;

export interface SupportInboxProps extends InboxServer, Desk, Frame {
  /** The questions to start with. They are read once, when loading is over. Leave them out while you load. */
  questions?: Question[];
  /** The team promises an answer within this many hours. The list puts everything past it on top. */
  answerWithin?: number;
  /** Answers people give often, each with a name and a text. {name} becomes the first name of the customer. */
  savedAnswers?: SavedAnswer[];
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Tells the others that you started or stopped writing. */
  onWriting?: (id: string, isWriting: boolean) => Promise<unknown>;
}

const nobody: Question[] = [];
const noAnswers: SavedAnswer[] = [];

const wide = "(min-width: 48rem)";
function onWideChange(update: () => void) {
  const query = matchMedia(wide);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

/** All questions from customers for a team. They open and get their answer right in the list. */
export function SupportInbox(props: SupportInboxProps) {
  // A new list starts when loading ends, and takes the questions once. Later answers cannot overwrite what people did.
  const isMissing = props.loading || !props.questions;
  const { company = "", logo, links, bottomLinks, current = "", user = { name: props.me, email: "" }, accountLinks, onSignOut } = props;
  const inbox = <Inbox key={isMissing ? "loading" : "ready"} {...props} loading={props.loading || (!props.questions && !props.onRetry)} />;
  if (!links) return <main className="@container [--top:0rem]">{inbox}</main>;
  return (
    <SidebarLayout {...{ company, logo, links, bottomLinks, current, user, accountLinks, onSignOut }}>
      {inbox}
    </SidebarLayout>
  );
}

function Inbox({ questions: first = nobody, loading, onRetry, onSave, onSend, onListen, onWriting, me, team, now, answerWithin = 4, savedAnswers = noAnswers }: SupportInboxProps) {
  const desk = { me, team, now };
  const inbox = useInbox(first, { onSave, onSend, onListen }, desk);
  const { questions, drafts, unsaved, held } = inbox;
  const [view, setView] = useState<View>("open");
  const [search, setSearch] = useState("");
  // On large screens the one that waits longest is open from the start. On small ones, the sheet waits for a press.
  const [openId, setOpenId] = useState<string | undefined>(() => sortFor("open", first.filter((one) => belongs(one, "open", me)))[0]?.id);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [tabStop, setTabStop] = useState<string>();
  const [menu, setMenu] = useState<{ id: string; kind: RowMenu }>();
  const [message, setMessage] = useState("");
  const isWide = useSyncExternalStore(onWideChange, () => matchMedia(wide).matches, () => true);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  /** What gets the focus after the next change: a row, or the box under it. */
  const focusNext = useRef<{ id?: string; inBox: boolean }>(undefined);
  const takeBack = useRef<() => void>(undefined);
  const remember = useGlide(list);

  const isOpenView = !["answered", "snoozed", "closed"].includes(view);
  const waiting = questions.filter((question) => belongs(question, view, me));
  const longest = sortFor("open", waiting)[0];
  const groups = arrange(questions, view, search, held, desk, answerWithin);
  const rows = groups.flatMap((group) => group.rows);
  const open = questions.find(({ id }) => id === openId);
  const stop = [tabStop, openId].find((id) => rows.some((row) => row.id === id)) ?? rows[0]?.id;

  const rowButton = (id?: string) => list.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id ?? "")}"] [data-open]`);
  const title = () => document.querySelector<HTMLElement>("[data-inbox-title]");

  useLayoutEffect(() => {
    const next = focusNext.current;
    focusNext.current = undefined;
    if (!next) return;
    const target = (next.inBox && box.current) || rowButton(next.id) || title();
    target?.focus({ preventScroll: true });
    target?.closest("[data-row]")?.scrollIntoView({ block: "nearest" });
  });

  /** The next one that nobody else works on, after the row that is about to go. */
  function nextFree(id: string) {
    const at = rows.findIndex((row) => row.id === id);
    const isFree = (row: Question) => row.id !== id && !row.writer && !(row.id in held) && (!row.owner || row.owner === me);
    return rows.slice(at + 1).find(isFree) ?? rows.find(isFree);
  }

  /** Call it before a row leaves the view. The focus and the open box go on with another row. */
  function moveOn(id: string, goOn: boolean) {
    const at = rows.findIndex((row) => row.id === id);
    const neighbor = rows[at + 1] ?? rows[at - 1];
    const wasOpen = openId === id;
    const next = wasOpen && goOn && isWide ? nextFree(id) : undefined;
    if (wasOpen) setOpenId(next?.id);
    setIsSheetOpen(false);
    setTabStop((next ?? neighbor)?.id);
    focusNext.current = { id: (next ?? neighbor)?.id, inBox: Boolean(next) };
    inbox.letGo();
  }

  function change(question: Question, part: Partial<Question>, text: string) {
    remember();
    if (!belongs({ ...question, ...part }, view, me)) moveOn(question.id, true);
    else focusNext.current = isWide ? { id: question.id, inBox: false } : undefined;
    const undo = inbox.change(question.id, part);
    takeBack.current = () => {
      takeBack.current = undefined;
      remember();
      undo();
      setTabStop(question.id);
      focusNext.current = { id: question.id, inBox: false };
      setMessage("Taken back");
    };
    // The buttons in the message and Z do the same, and only once.
    const mine = takeBack.current;
    toast(text, { action: { label: "Undo", onClick: () => takeBack.current === mine && mine() } });
  }

  function giveTo(question: Question, owner?: string) {
    change(question, { owner }, owner === me ? "It is yours now" : owner ? `${firstName(owner)} has it now` : "Nobody has it now");
  }
  const snooze = (question: Question, until: string) => change(question, { state: "snoozed", until }, `Comes back ${writeWhen(until, now)}`);
  function close(question: Question) {
    if (question.state !== "closed") return change(question, { state: "closed", since: now, until: undefined }, `Closed “${question.subject}”`);
    change(question, { state: "open", since: question.messages.findLast((one) => !one.isTeam)?.at ?? question.since }, `Opened “${question.subject}” again`);
  }

  /** Only a help for the others, so nobody has to know when it fails. */
  async function tellTeam(id: string, isWriting: boolean) {
    try {
      await onWriting?.(id, isWriting);
    } catch {}
  }

  function send(question: Question, isLast: boolean) {
    remember();
    moveOn(question.id, true);
    void tellTeam(question.id, false);
    void inbox.send(question.id, drafts[question.id].trim(), isLast, () => {
      changeView("open");
      show(question.id, true);
    });
  }

  function write(question: Question, text: string) {
    const hadText = Boolean(drafts[question.id]);
    if (hadText !== Boolean(text)) void tellTeam(question.id, Boolean(text));
    inbox.write(question.id, text);
  }

  function show(id: string, inBox: boolean) {
    remember();
    setTabStop(id);
    setOpenId(id);
    if (!isWide) setIsSheetOpen(true);
    else focusNext.current = { id, inBox };
  }

  function press(id: string, isKey: boolean) {
    if (openId !== id || !isWide) return show(id, isKey);
    if (isKey) return box.current?.focus();
    remember();
    setOpenId(undefined);
  }

  function changeView(next: View) {
    setView(next);
    setSearch("");
    setOpenId(undefined);
    setTabStop(undefined);
    inbox.letGo();
    list.current?.parentElement?.scrollTo(0, 0);
  }

  function onRowKey(event: KeyboardEvent, question: Question) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const at = rows.findIndex((row) => row.id === question.id);
    const moves: Record<string, Question | undefined> = { ArrowUp: rows[at - 1], ArrowDown: rows[at + 1], k: rows[at - 1], j: rows[at + 1], Home: rows[0], End: rows.at(-1) };
    const actions: Record<string, () => void> = {
      t: () => question.owner !== me && giveTo(question, me),
      a: () => setMenu({ id: question.id, kind: "owner" }),
      s: () => setMenu({ id: question.id, kind: "snooze" }),
      e: () => close(question),
      z: () => takeBack.current?.(),
      Escape: () => {
        if (!openId) return;
        remember();
        setOpenId(undefined);
      },
    };
    if (event.key in moves) {
      event.preventDefault();
      rowButton(moves[event.key]?.id)?.focus();
    } else if (event.key in actions && !event.repeat) {
      event.preventDefault();
      actions[event.key]();
    }
  }

  const answer = open && (
    <InboxAnswer
      key={open.id}
      now={now}
      question={open}
      draft={drafts[open.id] ?? ""}
      savedAnswers={savedAnswers}
      isHeld={open.id in held}
      onDraft={(text) => write(open, text)}
      onSend={(isLast) => send(open, isLast)}
      onLeave={() => (isWide ? rowButton(open.id)?.focus() : setIsSheetOpen(false))}
      boxRef={box}
      actions={
        !isWide && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            <OwnerMenu desk={desk} owner={open.owner} onOwner={(owner) => giveTo(open, owner)} side="top" trigger={<Button variant="secondary" className="h-10 pointer-coarse:h-11 min-w-0 px-2">{open.owner ? firstName(open.owner) : "Give to"}</Button>} />
            <SnoozeMenu now={now} onSnooze={(until) => snooze(open, until)} side="top" align="center" trigger={<Button variant="secondary" className="h-10 pointer-coarse:h-11 px-2">Snooze</Button>} />
            <Button variant="secondary" className="h-10 pointer-coarse:h-11 px-2" onClick={() => close(open)}>
              {open.state === "closed" ? "Open again" : "Close"}
            </Button>
          </div>
        )
      }
    />
  );

  const isReady = !loading && !onRetry;
  return (
    // The top bar of the small layout is 3.5rem high.
    <div data-inbox className="group/inbox flex h-[calc(100dvh-var(--top,3.5rem))] flex-col bg-background text-foreground @4xl:h-dvh">
      <header className="shrink-0 border-b px-4 pt-3 @2xl:px-6 @2xl:pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex min-w-0 flex-1 items-baseline gap-3 @max-2xl:sr-only">
            <h1 data-inbox-title tabIndex={-1} className="text-xl font-semibold tracking-tight whitespace-nowrap outline-none">
              {nameOf(view)}
            </h1>
            <p className="truncate text-sm text-muted-foreground">
              {!isReady ? "\u00a0" : isOpenView && longest ? `${waiting.length} ${waiting.length === 1 ? "customer waits" : "customers wait"}, the longest for ${writeWait(minutesSince(longest.since, now))}` : `${waiting.length} ${waiting.length === 1 ? "question" : "questions"}`}
            </p>
          </div>
          <InboxViewSelect me={me} team={team} view={view} questions={questions} onView={changeView} className="mb-3 min-w-0 flex-[1.5] @2xl:hidden" />
          <SearchField aria-label="Search questions" placeholder="Search" value={search} onValueChange={setSearch} className="flex-1 @max-2xl:mb-3 @2xl:max-w-56" />
        </div>
        <div className="mt-2 hidden items-center gap-4 @2xl:flex">
          <InboxViews me={me} team={team} view={view} questions={isReady ? questions : []} onView={changeView} className="min-w-0 flex-1" />
          <InboxTeamSelect me={me} team={team} view={view} questions={isReady ? questions : []} onView={changeView} className="mb-1.5 w-40 shrink-0" />
        </div>
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto scroll-py-12 pb-16">
          <div ref={list} aria-busy={loading}>
            {onRetry && !loading ? (
              <EmptyState kind="error" as="h2" title="The questions did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
            ) : loading ? (
              Array.from({ length: 9 }, (_, index) => (
                <div key={index} className="flex h-9 items-center gap-4 border-b px-4 @2xl:px-6">
                  <Skeleton className="size-4 shrink-0 rounded-full" />
                  <Skeleton className="w-28 shrink-0" />
                  <Skeleton style={{ width: `${35 + ((index * 13) % 30)}%` }} />
                </div>
              ))
            ) : rows.length === 0 ? (
              search ? (
                <EmptyState
                  kind="no-results"
                  as="h2"
                  title="Nothing found"
                  description={`No question here with “${search}”.`}
                  action={
                    <Button
                      variant="secondary"
                      onClick={(event) => {
                        event.currentTarget.closest("[data-inbox]")?.querySelector<HTMLElement>("input[type=search]")?.focus();
                        setSearch("");
                      }}
                    >
                      Clear search
                    </Button>
                  }
                />
              ) : (
                <EmptyState as="h2" title={isOpenView ? "Nobody is waiting" : "Nothing here"} description={isOpenView ? "New questions show up here by themselves." : undefined} />
              )
            ) : (
              groups.map((group) => (
                <section key={group.id} aria-label={isOpenView ? group.name : nameOf(view)} >
                  {isOpenView && (
                    <h2 data-group={group.id} className="sticky top-0 z-2 flex h-9 items-center gap-2 border-b bg-muted px-4 text-xs font-medium @2xl:px-6">
                      <span className={cn(group.id === "late" && "text-destructive")}>{group.name}</span>
                      <span className="font-normal text-muted-foreground tabular-nums">{group.rows.length}</span>
                    </h2>
                  )}
                  <ul>
                    {group.rows.map((question) => {
                      const isOpen = question.id === openId && isWide;
                      return (
                        <InboxRow
                          key={question.id}
                          desk={desk}
                          hours={answerWithin}
                          question={question}
                          draft={drafts[question.id] ?? ""}
                          isOpen={isOpen}
                          isUnsaved={unsaved.includes(question.id)}
                          isHeld={question.id in held}
                          isTabStop={question.id === stop}
                          hasActions={isWide}
                          menu={menu?.id === question.id ? menu.kind : undefined}
                          onMenu={(kind) => setMenu(kind && { id: question.id, kind })}
                          onPress={(isKey) => press(question.id, isKey)}
                          onFocus={() => setTabStop(question.id)}
                          onKeyDown={(event) => onRowKey(event, question)}
                          onOwner={(owner) => giveTo(question, owner)}
                          onSnooze={(until) => snooze(question, until)}
                          onClose={() => close(question)}
                          finalFocus={() => (list.current?.contains(document.activeElement) ? (document.activeElement as HTMLElement) : (rowButton(stop) ?? title() ?? true))}
                        >
                          {isOpen && (
                            <div data-answer className="max-w-4xl pt-1 pr-4 pb-4 pl-13 @2xl:pr-6 @2xl:pl-15">
                              {answer}
                            </div>
                          )}
                        </InboxRow>
                      );
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>
        {/* Only there while the keyboard is on a row, which is when these keys work. */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none fixed bottom-4 left-1/2 z-20 hidden -translate-x-1/2 translate-y-2 items-center gap-4 rounded-full border border-transparent bg-popover shadow-(--shadow-popup) px-4 py-2 text-xs whitespace-nowrap text-muted-foreground opacity-0 transition-[opacity,translate] duration-200 motion-reduce:transition-none",
            "group-has-[[data-open]:focus-visible]/inbox:translate-y-0 group-has-[[data-open]:focus-visible]/inbox:opacity-100 @4xl:left-[calc(50%+7.5rem)] pointer-fine:md:flex",
          )}
        >
          {[["enter", "Answer"], ["t", "Take"], ["a", "Give to"], ["s", "Snooze"], ["e", "Close"], ["z", "Undo"]].map(([keys, label]) => (
            <span key={keys} className="flex items-center gap-1.5">
              <Kbd keys={keys} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <Drawer open={isSheetOpen && !isWide} onOpenChange={setIsSheetOpen} snapPoints={[1]}>
        {/* A phone would open its keyboard over the question, so the title gets the focus and not the box. */}
        <DrawerContent initialFocus={() => document.querySelector<HTMLElement>("[data-sheet-title]")} finalFocus={() => rowButton(tabStop) ?? title() ?? true}>
          {open && (
            <>
              <DrawerHeader>
                <DrawerTitle data-sheet-title tabIndex={-1} className="outline-none">{open.subject}</DrawerTitle>
                <DrawerDescription className="flex items-center gap-1.5">
                  {open.state === "open" && <SupportIcon name="snooze" />}
                  {open.state === "open" ? `${open.customer} waits for ${writeWait(minutesSince(open.since, now))}` : open.customer}
                </DrawerDescription>
              </DrawerHeader>
              <DrawerBody data-answer>{answer}</DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}
