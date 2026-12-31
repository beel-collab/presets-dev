"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { ChatList } from "@/components/presets/ai-chat-list";
import { type Chat, type ChatMessage, isBusy, newId, type StreamAnswer, threadOf, useChats } from "@/components/presets/ai-chat-state";
import { Button } from "@/components/presets/button";
import { ChatThread } from "@/components/presets/chat-thread";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import type { FileInfo } from "@/components/presets/file-chip";
import { Markdown } from "@/components/presets/markdown";
import { Message } from "@/components/presets/message";
import { PromptInput } from "@/components/presets/prompt-input";
import { type Feedback, ResponseFeedback } from "@/components/presets/response-feedback";
import { renderSource, SourceList, Sources } from "@/components/presets/sources";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { ToolCallGroup } from "@/components/presets/tool-call";
import { cn } from "@/lib/utils";

const sheetHeights = [0.7, 1];

export interface AiChatProps {
  /** The past chats. Later changes are kept here, so load them before you show this. */
  chats: Chat[];
  /** Gives the answer piece by piece. Throw an error when it fails, and people can try again. */
  stream: StreamAnswer;
  /** Saves a chat after a question, after an answer is over, and after a new name. Throw an error when it did not work. */
  onSave: (chat: Chat) => Promise<unknown>;
  /** Deletes a chat when undo is over. Throw an error when it did not work, and the chat comes back. */
  onDelete: (id: string) => Promise<unknown>;
  /** Uploads one file and gives back what the chat keeps of it. Without it, people cannot add files. */
  onUpload?: (file: File) => Promise<FileInfo>;
  /** Saves what people think of an answer, or null when they take it back. Without it, the thumbs do not show. */
  onFeedback?: (message: ChatMessage, feedback: Feedback | null) => Promise<unknown>;
  /** What people can ask with one press in a new chat, each with a small icon or a logo. */
  questions?: { question: string; icon?: ReactNode }[];
  /** Tools in the message box, such as a model picker. */
  tools?: ReactNode;
  className?: string;
}

