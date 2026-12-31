"use client";

import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { TextChange } from "@/components/presets/ai-text-change";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { fillPrompt, followNames, namesIn, type PromptValue, type PromptVersion, type PublishPrompt, type RunPrompt, splitPrompt } from "@/components/presets/prompt-editor-names";
import { PublishButton } from "@/components/presets/prompt-editor-publish";
import { FilledText, PromptText, typeInto } from "@/components/presets/prompt-editor-text";
import { type PromptAnswer, PromptTry } from "@/components/presets/prompt-editor-try";
import { type PromptSource, VersionLine } from "@/components/presets/prompt-editor-versions";
import { Skeleton } from "@/components/presets/skeleton";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export interface PromptEditorProps {
  /** What the prompt does in your product, such as "Reply to a review". */
  name: string;
  /** Everything that was live, oldest first. The last one is live now. Leave it out while you load. */
  versions?: PromptVersion[];
  /** The text people work on. Without it they start from the live version. */
  draft?: string;
  /** Values to try it with, by the name of the variable. */
  values?: Record<string, string>;
  /** Answers that are already there, made with these values: by the number of a version, or for the draft. */
  answers?: Partial<Record<PromptSource, string>>;
  /** Asks the model. Throw an error when it fails. */
  run: RunPrompt;
  /** Saves the draft as the next version and makes it live. Throw an error when it did not work. */
  onPublish: PublishPrompt;
  /** Called for every change of the draft, so you can keep it. */
  onDraftChange?: (text: string) => void;
  /** Shows gray shapes, also when versions are missing. */
  loading?: boolean;
  locale?: string;
  className?: string;
}

/** The text behind an AI feature: write it, fill in its variables, try it, and publish it as a new version. */
export function PromptEditor({ loading, versions, className, ...props }: PromptEditorProps) {
  if (loading || !versions) return <Loading className={className} />;
  return <Editor versions={versions} className={className} {...props} />;
}

