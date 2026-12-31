"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface Translation {
  text: string;
  /** The language your server found, when you did not know it. */
  from?: string;
}

export interface TranslateTextProps extends Omit<ComponentProps<"div">, "children" | "translate"> {
  /** What the person wrote. */
  text: string;
  /** The language of the text, such as "pt" or "zh-Hant". */
  from?: string;
  /** The language people read, such as "en". */
  to: string;
  /** Translates the text. Throw an error when it did not work. */
  translate: (request: { text: string; to: string; signal: AbortSignal }) => Promise<string | Translation>;
  /** The translation into `to`, when you have it already. It shows at once. */
  translation?: string;
  /** Other languages people can choose. Without them there is no choice. */
  languages?: string[];
  /** Called when people choose another language, so you can remember it. */
  onLanguageChange?: (language: string) => void;
  /** Draws the text, for example as markdown. */
  renderText?: (text: string) => ReactNode;
  /** For the names of the languages. */
  locale?: string;
}

const rtl = /^(ar|arc|ckb|dv|fa|he|ps|sd|ug|ur|yi)\b/;

/** A text in another language, with its translation in the same place. */
export function TranslateText({ text, from, to: wanted, translate, translation, languages = [], onLanguageChange, renderText = (words) => words, locale = "en-US", className, ...props }: TranslateTextProps) {
  // The language of the translation that shows, or shows next.
  const [to, setTo] = useState(wanted);
  const [shown, setShown] = useState<"original" | "translation">(translation === undefined ? "original" : "translation");
  const [state, setState] = useState<{ is: "idle" | "working" | "failed"; into?: string }>({ is: "idle" });
  const [done, setDone] = useState<{ of: string; texts: Record<string, string>; from?: string }>({ of: text, texts: {} });
  const [height, setHeight] = useState<number>();
  const running = useRef<AbortController>(undefined);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => () => running.current?.abort(), []);

  // The button people pressed goes away, so the focus goes to the one that takes its place.
  const pressed = useRef(false);
  useEffect(() => {
    const button = root.current?.querySelector<HTMLElement>("button");
    if (!pressed.current || !button) return;
    pressed.current = false;
    if (document.activeElement === document.body) button.focus();
  }, [state, shown]);

  // Another text has other translations.
  if (done.of !== text) {
    setDone({ of: text, texts: {} });
    setState({ is: "idle" });
    if (translation === undefined) setShown("original");
  }
  const texts = done.of === text ? done.texts : {};
  const ready = texts[to] ?? (to === wanted ? translation : undefined);
  const source = from ?? done.from;
  const isTranslated = shown === "translation" && ready !== undefined;

  const names = new Intl.DisplayNames(locale, { type: "language" });
  function nameOf(language: string) {
    try {
      return names.of(language) ?? language;
    } catch {
      return language;
    }
  }

  async function show(language: string) {
    running.current?.abort();
    pressed.current = true;
    if (texts[language] !== undefined || (language === wanted && translation !== undefined)) {
      setState({ is: "idle" });
      setTo(language);
      setShown("translation");
      return;
    }
    const stopper = new AbortController();
    running.current = stopper;
    setState({ is: "working", into: language });
    try {
      const answer = await translate({ text, to: language, signal: stopper.signal });
      if (stopper.signal.aborted) return;
      const found = typeof answer === "string" ? { text: answer } : answer;
      setDone((old) => (old.of === text ? { of: text, texts: { ...old.texts, [language]: found.text }, from: found.from ?? old.from } : old));
      setTo(language);
      setShown("translation");
      setState({ is: "idle" });
    } catch {
      // What people could read before stays.
      if (!stopper.signal.aborted) setState({ is: "failed", into: language });
    }
  }

  function watchHeight(element: HTMLDivElement | null) {
    if (!element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }

  const language = isTranslated ? to : source;
  const choices = [...new Set([wanted, ...languages])].filter((code) => code !== source);
  return (
    <div ref={root} data-slot="translate-text" data-shown={isTranslated ? "translation" : "original"} className={cn("@container w-full min-w-0 text-sm leading-relaxed", className)} {...props}>
      <div style={{ height }} className="overflow-hidden transition-[height] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none">
        <div ref={watchHeight}>
          <div
            key={isTranslated ? to : "original"}
            lang={language}
            dir={language ? (rtl.test(language) ? "rtl" : "ltr") : "auto"}
            translate="no"
            aria-busy={state.is === "working" || undefined}
            className={cn("whitespace-pre-wrap transition-opacity duration-200 wrap-anywhere motion-safe:starting:opacity-0", state.is === "working" && "opacity-60")}
          >
            {renderText(isTranslated ? ready : text)}
          </div>
        </div>
      </div>
      {state.is === "failed" && (
        <p className="mt-1.5 flex min-h-7 flex-wrap items-center gap-x-1.5 text-xs">
          <span className="text-destructive">Not translated into {nameOf(state.into!)}.</span>
          <TextButton onClick={() => show(state.into!)}>Try again</TextButton>
        </p>
      )}
      <div className={cn("flex min-h-7 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground", state.is === "failed" ? !isTranslated && ready === undefined && "hidden" : "mt-1.5")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 shrink-0">
          <path d="M3 5h11M8.5 3v2M12 5c-1 4-4 7-8 9m2-6c1.5 3 3.5 4.5 6 6m1 7 4.5-10L22 21m-1.7-3.5h-5.6" />
        </svg>
        {state.is === "working" ? (
          <TextShimmer>{`Translating into ${nameOf(state.into!)}`}</TextShimmer>
        ) : isTranslated ? (
          <>
            <span className={cn(source && "@max-xs:hidden")}>{[source ? `Translated from ${nameOf(source)}` : "Translated", choices.length > 1 && "into"].filter(Boolean).join(" ")}</span>
            {/* Shorter, so the choice of the language stays beside it. */}
            {source && <span className="@xs:hidden">{[`From ${nameOf(source)}`, choices.length > 1 && "into"].filter(Boolean).join(" ")}</span>}
            {choices.length > 1 && (
              <Select
                items={choices.map((value) => ({ value, label: nameOf(value) }))}
                value={to}
                onValueChange={(value) => {
                  if (!value) return;
                  onLanguageChange?.(value);
                  show(value);
                }}
              >
                <SelectTrigger
                  aria-label="Language"
                  className="-ms-1 h-7 w-auto gap-0.5 rounded-sm border-0 bg-transparent px-1 text-xs font-medium text-foreground hover:bg-accent sm:text-xs [&_svg]:size-3.5"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {choices.map((value) => (
                    <SelectItem key={value} value={value}>
                      {nameOf(value)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <TextButton
              onClick={() => {
                pressed.current = true;
                setShown("original");
              }}
            >
              Show original
            </TextButton>
          </>
        ) : (
          <>
            {source && <span className="me-1.5">{ready === undefined ? nameOf(source) : `Original in ${nameOf(source)}`}</span>}
            <TextButton onClick={() => show(to)}>{ready === undefined ? `Translate into ${nameOf(to)}` : "Show translation"}</TextButton>
          </>
        )}
      </div>
      <p role="status" className="sr-only">
        {state.is === "working"
          ? `Translating into ${nameOf(state.into!)}`
          : state.is === "failed"
            ? `Not translated into ${nameOf(state.into!)}`
            : done.texts[to] !== undefined && isTranslated
              ? `Translated into ${nameOf(to)}: ${ready}`
              : ""}
      </p>
    </div>
  );
}

function TextButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button variant="link" className="h-7 rounded-sm px-0.5 text-xs text-foreground" onClick={onClick}>
      {children}
    </Button>
  );
}
