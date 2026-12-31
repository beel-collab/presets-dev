"use client";

import { memo, type ReactNode, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { ChatThread } from "@/components/presets/chat-thread";
import { ConversationComposer } from "@/components/presets/conversation-composer";
import { ConversationCustomer } from "@/components/presets/conversation-customer";
import { ConversationEntry } from "@/components/presets/conversation-entry";
import { type ConversationServer, type Customer, type Draft, type Entry, type Fact, type Order, type Talk as TalkState, useConversation, waitsSince } from "@/components/presets/conversation-state";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton, SkeletonText } from "@/components/presets/skeleton";
import { OwnerMenu, SnoozeMenu, SupportIcon } from "@/components/presets/support-actions";
import { type Desk, firstName, minutesSince, snoozeChoices, writeWait, writeWhen } from "@/components/presets/support-talk";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface ConversationProps extends ConversationServer, Desk {
  /** What it is about. */
  subject?: string;
  /** Who it is. Leave it out while you load. */
  customer?: Customer;
  /** What they bought, newest first. Leave it out while you load. */
  orders?: Order[];
  /** Who has it and whether it is open. It is read once, when loading is over. Leave it out while you load. */
  talk?: TalkState;
  /** The talk so far, oldest first. It is read once, when loading is over. Leave it out while you load. */
  entries?: Entry[];
  /** What the assistant wrote before the page opened. Without it, the box is empty. */
  draft?: Draft | null;
  /** Your list of questions, for the arrow at the top. Without it, there is no arrow. */
  inboxHref?: string;
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
}

