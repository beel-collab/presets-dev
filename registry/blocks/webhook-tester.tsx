"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { CompareTries, TryBadge } from "@/components/presets/webhook-tester-compare";
import { type TestDraft, TestForm, writeData } from "@/components/presets/webhook-tester-form";
import { TryDetails } from "@/components/presets/webhook-tester-result";
import { Trip } from "@/components/presets/webhook-tester-trip";
import { addressProblem, jsonProblem, resultOf, verdictOf, type WebhookEvent, type WebhookRequest, type WebhookTry } from "@/components/presets/webhook-tester-words";
import { cn } from "@/lib/utils";

export interface WebhookTesterProps {
  /** The address the page starts with. */
  url?: string;
  /** The events people can send, with an example of their data. */
  events: WebhookEvent[];
  /** Tries from before, the oldest first. They are read once, so load them before you show the page. */
  tries?: WebhookTry[];
  /**
   * Sends the message from your server and returns what happened, also when the other server did not answer.
   * Throw an error only when your own server failed.
   */
  onSend: (request: WebhookRequest) => Promise<Omit<WebhookTry, "number">>;
  locale?: string;
  className?: string;
}

/** How many tries stay on the page. */
const most = 20;

/** Sends a test event, and shows its way to the server and back. */
export function WebhookTester({ url = "", events, tries: before = [], onSend, locale = "en-US", className }: WebhookTesterProps) {
  const [draft, setDraft] = useState<TestDraft>({ url, event: (events.find(({ name }) => name === before.at(-1)?.event) ?? events[0])?.name ?? "", data: {}, headers: [], wrongSignature: false });
  const [tries, setTries] = useState(before);
  const [shown, setShown] = useState(before.at(-1)?.number);
  const [other, setOther] = useState<number>();
  const [sending, setSending] = useState<string>();
  const [fresh, setFresh] = useState(false);
  const [failed, setFailed] = useState(false);
  const [checked, setChecked] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLElement>(null);

  const text = draft.data[draft.event] ?? writeData(events.find(({ name }) => name === draft.event)?.data ?? {});
  // Problems show after the first press on send, and go away while people fix them.
  const problems = checked ? { url: addressProblem(draft.url.trim()), data: jsonProblem(text) } : {};
  const one = tries.find(({ number }) => number === shown);
  const compared = tries.find(({ number }) => number === other && number !== shown);
  const verdict = one && verdictOf(one);

  async function send(again?: WebhookTry) {
    if (sending) return;
    const url = again?.url ?? draft.url.trim();
    if (!again && (addressProblem(url) || jsonProblem(text))) {
      flushSync(() => setChecked(true));
      return form.current?.querySelector<HTMLElement>(addressProblem(url) ? "[name=url]" : "[name=data]")?.focus();
    }
    setChecked(false);
    setFailed(false);
    setOther(undefined);
    setSending(url);
    // On a phone the result is far below the button.
    requestAnimationFrame(() => {
      const box = result.current?.getBoundingClientRect();
      if (box && (box.top > innerHeight * 0.6 || box.top < 0)) result.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
    try {
      const headers = draft.headers.filter(({ name }) => name).map(({ name, value }): [string, string] => [name.toLowerCase(), value]);
      const answer = await onSend(again ? { url, event: again.event, data: "", headers: [], wrongSignature: Boolean(again.wrongSignature), again } : { url, event: draft.event, data: text, headers, wrongSignature: draft.wrongSignature });
      const number = (tries.at(-1)?.number ?? 0) + 1;
      flushSync(() => {
        setTries([...tries, { ...answer, number }].slice(-most));
        setShown(number);
        setFresh(true);
        setSending(undefined);
      });
      // The details are new ones, so the button that was pressed is gone.
      if (again && document.activeElement === document.body) result.current?.querySelector<HTMLElement>("[data-again]")?.focus({ preventScroll: true });
    } catch {
      setFailed(true);
      setSending(undefined);
    }
  }

  return (
    <Card data-slot="webhook-tester" className={cn("@container w-full max-w-5xl gap-0 overflow-hidden p-0", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] @4xl:grid-cols-[23rem_minmax(0,1fr)]">
        <div className="min-w-0 @4xl:border-e">
          <h2 className="px-4 pt-4 text-lg/6 font-semibold @4xl:px-5 @4xl:pt-5">Test a webhook</h2>
          <TestForm form={form} draft={draft} events={events} problems={problems} sending={sending !== undefined} onChange={(change) => setDraft((draft) => ({ ...draft, ...change }))} onSend={() => send()} />
        </div>

        <section ref={result} aria-label="Result" aria-busy={sending !== undefined} className="@container flex min-w-0 scroll-mt-4 flex-col border-t p-4 @4xl:border-t-0 @4xl:p-5">
          {tries.length > 1 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              <div role="group" aria-label="Tries" className="-m-1 flex min-w-0 flex-1 gap-1 overflow-x-auto p-1 [scrollbar-width:none]">
                {tries
                  .slice(-most)
                  .reverse()
                  .map((one) => (
                    <button
                      key={one.number}
                      type="button"
                      aria-pressed={one.number === shown}
                      onClick={() => {
                        setShown(one.number);
                        setFresh(false);
                      }}
                      className="flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-(--radius-button) ps-3 pe-2 text-sm font-medium text-muted-foreground outline-ring transition-[background-color,opacity,scale] duration-200 hover:bg-accent focus-visible:outline-2 aria-pressed:bg-secondary aria-pressed:text-foreground motion-reduce:transition-none starting:scale-90 starting:opacity-0 pointer-coarse:h-10"
                    >
                      Try {one.number}
                      <TryBadge one={one} />
                    </button>
                  ))}
              </div>
              <Select value={compared?.number ?? null} onValueChange={(value) => setOther(value ?? undefined)}>
                <SelectTrigger aria-label="Compare with" className="h-8 w-auto border-transparent bg-secondary text-sm font-medium pointer-coarse:h-10">
                  <SelectValue placeholder="Compare">{(value: number | null) => (value ? `With try ${value}` : "Compare")}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {compared && <SelectItem value={null}>Do not compare</SelectItem>}
                  {tries
                    .filter(({ number }) => number !== shown)
                    .reverse()
                    .map((one) => (
                      <SelectItem key={one.number} value={one.number}>
                        Try {one.number}: {resultOf(one)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {failed && (
            <p role="alert" className="mb-5 rounded-lg bg-red-soft px-4 py-3 text-sm text-red-ink">
              We could not send it. This is our fault, not yours. Try again in a moment.
            </p>
          )}

          {one && compared && !sending ? (
            <CompareTries before={compared.number < one.number ? compared : one} after={compared.number < one.number ? one : compared} locale={locale} />
          ) : one || sending ? (
            <>
              <Trip key={sending ? "sending" : one?.number} one={sending ? undefined : one} url={sending ?? one!.url} fresh={fresh} tone={verdict?.tone ?? "good"} locale={locale} />
              <div role="status" className="mt-6 min-h-12 text-center">
                {sending ? (
                  <p className="text-lg/6 font-semibold text-muted-foreground">On its way</p>
                ) : (
                  verdict && (
                    <>
                      <p className="text-lg/6 font-semibold text-balance wrap-anywhere">{verdict.title}</p>
                      {verdict.help && <p className="mx-auto mt-1 max-w-md text-sm text-pretty text-muted-foreground">{verdict.help}</p>}
                    </>
                  )
                )}
              </div>
              {one && (
                <div className={cn("mt-6 transition-opacity duration-200 motion-reduce:transition-none", sending && "opacity-40")}>
                  <TryDetails one={one} sending={sending !== undefined} onAgain={() => send(one)} />
                </div>
              )}
            </>
          ) : (
            <EmptyState className="my-auto" title="Nothing was sent yet" description="Send a test event to see its way to your server and back." />
          )}
        </section>
      </div>
    </Card>
  );
}
