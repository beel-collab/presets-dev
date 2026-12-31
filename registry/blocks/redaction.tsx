"use client";

import { type ComponentProps, type FormEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { type PrivatePart, type PrivateValue, placesOf, type SafeText, safeText, tidy, valueAt, valuesOf } from "@/components/presets/redaction-text";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export interface RedactionProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the person wrote. Give the block a new key when it changes. */
  text: string;
  /** The private parts your app found. */
  defaultParts: PrivatePart[];
  /** Gets the text without the hidden words. Throw an error when it was not sent. */
  onSend: (safe: SafeText) => void | Promise<unknown>;
  /** Goes back to writing. Without it there is no button. */
  onBack?: () => void;
  /** Who gets the text. */
  to?: string;
  /** The kind of words people hide on their own. */
  ownKind?: string;
}

const colors = ["bg-blue-soft text-blue-ink", "bg-purple-soft text-purple-ink", "bg-teal-soft text-teal-ink", "bg-orange-soft text-orange-ink", "bg-pink-soft text-pink-ink", "bg-green-soft text-green-ink"];

/** Shows which words are hidden before a text goes to an AI, and lets people change it. */
export function Redaction({ text, defaultParts, onSend, onBack, to = "the AI", ownKind = "Private", className, ...props }: RedactionProps) {
  const [parts, setParts] = useState(() => tidy(defaultParts));
  const [view, setView] = useState<"safe" | "own">("safe");
  const [over, setOver] = useState<string>();
  const [state, setState] = useState<"ready" | "sending" | "sent" | "failed">("ready");
  const [said, setSaid] = useState("");
  const [picked, setPicked] = useState<{ from: number; to: number; x: number; y: number }>();
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const values = valuesOf(text, parts);
  const list = [...values.values()];
  // In the order of the app, so no color changes when words are added.
  const kinds = [...new Set([...defaultParts.map(({ kind }) => kind), ownKind])];
  const colorOf = (kind: string) => colors[kinds.indexOf(kind) % colors.length];
  const hidden = list.filter((value) => value.hidden).length;
  const sending = state === "sending";

  useEffect(() => {
    const look = () => setPicked(pickedIn(box.current, text));
    document.addEventListener("selectionchange", look);
    return () => document.removeEventListener("selectionchange", look);
  }, [text]);

  function change(next: PrivatePart[], words: string) {
    if (sending) return;
    setParts(tidy(next));
    setState("ready");
    setSaid(words);
  }

  function setHidden(value: PrivateValue, on: boolean) {
    if (value.always) return;
    change(
      parts.map((part) => (valueAt(values, text, part) === value ? { ...part, hidden: on } : part)),
      on ? `${value.words} is hidden.` : `${value.words} is sent as it is.`,
    );
  }

  function hide(places: { from: number; to: number }[]) {
    change([...parts, ...places.map((place) => ({ ...place, kind: ownKind }))], `${text.slice(places[0].from, places[0].to)} is hidden${places.length > 1 ? ` in ${places.length} places` : ""}.`);
  }

  function hidePicked() {
    if (!picked) return;
    hide([picked, ...placesOf(text, text.slice(picked.from, picked.to)).filter(({ from, to }) => to <= picked.from || from >= picked.to)]);
    getSelection()?.removeAllRanges();
  }

  async function send() {
    if (sending || state === "sent") return;
    setState("sending");
    try {
      await onSend(safeText(text, parts));
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  const pieces: { from: number; to: number; part?: PrivatePart }[] = [];
  let at = 0;
  for (const part of parts) {
    if (part.from > at) pieces.push({ from: at, to: part.from });
    pieces.push({ from: part.from, to: part.to, part });
    at = part.to;
  }
  if (at < text.length) pieces.push({ from: at, to: text.length });

  return (
    <div
      role="group"
      data-slot="redaction"
      aria-labelledby={titleId}
      aria-busy={sending || undefined}
      className={cn("@container w-full overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box) text-card-foreground", className)}
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] @3xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="p-4 @xl:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id={titleId} className="font-semibold">
              Before you send this
            </h3>
            <SegmentedControl
              aria-label="Show"
              options={[
                { value: "safe", label: "What is sent" },
                { value: "own", label: "Your text" },
              ]}
              value={view}
              onValueChange={setView}
            />
          </div>
          <div ref={box} className="relative mt-4">
            <p key={view} className="text-sm leading-8 whitespace-pre-wrap wrap-anywhere transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
              {pieces.map(({ from, to: end, part }) => {
                const words = text.slice(from, end);
                if (!part) {
                  return (
                    <span key={from} data-from={from} data-to={end}>
                      {words}
                    </span>
                  );
                }
                const value = valueAt(values, text, part);
                return (
                  <button
                    key={from}
                    type="button"
                    data-from={from}
                    data-to={end}
                    data-part=""
                    aria-label={`${value.hidden && view === "safe" ? value.label : words}, ${value.hidden ? "hidden" : "sent as it is"}`}
                    aria-disabled={value.always || undefined}
                    title={value.always ? "Always hidden" : value.hidden ? `Hidden. Press to send “${value.words}” as it is.` : "Sent as it is. Press to hide it."}
                    onClick={() => getSelection()?.isCollapsed !== false && setHidden(value, !value.hidden)}
                    onPointerEnter={() => setOver(value.label)}
                    onPointerLeave={() => setOver(undefined)}
                    className={cn(
                      "inline min-h-6 max-w-full rounded-md px-1.5 text-start leading-6 wrap-anywhere whitespace-normal outline-ring transition-[background-color,box-shadow] duration-150 select-text focus-visible:outline-2 motion-reduce:transition-none",
                      value.hidden ? cn("font-medium", colorOf(value.kind)) : "-mx-1 px-1 underline decoration-muted-foreground decoration-dashed underline-offset-4 hover:bg-muted",
                      !value.always && "cursor-pointer",
                      over === value.label && "ring-2 ring-current",
                    )}
                  >
                    {value.hidden && view === "safe" ? value.label : words}
                  </button>
                );
              })}
            </p>
            {picked && !sending && (
              // Below the words, because phones show their own menu above them.
              <Button size="sm" className="absolute z-10 max-w-56 -translate-x-1/2 shadow-md" style={{ left: picked.x, top: picked.y }} onPointerDown={(event) => event.preventDefault()} onClick={hidePicked}>
                Hide these words
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col border-t p-4 @3xl:border-s @3xl:border-t-0 @xl:p-5">
          <div className="flex min-h-9 items-center justify-between gap-3">
            <h4 className="text-sm font-medium">{list.length ? "Private words" : "No private words found"}</h4>
            {hidden < list.length && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  change(
                    parts.map((part) => ({ ...part, hidden: true })),
                    "All private words are hidden.",
                  )
                }
              >
                Hide all
              </Button>
            )}
          </div>
          {list.length > 0 && (
            <ul className="-mx-2 mt-1 max-h-104 overflow-y-auto px-2">
              {list.map((value) => (
                <li key={value.label} onPointerEnter={() => setOver(value.label)} onPointerLeave={() => setOver(undefined)}>
                  <label className={cn("flex min-h-12 items-center gap-3 py-1.5 has-data-disabled:cursor-default", !value.always && "cursor-pointer")}>
                    <span className="grid min-w-0 flex-1 text-sm">
                      <span className="truncate">{value.words}</span>
                      <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                        <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", value.hidden ? cn(colorOf(value.kind), "bg-[oklch(from_currentColor_max(l,0.65)_max(c,0.14)_h)]") : "border border-current")} />
                        <span className="truncate">
                          {value.always ? `${value.label}, always hidden` : value.hidden ? value.label : "Sent as it is"}
                          {value.places > 1 && `, ${value.places} places`}
                        </span>
                      </span>
                    </span>
                    {value.always ? (
                      <span className="grid w-9 shrink-0 place-items-center text-muted-foreground">
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1ZM8 11V8a4 4 0 0 1 8 0v3" />
                        </svg>
                      </span>
                    ) : (
                      <Switch aria-label={`Hide ${value.words}`} checked={value.hidden} disabled={sending} onCheckedChange={(on) => setHidden(value, on)} />
                    )}
                  </label>
                </li>
              ))}
            </ul>
          )}
          <HideMore text={text} disabled={sending} onHide={hide} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t p-4 @xl:px-5">
        <p role={state === "failed" ? "alert" : undefined} className="me-auto min-w-0 text-sm text-pretty">
          {state === "failed"
            ? "It was not sent. Your choices are still here."
            : state === "sent"
              ? `Sent, with ${hidden} hidden.`
              : hidden === 0
                ? "Nothing is hidden."
                : `${hidden} hidden${hidden < list.length ? `, ${list.length - hidden} sent as ${list.length - hidden === 1 ? "it is" : "they are"}` : ""}.`}
        </p>
        {onBack && (
          <Button variant="ghost" disabled={sending} onClick={onBack}>
            Change the text
          </Button>
        )}
        <Button loading={sending} disabled={state === "sent"} focusableWhenDisabled onClick={send}>
          {state === "failed" ? "Send again" : `Send to ${to}`}
        </Button>
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  );
}

/** For everyone who cannot select words, and for words that are in many places. */
function HideMore({ text, disabled, onHide }: { text: string; disabled: boolean; onHide: (places: { from: number; to: number }[]) => void }) {
  const [words, setWords] = useState("");
  const [missing, setMissing] = useState("");
  const id = useId();
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!words.trim() || disabled) return;
    const places = placesOf(text, words);
    setMissing(places.length ? "" : words.trim());
    if (!places.length) return;
    onHide(places);
    setWords("");
  }
  return (
    <form onSubmit={submit} className="mt-3">
      <div className="flex gap-2">
        <Input
          aria-label="Hide more words"
          aria-describedby={id}
          aria-invalid={missing ? true : undefined}
          placeholder="Hide more words"
          enterKeyHint="done"
          autoComplete="off"
          value={words}
          onChange={(event) => (setWords(event.target.value), setMissing(""))}
        />
        <Button type="submit" variant="secondary">
          Hide
        </Button>
      </div>
      <p id={id} role="status" className="mt-2 text-xs text-pretty wrap-anywhere text-muted-foreground">
        {missing ? `“${missing}” is not in your text.` : "Or select them in the text."}
      </p>
    </form>
  );
}