function Editor({ name, versions: firstVersions, draft: firstDraft, values: firstValues = {}, answers: firstAnswers = {}, run, onPublish, onDraftChange, locale = "en-US", className }: PromptEditorProps & { versions: PromptVersion[] }) {
  const [versions, setVersions] = useState(firstVersions);
  const live = versions.at(-1);
  const [draft, setDraft] = useState(firstDraft ?? live?.text ?? "");
  const [source, setSource] = useState<PromptSource>("draft");
  const [fields, setFields] = useState<PromptValue[]>(() => namesIn([draft, ...versions.map(({ text }) => text)].join("\n")).map((name) => ({ name, value: firstValues[name] ?? "" })));
  const values = Object.fromEntries(fields.map(({ name, value }) => [name, value]));
  const [answers, setAnswers] = useState<Partial<Record<PromptSource, PromptAnswer>>>(() => {
    const texts: { source: PromptSource; text: string }[] = [{ source: "draft", text: draft }, ...versions.map(({ number, text }) => ({ source: number, text }))];
    return Object.fromEntries(texts.flatMap(({ source, text }) => (firstAnswers[source] === undefined ? [] : [[source, { text: firstAnswers[source], prompt: fillPrompt(text, values), state: "done" }]])));
  });
  const [active, setActive] = useState<string>();
  const [showValues, setShowValues] = useState(false);
  const [caret, setCaret] = useState<number>();
  /** The draft and its answer before people brought an old version back. */
  const [replaced, setReplaced] = useState<{ draft: string; answer?: PromptAnswer }>();
  const [news, setNews] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const running = useRef(new Map<PromptSource, AbortController>());
  const switchId = useId();
  useEffect(() => {
    const all = running.current;
    return () => all.forEach((stopper) => stopper.abort());
  }, []);

  const older = versions.find(({ number }) => number === source);
  const shown = older?.text ?? draft;
  const changed = draft !== live?.text;
  const [names, liveNames] = [namesIn(draft), namesIn(live?.text ?? "")];
  const answer = answers[source];
  // While people still type a name, it is not wrong yet.
  const broken = splitPrompt(draft).find(({ kind, at, text }) => kind === "broken" && !(caret !== undefined && caret >= at && caret <= at + text.length));

  function updateDraft(next: string) {
    setFields(followNames(fields, draft, next, versions.flatMap(({ text }) => namesIn(text))));
    setDraft(next);
    setNews("");
    onDraftChange?.(next);
  }

  function replace(start: number, end: number, words: string) {
    const element = field.current!;
    // On phones the focus would open the keyboard.
    if (matchMedia("(pointer: coarse)").matches) return updateDraft(draft.slice(0, start) + words + draft.slice(end));
    element.focus({ preventScroll: true });
    element.setSelectionRange(start, end);
    typeInto(element, words, updateDraft);
  }

  function addVariable() {
    const element = field.current!;
    element.focus();
    const at = element.selectionEnd;
    let name = "name";
    for (let count = 2; fields.some((one) => one.name === name); count++) name = `name_${count}`;
    const space = at > 0 && !/\s/.test(draft[at - 1]) ? " " : "";
    element.setSelectionRange(at, at);
    typeInto(element, `${space}{{${name}}}`, updateDraft);
    // Its name is selected, so people type their own over it.
    const start = at + space.length + 2;
    requestAnimationFrame(() => element.setSelectionRange(start, start + name.length));
  }

  async function tryIt() {
    if (!shown.trim() || answer?.state === "writing") return;
    const stopper = new AbortController();
    running.current.set(source, stopper);
    const prompt = fillPrompt(shown, values);
    const change = (to: Partial<PromptAnswer>) => setAnswers((all) => ({ ...all, [source]: { text: "", prompt, state: "writing", ...all[source], ...to } }));
    change({ text: "", prompt, state: "writing" });
    requestAnimationFrame(() =>
      root.current?.querySelector("article")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }),
    );
    try {
      let text = "";
      for await (const part of run({ prompt, text: shown, values, signal: stopper.signal })) {
        if (stopper.signal.aborted) return;
        text += part;
        change({ text });
      }
      if (!stopper.signal.aborted) change({ state: "done" });
    } catch {
      if (!stopper.signal.aborted) change({ state: "failed" });
    }
  }

  function stop() {
    running.current.get(source)?.abort();
    setAnswers((all) => ({ ...all, [source]: answer && { ...answer, state: "stopped" } }));
  }

  function goToDraft() {
    root.current?.querySelector<HTMLElement>("[role=radio][aria-checked=true]")?.focus({ preventScroll: true });
  }

  function bringBack({ number, text }: PromptVersion) {
    running.current.get("draft")?.abort();
    // The button is gone, so the keyboard goes on from the draft.
    flushSync(() => {
      setReplaced({ draft, answer: answers.draft?.state === "writing" ? undefined : answers.draft });
      updateDraft(text);
      setAnswers((all) => ({ ...all, draft: all[number]?.state === "writing" ? undefined : all[number] }));
      setSource("draft");
      setNews(`Version ${number} is your draft now.`);
    });
    goToDraft();
  }

  async function publish(note: string) {
    const version = await onPublish({ number: (live?.number ?? 0) + 1, text: draft, note });
    setVersions((all) => [...all, version]);
    setAnswers((all) => ({ ...all, [version.number]: all.draft?.state === "writing" ? undefined : all.draft }));
    setReplaced(undefined);
    setNews(`Version ${version.number} is live.`);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || event.repeat) return;
    event.preventDefault();
    tryIt();
  }

  const day = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });

  return (
    <Card ref={root} data-slot="prompt-editor" className={cn("@container w-full max-w-5xl gap-0 overflow-clip p-0 text-sm", className)}>
      <header className="flex items-start gap-4 p-4 pb-0 @2xl:p-5 @2xl:pb-0">
        <div className="mr-auto min-w-0">
          <h2 className="text-lg leading-6 font-semibold wrap-anywhere">{name}</h2>
          <p role="status" className="mt-0.5 text-pretty text-muted-foreground">
            {news || (!live ? "Nothing is live yet." : changed ? `Version ${live.number} is live. Your draft is not published yet.` : `Version ${live.number} is live.`)}
          </p>
        </div>
        <PublishButton
          number={(live?.number ?? 0) + 1}
          added={live ? names.filter((one) => !liveNames.includes(one)) : []}
          gone={liveNames.filter((one) => !names.includes(one))}
          disabled={!changed || !draft.trim()}
          onPublish={publish}
        />
      </header>

      {versions.length > 0 && (
        <div className="flex flex-col gap-x-5 px-4 pt-4 @2xl:flex-row @2xl:items-start @2xl:px-5">
          <VersionLine versions={versions} value={source} onValueChange={setSource} changed={changed} />
          {older && (
            <p className="min-w-0 py-1 text-pretty text-muted-foreground @2xl:py-2.5">
              {older.note && <span className="text-foreground">{older.note}. </span>}
              {older.by}, {day.format(new Date(older.date))}
            </p>
          )}
        </div>
      )}

      <div onKeyDown={handleKeyDown} className="mt-3 grid grid-cols-[minmax(0,1fr)] border-t @3xl:grid-cols-[minmax(0,1fr)_23rem]">
        <section aria-label="Prompt" className="flex min-w-0 flex-col p-4 @2xl:p-5">
          <div className="pb-4">
            {older ? (
              <p className="text-base leading-7 wrap-break-word whitespace-pre-wrap @2xl:text-sm">
                <TextChange key={older.number} before={draft} after={older.text} />
              </p>
            ) : showValues ? (
              <FilledText text={draft} fields={fields} active={active} />
            ) : (
              <PromptText
                ref={field}
                aria-label="Prompt"
                placeholder="Write what the AI should do. Type {{name}} where something changes each time."
                boxClassName="min-h-48 *:min-h-full"
                value={draft}
                onValueChange={(next) => {
                  setReplaced(undefined);
                  updateDraft(next);
                }}
                fields={fields}
                active={active}
                onSelect={({ currentTarget }) => setCaret(currentTarget.selectionStart)}
                onBlur={() => setCaret(undefined)}
              />
            )}
          </div>

          {broken && !older && (
            <div role="status" className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-red-soft py-2 pr-2 pl-3 text-red-ink">
              <p className="mr-auto min-w-0 text-pretty wrap-anywhere">
                {broken.fix ? (
                  <>
                    <span className="font-mono text-xs">{broken.text}</span> is not a variable. A name has no spaces and ends with {"}}"}.
                  </>
                ) : (
                  <>This {"{{"} has no name yet.</>
                )}
              </p>
              {broken.fix && (
                <Button size="sm" variant="secondary" className="max-w-full bg-card" onClick={() => replace(broken.at, broken.at + broken.text.length, broken.fix!)}>
                  Make it {broken.fix}
                </Button>
              )}
            </div>
          )}

          <footer className="mt-auto flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
            {older ? (
              shown === draft ? (
                <p className="text-muted-foreground">Your draft is the same.</p>
              ) : (
                <>
                  <Button size="sm" className="pointer-coarse:h-10" onClick={() => bringBack(older)}>
                    Bring back version {older.number}
                  </Button>
                  <p className="text-muted-foreground">
                    <ins className="rounded-[3px] bg-green-soft px-1 text-green-ink no-underline">Green</ins> comes back, <del className="rounded-[3px] bg-red-soft/60 px-1 text-red-ink">red</del> goes.
                  </p>
                </>
              )
            ) : (
              <>
                {!showValues && (
                  <Button size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={addVariable}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Variable
                  </Button>
                )}
                {replaced && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="pointer-coarse:h-10"
                    onClick={() => {
                      flushSync(() => {
                        updateDraft(replaced.draft);
                        setAnswers((all) => ({ ...all, draft: replaced.answer }));
                        setReplaced(undefined);
                        setNews("Your own draft is back.");
                      });
                      goToDraft();
                    }}
                  >
                    Undo, keep my draft
                  </Button>
                )}
                {names.length > 0 && (
                  <label htmlFor={switchId} className="ml-auto flex cursor-pointer items-center gap-2.5 text-muted-foreground">
                    Show values
                    <Switch id={switchId} checked={showValues} onCheckedChange={setShowValues} />
                  </label>
                )}
              </>
            )}
          </footer>
        </section>

        <PromptTry
          text={shown}
          source={source}
          fields={fields}
          onFieldChange={(name, value) => setFields((all) => all.map((one) => (one.name === name ? { ...one, value } : one)))}
          active={active}
          onActive={setActive}
          fresh={live ? names.filter((one) => !liveNames.includes(one)) : []}
          answer={answer}
          isOld={answer !== undefined && answer.prompt !== fillPrompt(shown, values)}
          onRun={tryIt}
          onStop={stop}
        />
      </div>
    </Card>
  );
}

function Loading({ className }: { className?: string }) {
  return (
    <Card className={cn("@container w-full max-w-5xl gap-0 p-0", className)}>
      <p role="status" className="sr-only">
        Loading the prompt
      </p>
      <div aria-hidden="true" className="flex flex-col gap-3 p-4 @2xl:p-5">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-3.5 w-60 max-w-full" />
        <div className="mt-2 flex gap-5">
          {[1, 2, 3].map((one) => (
            <Skeleton key={one} className="size-8 rounded-full" />
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="grid border-t @3xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="flex flex-col gap-4 p-4 @2xl:p-5">
          {[92, 70, 84, 60, 88, 40].map((width) => (
            <Skeleton key={width} className="h-3.5" style={{ width: `${width}%` }} />
          ))}
        </div>
        <div className="m-2 h-72 rounded-lg bg-muted" />
      </div>
    </Card>
  );
}