/** A whole chat page: past chats at the side, or in a sheet on phones, and the open chat. */
export function AiChat({ chats: first, stream, onSave, onDelete, onUpload, onFeedback, questions = [], tools, className }: AiChatProps) {
  const { chats, openId, failed, tryAgain, open, ask, edit, retry, show, stop, rename, remove, restore, forget } = useChats({ first, stream, onSave, onDelete });
  const [listOpen, setListOpen] = useState(false);
  // What people typed stays with its chat.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  /** The chat whose files are on their way. */
  const [uploading, setUploading] = useState<string>();
  const main = useRef<HTMLElement>(null);

  const chat = chats.find(({ id, removed }) => id === openId && !removed);
  const thread = chat ? threadOf(chat) : [];
  const last = thread.at(-1);
  const isNew = thread.length === 0;
  const prompt = useGlide(isNew, openId);

  function goTo(id: string, message?: string) {
    open(id);
    setListOpen(false);
    if (message) requestAnimationFrame(() => requestAnimationFrame(() => showMessage(main.current, message)));
  }
  function startNew() {
    open(newId());
    setListOpen(false);
    focusBox();
  }
  async function send(text: string, files: File[]) {
    if (!files.length || !onUpload) return ask(text);
    setUploading(openId);
    try {
      ask(text, await Promise.all(files.map(onUpload)));
    } finally {
      setUploading(undefined);
    }
  }
  /** The other version is a new element, so the focus moves to the same button there. */
  function showVersion(message: ChatMessage, id: string) {
    const label = document.activeElement?.getAttribute("aria-label");
    show(message, id);
    requestAnimationFrame(() => main.current?.querySelector<HTMLElement>(`[data-message="${CSS.escape(id)}"] button[aria-label="${label}"]`)?.focus({ preventScroll: true }));
  }
  /** What people pressed is gone after a question, so the cursor goes to the message box. On phones that would open the keyboard. */
  function focusBoxWithKeys() {
    if (!matchMedia("(pointer: coarse)").matches) focusBox();
  }
  function focusBox() {
    requestAnimationFrame(() => requestAnimationFrame(() => main.current?.querySelector<HTMLElement>("textarea[aria-label=Message]")?.focus({ preventScroll: true })));
  }

  const list = (
    <ChatList chats={chats} openId={openId} onOpen={goTo} onRename={rename} onRemove={remove} onRestore={restore} onForget={forget} />
  );

  return (
    <div className={cn("@container h-dvh w-full overflow-hidden bg-background text-foreground", className)}>
      <div className="flex h-full">
        <aside aria-label="Past chats" className="hidden w-68 shrink-0 flex-col border-r bg-card @3xl:flex">
          <div className="p-3">
            <Button variant="secondary" className="w-full justify-start gap-2 px-3" onClick={startNew}>
              <Icon path={newChat} />
              New chat
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-inherit [scrollbar-width:thin]">{list}</div>
        </aside>

        <main ref={main} className="relative flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-1 px-2 @3xl:px-0">
            <Drawer side="left" snapPoints={sheetHeights} open={listOpen} onOpenChange={setListOpen}>
              <DrawerTrigger render={<Button variant="ghost" size="icon" aria-label="Past chats" className="size-10 @3xl:hidden" />}>
                <Icon path="M4 7h16M4 12h16M4 17h9" />
                {chats.some(({ unread }) => unread) && <span className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-background" />}
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Chats</DrawerTitle>
                </DrawerHeader>
                <DrawerBody className="bg-popover px-2">{list}</DrawerBody>
              </DrawerContent>
            </Drawer>
            <h1 className="min-w-0 flex-1 truncate text-center text-sm font-semibold @3xl:mx-auto @3xl:max-w-3xl @3xl:px-4 @3xl:text-start">{chat?.title ?? "New chat"}</h1>
            <Button variant="ghost" size="icon" aria-label="New chat" className={cn("size-10 @3xl:hidden", isNew && "invisible")} onClick={startNew}>
              <Icon path={newChat} />
            </Button>
          </header>

          {isNew ? (
            <h2 className="mx-auto flex w-full max-w-3xl flex-1 items-end px-4 pb-4 text-2xl font-semibold tracking-tight text-balance">What do you want to know?</h2>
          ) : (
            <ChatThread key={openId} messages={thread} label={chat?.title}>
              {(message) => (
                <ChatMessageView
                  message={message}
                  onFeedback={onFeedback && ((feedback) => onFeedback(message, feedback))}
                  versions={chat!.messages.filter(({ parent }) => parent === message.parent)}
                  onShow={(id) => showVersion(message, id)}
                  onEdit={message.from === "person" ? (text) => {
                          edit(message, text);
                          focusBoxWithKeys();
                        } : undefined}
                  onRetry={message.from === "ai" ? () => {
                          retry(message);
                          focusBoxWithKeys();
                        } : undefined}
                />
              )}
            </ChatThread>
          )}

          <div ref={prompt} className="z-1 mx-auto w-full max-w-3xl px-3 @3xl:px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Failed chats={chats} failed={failed} onTryAgain={tryAgain} />
            <PromptInput
              key={openId}
              placeholder={isNew ? "Ask anything" : "Ask more"}
              value={drafts[openId] ?? ""}
              onValueChange={(text) => setDrafts((all) => ({ ...all, [openId]: text }))}
              files={onUpload && {}}
              busy={uploading === openId || (last && isBusy(last))}
              onStop={uploading === openId ? undefined : () => last && stop(last)}
              onSend={({ text, files }) => send(text, files)}
            >
              {tools}
            </PromptInput>
          </div>

          {isNew && questions.length > 0 && (
            <ul className="mx-auto grid w-full max-w-3xl flex-[1.4] content-start gap-2 px-3 pt-2 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0 @2xl:grid-cols-2">
              {questions.map(({ question, icon }) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => {
                      ask(question);
                      focusBoxWithKeys();
                    }}
                    className="flex size-full min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-3.5 py-2.5 text-start text-sm text-pretty outline-ring transition-[background-color,box-shadow] hover:shadow-(--shadow-popup) focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                  >
                    {icon && (
                      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md border bg-card [&_svg]:size-4">
                        {icon}
                      </span>
                    )}
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </main>
      </div>
    </div>
  );
}

/** What the server did not take. The chats stay on the page, so people lose nothing while they are here. */
function Failed({ chats, failed, onTryAgain }: { chats: Chat[]; failed: Record<string, "save" | "delete">; onTryAgain: () => void }) {
  const titles = (kind: "save" | "delete") => chats.filter(({ id }) => failed[id] === kind).map(({ title }) => `“${title}”`).join(", ");
  const [unsaved, undeleted] = [titles("save"), titles("delete")];
  return (
    <div role="alert" className="flex items-center justify-between gap-3 px-2 pb-2 text-sm text-destructive empty:hidden">
      {(unsaved || undeleted) && (
        <>
          <p className="line-clamp-3 min-w-0">
            {unsaved && `Not saved: ${unsaved}. `}
            {undeleted && `Not deleted: ${undeleted}.`}
          </p>
          <Button variant="secondary" size="sm" onClick={onTryAgain}>
            Try again
          </Button>
        </>
      )}
    </div>
  );
}

interface ChatMessageViewProps {
  message: ChatMessage;
  versions: ChatMessage[];
  onFeedback?: (feedback: Feedback | null) => Promise<unknown>;
  onShow: (id: string) => void;
  onEdit?: (text: string) => void;
  onRetry?: () => void;
}

function ChatMessageView({ message, versions, onFeedback, onShow, onEdit, onRetry }: ChatMessageViewProps) {
  const { id, from, text, status = "done", files, calls = [], sources = [] } = message;
  const busy = isBusy(message);
  let answer: ReactNode;
  if (from === "ai" && (calls.length || sources.length)) {
    answer = (
      <div className="flex flex-col gap-4">
        <Sources sources={sources}>
          {calls.length > 0 && <ToolCallGroup calls={calls} working={busy && !text} />}
          {text && <Markdown text={text} streaming={busy} renderSource={renderSource} />}
          {!busy && text && <SourceList />}
        </Sources>
      </div>
    );
  } else if (status === "thinking" && !text) answer = <TextShimmer className="text-sm leading-[1.7]">Thinking</TextShimmer>;

  return (
    <Message
      from={from}
      text={text}
      status={status}
      files={files}
      onEdit={onEdit}
      onRetry={onRetry}
      versions={versions.length > 1 ? { current: versions.findIndex((one) => one.id === id) + 1, count: versions.length, onChange: (version) => onShow(versions[version - 1].id) } : undefined}
      actions={
        from === "ai" &&
        status === "done" &&
        onFeedback && <ResponseFeedback key={id} onSend={onFeedback} />
      }
    >
      {answer}
    </Message>
  );
}

/** With the first question, the prompt moves from the middle of the page to its end. It glides there instead of jumping. */
function useGlide(isNew: boolean, chatId: string) {
  const box = useRef<HTMLDivElement>(null);
  const before = useRef({ top: 0, isNew, chatId });
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const last = before.current;
    const top = element.offsetTop;
    before.current = { top, isNew, chatId };
    if (!last.isNew || isNew || last.chatId !== chatId || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.animate({ translate: [`0 ${last.top - top}px`, "0 0"] }, { duration: 400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  });
  return box;
}

/** Scrolls to a message that a search found, and lights it up for a moment. */
function showMessage(root: HTMLElement | null, id: string) {
  const message = root?.querySelector<HTMLElement>(`[data-message="${CSS.escape(id)}"]`);
  const scroller = message?.closest("[role=region]");
  if (!message || !scroller) return;
  scroller.scrollTop += message.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 24;
  message.animate({ backgroundColor: ["var(--chosen)", "transparent"], boxShadow: ["0 0 0 12px var(--chosen)", "0 0 0 12px transparent"], borderRadius: ["8px", "8px"] }, { duration: 1400, easing: "ease-in" });
}

const newChat = "M12 20h8M4 20h3L19 8a2.1 2.1 0 0 0-3-3L4 17z";

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
