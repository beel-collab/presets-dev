"use client";

import { type ReactNode, useId, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { AvatarGroup } from "@/components/presets/avatar-group";
import { ChatThread } from "@/components/presets/chat-thread";
import { Input } from "@/components/presets/input";
import { Message } from "@/components/presets/message";
import { type Prompt, PromptInput } from "@/components/presets/prompt-input";
import { Icon, paths } from "@/components/presets/support-widget-parts";
import type { ShownMessage, ShownTalk, Support, SupportAbout } from "@/components/presets/support-widget-state";
import { type SupportTeam, useAnswerTime, useNow } from "@/components/presets/support-widget-time";

const pictures = { accept: "image/*", max: 5 };

export interface SupportTalkViewProps {
  id: string;
  /** Undefined while nothing was sent. */
  talk?: ShownTalk;
  support: Support;
  team: SupportTeam;
  /** The email of the person. Without it the first message asks for it. */
  email?: string;
  onSent: () => void;
  locale: string;
}

/** One conversation with the team, or the start of one. */
export function SupportTalkView({ id, talk, support, team, email, onSent, locale }: SupportTalkViewProps) {
  const [isMissing, setIsMissing] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const { sentence } = useAnswerTime(team, locale);
  const now = useNow();
  const address = email ?? support.email.trim();
  const isNew = !talk;
  const { search, article } = isNew ? support.about : {};
  const last = talk?.messages.at(-1);

  function send({ text, files }: Prompt) {
    if (isNew && !/^\S+@\S+\.\S+$/.test(address)) {
      setIsMissing(true);
      field.current?.focus();
      // The box puts the text back when sending fails.
      throw new Error("No email");
    }
    support.send(id, text, files, address);
    onSent();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ChatThread
        label={isNew ? "New message" : "Conversation"}
        // All in one turn. The thread would otherwise move each new question to the top.
        messages={(talk?.messages ?? []).map((message) => ({ ...message, id: message.id, from: "ai" as const, date: message.at, entry: message }))}
        locale={locale}
        className="[&_[data-message]]:last:pb-0"
        empty={
          <div className="flex flex-col gap-4 px-1 text-sm">
            <AvatarGroup label="Who answers" people={team.people} className="self-start" />
            <div>
              <h3 data-start tabIndex={-1} className="text-lg font-semibold tracking-tight outline-none">
                Tell us what is going on
              </h3>
              <p className="mt-1.5 leading-6 text-pretty text-muted-foreground">
                {sentence} {address && !isMissing ? `The answer also goes to ${address}, so you do not have to wait here.` : "You also get the answer by email, so you do not have to wait here."}
              </p>
            </div>
          </div>
        }
      >
        {({ entry }) => (
          <Entry message={entry} time={now === null ? "" : new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(new Date(entry.at))} onRetry={() => support.sendAgain(entry.id)}>
            {entry === last && entry.from === "person" && entry.state !== "failed" && entry.state !== "sending" && (
              <p role="status" className="mt-4 text-xs leading-5 text-pretty text-muted-foreground transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
                We have your message. {sentence} {address ? `The answer also goes to ${address}.` : "You also get the answer by email."}
              </p>
            )}
          </Entry>
        )}
      </ChatThread>

      <div className="flex shrink-0 flex-col gap-3 px-3 pt-2 pb-[max(0.75rem,var(--safe-bottom,0px))]">
        {(search || article) && (
          <div role="group" aria-label="Goes along with your message" className="flex flex-col gap-1.5 px-1">
            <p aria-hidden="true" className="text-xs text-muted-foreground">
              Goes along with your message
            </p>
            <div className="flex flex-wrap gap-1.5">
              {search && <Carried kind="search" label="You searched for" text={search} onRemove={() => support.carry({ search: undefined })} />}
              {article && <Carried kind="article" label="You read" text={article.title} onRemove={() => support.carry({ article: undefined })} />}
            </div>
          </div>
        )}
        {isNew && email === undefined && (
          <div className="flex flex-col gap-1.5 px-1">
            <label htmlFor={fieldId} className="text-xs text-muted-foreground">
              Your email, for the answer
            </label>
            <Input
              ref={field}
              id={fieldId}
              type="email"
              autoComplete="email"
              value={support.email}
              aria-invalid={isMissing || undefined}
              aria-describedby={isMissing ? `${fieldId}-error` : undefined}
              onValueChange={(value) => {
                support.setEmail(value);
                setIsMissing(false);
              }}
            />
            {isMissing && (
              <p id={`${fieldId}-error`} role="alert" className="text-xs text-destructive">
                Enter a full email, like you@example.com.
              </p>
            )}
          </div>
        )}
        <PromptInput
          data-support-composer
          label={isNew ? "Your message" : "Your reply"}
          placeholder={isNew ? "What happened, and where?" : "Write a reply"}
          files={pictures}
          value={support.textOf(id)}
          onValueChange={(text) => support.write(id, text)}
          onSend={send}
        />
      </div>
    </div>
  );
}

function Entry({ message, time, onRetry, children }: { message: ShownMessage; time: string; onRetry: () => void; children: ReactNode }) {
  const { from, name = "Support", src, text, files, about, state } = message;
  if (from === "team") {
    return (
      <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
        <Avatar name={name} src={src} size="sm" aria-hidden="true" />
        <div className="min-w-0">
          <p className="flex h-7 items-center gap-2 text-sm">
            <span className="min-w-0 truncate font-semibold">{name}</span>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{time}</span>
          </p>
          <Message from="ai" aria-label={`Answer from ${name}`} text={text} files={files} className="[&_[data-slot=markdown]]:gap-2.5 [&_[data-slot=markdown]]:text-sm [&_[data-slot=markdown]]:leading-6 [&_[data-slot=message-actions]]:hidden" />
        </div>
      </div>
    );
  }
  const words = writeAbout(about);
  return (
    <div>
      {words && <p className="mb-1.5 ml-auto max-w-[85%] text-right text-xs leading-5 text-pretty wrap-anywhere text-muted-foreground">{words}</p>}
      <Message
        from="person"
        text={text}
        files={files}
        status={state === "failed" ? "failed" : "done"}
        error="It was not sent. It stays here until you send it again."
        onRetry={state === "failed" ? onRetry : undefined}
        className="[&_[data-slot=message-actions]]:hidden [&_[data-slot=message-content]_p]:text-sm [&_[data-slot=message-content]_p]:leading-6"
      />
      {state !== "failed" && <p className="mt-1.5 text-right text-xs text-muted-foreground tabular-nums">{state === "sending" ? "Sending" : time}</p>}
      {children}
    </div>
  );
}

function writeAbout(about?: SupportAbout) {
  if (!about?.search && !about?.article) return "";
  return [about.search && `Searched for “${about.search}”`, about.article && `${about.search ? "read" : "Read"} “${about.article.title}”`].filter(Boolean).join(", ");
}

/** One thing that goes along. People see it before they send, and can take it away. */
function Carried({ kind, label, text, onRemove }: { kind: "search" | "article"; label: string; text: string; onRemove: () => void }) {
  return (
    <span data-carried={kind} className="flex h-8 max-w-full items-center gap-1.5 rounded-full bg-blue-soft pr-0.5 pl-3 text-xs text-blue-ink">
      <Icon path={kind === "search" ? paths.search : paths.page} className="size-3.5" />
      <span className="min-w-0 truncate" title={text}>
        <span className="sr-only">{label} </span>
        {text}
      </span>
      <button
        type="button"
        aria-label={`Remove “${text}”`}
        onClick={(event) => {
          const composer = event.currentTarget.closest("[data-view]")?.querySelector("textarea");
          onRemove();
          composer?.focus();
        }}
        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full outline-ring transition-colors hover:bg-blue-ink/12 focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <Icon path={paths.close} className="size-3.5" />
      </button>
    </span>
  );
}