/** The words that are selected, as places in the text. */
function pickedIn(box: HTMLElement | null, text: string) {
  const selection = getSelection();
  if (!box || !selection?.rangeCount || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  if (!box.contains(range.commonAncestorContainer)) return;
  let from = Infinity;
  let to = -1;
  for (const piece of box.querySelectorAll<HTMLElement>("[data-from]")) {
    if (!range.intersectsNode(piece)) continue;
    const start = Number(piece.dataset.from);
    const words = piece.firstChild;
    const isText = piece.dataset.part === undefined;
    const first = isText && range.startContainer === words ? start + range.startOffset : start;
    const last = isText && range.endContainer === words ? start + range.endOffset : Number(piece.dataset.to);
    // A selection can touch the edge of a piece without taking anything from it.
    if (last <= first || (range.endContainer === words && range.endOffset === 0)) continue;
    from = Math.min(from, first);
    to = Math.max(to, last);
  }
  while (from < to && /\s/.test(text[from])) from++;
  while (to > from && /\s/.test(text[to - 1])) to--;
  if (from >= to) return;
  const area = box.getBoundingClientRect();
  const rect = [...range.getClientRects()].at(-1) ?? range.getBoundingClientRect();
  return { from, to, x: Math.min(Math.max(rect.left + rect.width / 2 - area.left, 76), Math.max(area.width - 76, 76)), y: rect.bottom - area.top + 6 };
}