const wide = "(min-width: 48rem)";
function onWideChange(update: () => void) {
  const query = matchMedia(wide);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const start: TalkState = { state: "open" };
const nothing: Entry[] = [];
const noOrders: Order[] = [];

/** One long talk with one customer: every email, chat, call and note in one line, with their orders beside it. */
export function Conversation(props: ConversationProps) {
  const isMissing = !props.entries || !props.customer || !props.talk || !props.orders;
  return <Talk key={props.loading || isMissing ? "loading" : "ready"} {...props} loading={props.loading || (isMissing && !props.onRetry)} />;
}

function Talk({ inboxHref, subject, customer, orders = noOrders, talk: firstTalk = start, entries: first = nothing, draft, loading, onRetry, onSend, onSave, onDraft, onListen, me, team, now }: ConversationProps) {
  const desk = { me, team, now };
  const name = firstName(customer?.name ?? "");
  const state = useConversation({ entries: first, draft, talk: firstTalk, customer: customer?.name ?? "" }, { onSend, onSave, onDraft, onListen }, desk);
  const { talk, entries, openFacts, text } = state;
  const [sheet, setSheet] = useState<"answer" | "customer">();
  const isWide = useSyncExternalStore(onWideChange, () => matchMedia(wide).matches, () => true);
  const page = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLFormElement>(null);
  /** The part of the composer that gets the focus after the next change. */
  const focusNext = useRef<string>(undefined);
  const fact: Fact | undefined = openFacts[0];
  const isReady = !loading && !onRetry;

  useLayoutEffect(() => {
    const next = focusNext.current;
    focusNext.current = undefined;
    if (next) composer.current?.querySelector<HTMLElement>(next)?.focus({ preventScroll: true });
  });

  // The box gets small again after sending, which moves the talk. Its end has to stay in view.
  const lastOwn = entries.at(-1)?.isSending ? entries.at(-1)?.id : undefined;
  useEffect(() => {
    if (!lastOwn) return;
    const frame = requestAnimationFrame(() => {
      const talkBox = page.current?.querySelector("[data-slot=chat-thread] [role=region]");
      talkBox?.scrollTo({ top: talkBox.scrollHeight, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [lastOwn]);

  /** Brings the place a fact comes from into view. */
  function showSource(id?: string) {
    const element = id === undefined ? null : page.current?.querySelector(`[data-source="${CSS.escape(id)}"]`);
    element?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  function check(done: Fact) {
    const next = openFacts.find(({ id }) => id !== done.id);
    state.check(done.id);
    // So a person can go through all of them with Enter, and Enter once more sends it.
    focusNext.current = next ? "[data-right]" : "[data-send]";
    showSource(next?.at);
  }

  function send() {
    focusNext.current = "textarea";
    void state.send();
    if (!isWide) setSheet(undefined);
  }

  function readNews() {
    state.clearNews();
    setSheet(undefined);
    focusNext.current = "textarea";
    showSource(state.news);
  }

  const since = waitsSince(entries);
  const status = { open: since ? `Waits for ${writeWait(minutesSince(since, now))}` : "Open", answered: "Answered", snoozed: talk.until ? `Comes back ${writeWhen(talk.until, now).replace(/^T/, "t")}` : "", closed: "Closed" }[talk.state];
  const isAway = talk.state === "closed" || talk.state === "snoozed";
  const close = () =>
    isAway ? state.changeTalk({ state: "open", until: undefined }, "Open again") : state.changeTalk({ state: "closed", until: undefined }, `Closed the talk with ${name}`);

  const snooze = (until: string) => state.changeTalk({ state: "snoozed", until }, `Comes back ${writeWhen(until, now)}`);

  const form = <ConversationComposer state={state} name={name} fact={fact} onCheck={check} onReadNews={readNews} onSend={send} boxRef={composer} />;
  const actions = (
    <>
      <OwnerMenu
        desk={desk}
        owner={talk.owner}
        onOwner={(owner) => state.changeTalk({ owner }, owner ? `${firstName(owner)} has it now` : "Nobody has it now")}
        align="end"
        trigger={
          <Button variant="ghost" className="min-w-0 gap-2 px-2 font-normal pointer-coarse:h-11">
            {talk.owner && <Avatar name={talk.owner} size="sm" className="size-6 text-[0.625rem]" aria-hidden="true" />}
            {talk.owner ? firstName(talk.owner) : "Not taken"}
            <span className="sr-only">, give it to someone</span>
          </Button>
        }
      />
      <SnoozeMenu
        now={now}
        onSnooze={snooze}
        align="end"
        trigger={
          <Button variant="ghost" className="gap-2 px-2.5 font-normal pointer-coarse:h-11">
            <SupportIcon name="snooze" />
            Snooze
          </Button>
        }
      />
    </>
  );

  return (
    <div ref={page} className="flex h-dvh flex-col bg-muted text-foreground dark:bg-background">
      <a
        href="#talk"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      <header className="flex h-16 shrink-0 items-center gap-1 border-b bg-background px-1.5 sm:px-4">
        {inboxHref && (
          <a href={inboxHref} aria-label="Back to the inbox" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-muted-foreground pointer-coarse:size-11")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          </a>
        )}
        <div className="ml-1 min-w-0 flex-1">
          <h1 className="truncate leading-6 font-semibold tracking-tight">{subject ?? (loading ? <Skeleton className="my-1 h-4 w-48 max-w-full" /> : "Conversation")}</h1>
          <p className="truncate text-xs leading-5 text-muted-foreground">
            {isReady && <span className={cn("font-medium", talk.state === "open" ? "text-orange-ink" : "text-foreground")}>{status}. </span>}
            {customer?.name}
          </p>
        </div>
        {isReady && (
          <>
            {isWide && actions}
            <Button variant="secondary" className="px-3 lg:hidden pointer-coarse:h-11" onClick={() => setSheet("customer")}>
              Orders
              <span className="text-muted-foreground tabular-nums">{orders.length}</span>
            </Button>
            {isWide ? (
              <Button variant="secondary" className="ml-1 pointer-coarse:h-11" onClick={close}>
                {isAway ? "Open again" : "Close"}
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More" className="text-muted-foreground pointer-coarse:size-11" />}>
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="5" cy="12" r="1.75" />
                    <circle cx="12" cy="12" r="1.75" />
                    <circle cx="19" cy="12" r="1.75" />
                  </svg>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuItem onClick={close}>
                    <SupportIcon name={isAway ? "open" : "close"} />
                    {isAway ? "Open again" : "Close"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Snooze</DropdownMenuLabel>
                    {snoozeChoices(now).map(({ label, until }) => (
                      <DropdownMenuItem key={label} onClick={() => snooze(until)}>
                        {label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <main id="talk" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
          {onRetry && !loading ? (
            <EmptyState kind="error" as="h2" title="The talk did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
          ) : loading ? (
            <div aria-busy="true" className="mx-auto w-full max-w-3xl space-y-9 px-4 pt-8">
              {[2, 3, 1, 2].map((lines, index) => (
                <SkeletonText key={index} lines={lines} className="pl-12 text-sm leading-6" />
              ))}
              <span role="status" className="sr-only">Loading</span>
            </div>
          ) : (
            <>
              {/* What goes under the header fades out, so no line of text is cut. */}
              <div className="flex min-h-0 flex-1 flex-col mask-[linear-gradient(transparent,#000_2rem)]">
                <Timeline entries={entries} source={fact?.at} customer={customer?.name ?? ""} me={me} />
              </div>
              <div className="mx-auto w-full max-w-3xl px-2 pb-2 sm:px-4 sm:pb-4">
                <p role="status" className="h-6 px-2 text-xs">
                  {state.isWriting && <TextShimmer>{`${name} is writing`}</TextShimmer>}
                </p>
                {isWide ? (
                  form
                ) : (
                  <Bar onOpen={() => setSheet("answer")} title={text.trim() ? (openFacts.length ? "Check the draft" : "Go on with your text") : `Write to ${name}`}>
                    {text.trim()}
                  </Bar>
                )}
              </div>
            </>
          )}
        </main>
        <aside aria-label="Customer and orders" className="hidden w-88 shrink-0 overflow-y-auto border-l bg-background p-4 lg:block">
          {isReady && customer && <ConversationCustomer customer={customer} orders={orders} source={fact?.at} />}
        </aside>
      </div>

      <Drawer open={sheet !== undefined && !(sheet === "answer" && isWide)} onOpenChange={(open) => !open && setSheet(undefined)} snapPoints={[1]}>
        <DrawerContent initialFocus={() => document.querySelector<HTMLElement>("[data-sheet-title]")}>
          <DrawerHeader className={sheet === "answer" ? "pb-3" : undefined}>
            <DrawerTitle data-sheet-title tabIndex={-1} className="outline-none">
              {sheet === "customer" ? "Customer" : `Answer to ${name}`}
            </DrawerTitle>
          </DrawerHeader>
          <DrawerBody className={sheet === "customer" ? undefined : "px-2 pb-3"}>
            {sheet === "customer" ? (
              <>
                {!isWide && <div className="mb-5 -ml-2 flex gap-1">{actions}</div>}
                {customer && <ConversationCustomer customer={customer} orders={orders} source={fact?.at} />}
              </>
            ) : (
              form
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

// Not drawn again with every letter people type, since a talk can have hundreds of entries.
const Timeline = memo(function Timeline({ entries, source, customer, me }: { entries: Entry[]; source?: string; customer: string; me: string }) {
  return (
    <ChatThread
      label={`Everything with ${customer}`}
      // For the thread nothing here is a question to a machine, so no message takes the whole height.
      messages={entries.map((entry) => ({ id: entry.id, from: "ai" as const, text: entry.text, date: entry.at, entry }))}
      empty={<EmptyState title="Nothing yet" description={`Write the first message to ${firstName(customer)}.`} />}
    >
      {({ entry }) => <ConversationEntry entry={entry} me={me} isSource={entry.id === source} />}
    </ChatThread>
  );
});

/** On a phone the box would cover the talk, so it waits here and opens in a sheet. */
function Bar({ title, onOpen, children }: { title: string; onOpen: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onOpen} className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent bg-card shadow-(--shadow-box) py-2 pr-3 pl-4 text-left text-sm outline-ring focus-visible:outline-2">
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {children && <span className="block truncate text-xs leading-5 text-muted-foreground">{children}</span>}
      </span>
      <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 15 6-6 6 6" />
      </svg>
    </button>
  );
}
