"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { type AskAboutPage, PanelChat, type PanelMessage } from "@/components/presets/ai-side-panel-chat";
import { askIcon, Icon, markPassage, type PageBlock, type PageChange, PageText, type Passage, showBlock } from "@/components/presets/ai-side-panel-page";
import type { ChangeAnswer } from "@/components/presets/ai-text-change";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { cn } from "@/lib/utils";

/** The sheet on phones rests at its own height, so the message box is always on the screen. */
const sheetHeights = [1];
let count = 0;

export interface AiSidePanelProps {
  /** The page as a list of titles, headings and paragraphs. Later changes are kept here. */
  page: PageBlock[];
  /** Answers a question about the page. Throw an error when it fails, and people can try again. */
  ask: AskAboutPage;
  /** Saves the whole page after a change was accepted or undone. Throw an error when it did not work. */
  onPageChange: (page: PageBlock[]) => Promise<unknown>;
  /** The conversation when the page opens. */
  messages?: PanelMessage[];
  /** The changes that belong to those messages. */
  changes?: PageChange[];
  /** What people can ask with one press before they write. */
  pageQuestions?: string[];
  /** What people can ask with one press about the words they chose. */
  passageQuestions?: string[];
  className?: string;
}

/** A page with an assistant beside it. On small screens the assistant is a sheet over the page. */
export function AiSidePanel({ page, ask, onPageChange, messages: firstMessages = [], changes: firstChanges = [], pageQuestions = [], passageQuestions = [], className }: AiSidePanelProps) {
  const askButton = useRef<HTMLButtonElement>(null);
  const [blocks, setBlocks] = useState(page);
  const [messages, setMessages] = useState(firstMessages);
  const [changes, setChanges] = useState(firstChanges);
  const [passage, setPassage] = useState<Passage>();
  const [panelOpen, setPanelOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  /** The page as it is now, also for an answer that was asked before, and the last save. The next save waits for it. */
  const latest = useRef(page);
  const saving = useRef<Promise<void>>(undefined);
  const layout = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const running = useRef<AbortController>(undefined);
  const isWide = useIsWide(layout);

  useEffect(() => () => running.current?.abort(), []);

  const last = messages.at(-1);
  const busy = last?.status === "thinking" || last?.status === "streaming";

  async function answer(question: string, about: Passage | undefined, before: PanelMessage[]) {
    const id = `answer-${count++}`;
    const stop = new AbortController();
    running.current = stop;
    const asked: PanelMessage = { id: `question-${count++}`, from: "person", text: question, passage: about };
    setMessages([...before, asked, { id, from: "ai", text: "", status: "thinking" }]);
    const edit = (to: (message: PanelMessage) => Partial<PanelMessage>) =>
      setMessages((all) => all.map((message) => (message.id === id ? { ...message, ...to(message) } : message)));
    // Stops at once, also when the server is slow to notice.
    stop.signal.addEventListener("abort", () => edit(({ status }) => ({ status: status === "done" ? status : "stopped" })));
    try {
      for await (const part of ask({ question, passage: about, blocks, messages: before, signal: stop.signal })) {
        if (stop.signal.aborted) return;
        if (part.type === "text") edit((message) => ({ text: message.text + part.text, status: "streaming" }));
        // An AI can make up an id.
        else if (!latest.current.some(({ id }) => id === part.block)) continue;
        else if (part.type === "place") edit(({ places = [] }) => ({ places: [...places, part.block] }));
        else {
          const change = { id: `change-${count++}`, block: part.block, after: part.text, before: latest.current.find((block) => block.id === part.block)?.text ?? "" };
          // A new idea for the same block takes the place of the one before it.
          setChanges((all) => [...all.map((one) => (one.block === part.block && !one.answer ? { ...one, answer: "refused" as const } : one)), change]);
          edit((message) => ({ changes: [...(message.changes ?? []), change.id] }));
        }
      }
      if (!stop.signal.aborted) edit(() => ({ status: "done" }));
    } catch {
      if (!stop.signal.aborted) edit(() => ({ status: "failed" }));
    }
  }

  function send(question: string) {
    answer(question, passage, messages);
    dropPassage();
    focusBox();
  }
  function startOver() {
    setMessages([]);
    focusBox();
  }
  function retry() {
    const question = messages.at(-2);
    if (question) answer(question.text, question.passage, messages.slice(0, -2));
    focusBox();
  }

  function choosePassage(next: Passage) {
    setPassage(next);
    openPanel(true);
  }
  function openPanel(toWrite = isWide) {
    if (isWide) setPanelOpen(true);
    else setSheetOpen(true);
    if (toWrite) focusBox(true);
  }
  function closePanel() {
    setPanelOpen(false);
    requestAnimationFrame(() => askButton.current?.focus());
  }
  function dropPassage() {
    setPassage(undefined);
    markPassage();
  }

  function save() {
    const waiting = Promise.resolve(saving.current).then(async () => {
      // A newer page is on its way already.
      if (saving.current !== waiting) return;
      try {
        await onPageChange(latest.current);
        setUnsaved(false);
      } catch {
        setUnsaved(true);
      }
    });
    saving.current = waiting;
  }

  function decide(chosen: PageChange[], to: ChangeAnswer | undefined, fromPage = false) {
    const next = blocks.map((block) => {
      const change = chosen.find((one) => one.block === block.id);
      return change ? { ...block, text: to === "accepted" ? change.after : change.answer === "accepted" ? change.before : block.text } : block;
    });
    setBlocks(next);
    latest.current = next;
    setChanges((all) => all.map((change) => (chosen.some(({ id }) => id === change.id) ? { ...change, answer: to } : change)));
    if (next.some(({ text }, index) => text !== blocks[index].text)) save();
    if (!fromPage) return;
    // The buttons go away, so the focus moves on to the next change, or to the page.
    const at = blocks.findIndex(({ id }) => id === chosen[0].block);
    const order = [...blocks.slice(at + 1), ...blocks.slice(0, at)];
    const waiting = order.find(({ id }) => changes.some((change) => change.block === id && !change.answer));
    requestAnimationFrame(() => (text.current?.querySelector<HTMLElement>(waiting ? `[data-block="${CSS.escape(waiting.id)}"] [role=group] button` : "none") ?? text.current)?.focus({ preventScroll: !waiting }));
  }

  function show(block: string) {
    setSheetOpen(false);
    showBlock(text.current, block);
  }

  const left = changes.filter(({ answer }) => !answer).length;
  const chat = (
    <PanelChat
      blocks={blocks}
      messages={messages}
      changes={changes}
      passage={passage}
      busy={busy}
      pageQuestions={pageQuestions}
      passageQuestions={passageQuestions}
      onAsk={send}
      onStop={() => running.current?.abort()}
      onRetry={retry}
      onDropPassage={dropPassage}
      onShow={show}
      onAnswer={decide}
    />
  );

  const startOverButton = (
    <Button variant="ghost" size="sm" className="-my-1 text-muted-foreground hover:text-foreground" disabled={busy} focusableWhenDisabled onClick={startOver}>
      Start over
    </Button>
  );

  return (
    <div ref={layout} className={cn("@container h-dvh w-full overflow-hidden bg-background text-foreground", className)}>
      <div className="flex h-full">
        <main className="relative flex min-w-0 flex-1 flex-col">
          <div role="alert" className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2 text-sm text-destructive empty:hidden">
            {unsaved && (
              <>
                The page is not saved.
                <Button variant="secondary" size="sm" onClick={save}>
                  Save again
                </Button>
              </>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
            <PageText root={text} blocks={blocks} changes={changes} onAsk={choosePassage} onAnswer={(change, to) => decide([change], to, true)} />
          </div>
          {!(isWide && panelOpen) && (
            // With little room it is a bar below the page, so it never lies on the text.
            <div className="shrink-0 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] @4xl:absolute @4xl:right-0 @4xl:bottom-1 @4xl:border-0">
              <Button ref={askButton} className="h-10 pointer-coarse:h-11 w-full px-4 @4xl:shadow-lg" onClick={() => openPanel()}>
                <Icon path={askIcon} />
                {left ? `See ${left} ${left === 1 ? "change" : "changes"}` : "Ask"}
              </Button>
            </div>
          )}
          <p role="status" className="sr-only">
            {left ? `${left} ${left === 1 ? "change waits" : "changes wait"} for your answer` : ""}
          </p>
        </main>

        {panelOpen && (
          <aside data-panel aria-label="Assistant" className="hidden w-96 shrink-0 flex-col border-l bg-card @4xl:flex">
            <header className="flex h-14 shrink-0 items-center gap-1 pr-2 pl-4">
              <span className="mr-1.5 grid size-7 place-items-center rounded-sm bg-purple-soft text-purple-ink [&_svg]:size-4">
                <Icon path={askIcon} />
              </span>
              <h2 className="flex-1 text-sm font-semibold">Assistant</h2>
              {messages.length > 0 && startOverButton}
              <Button variant="ghost" size="icon" aria-label="Close the assistant" className="text-muted-foreground" onClick={closePanel}>
                <Icon path="M18 6 6 18M6 6l12 12" />
              </Button>
            </header>
            {isWide && chat}
          </aside>
        )}
      </div>

      <Drawer side="right" snapPoints={sheetHeights} open={sheetOpen && !isWide} onOpenChange={setSheetOpen}>
        <DrawerContent data-panel className="max-sm:h-[80dvh]">
          <DrawerHeader className="flex-row items-center justify-between">
            <DrawerTitle>Assistant</DrawerTitle>
            {messages.length > 0 && startOverButton}
          </DrawerHeader>
          <div className="flex min-h-0 flex-1 flex-col">{chat}</div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

/**
 * Puts the cursor in the message box, because the button people pressed is gone.
 * On phones that opens the keyboard, so only when they want to write.
 */
function focusBox(toWrite = false) {
  if (!toWrite && matchMedia("(pointer: coarse)").matches) return;
  // The box may only be there after the panel has opened.
  setTimeout(() => document.querySelector<HTMLElement>("[data-panel] textarea")?.focus({ preventScroll: true }), 60);
}

/** Whether there is room for the panel beside the page. The same width as @4xl. */
function useIsWide(layout: React.RefObject<HTMLElement | null>) {
  return useSyncExternalStore(
    (update) => {
      const observer = new ResizeObserver(update);
      if (layout.current) observer.observe(layout.current);
      return () => observer.disconnect();
    },
    () => (layout.current?.offsetWidth ?? 896) >= 896,
    () => true,
  );
}
