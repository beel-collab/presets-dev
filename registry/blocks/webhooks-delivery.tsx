"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { CodeBlock } from "@/components/presets/code-block";
import { cn } from "@/lib/utils";

export interface Answer {
  /** The HTTP status, such as 200. */
  code: number;
  /** How long it took, in milliseconds. */
  time: number;
  body: string;
}

export interface Delivery {
  id: string;
  event: string;
  /** When it was sent, in words, such as "2 minutes ago". */
  sent: string;
  tries: number;
  /** The message, as data. */
  message: unknown;
  /** The last answer. null means that nobody answered in time. */
  answer: Answer | null;
  /** It is on its way right now. */
  sending?: boolean;
  /** Your own server did not take the request to send it again. */
  notSent?: boolean;
}

export interface WebhookAddress {
  id: string;
  url: string;
  events: string[];
  /** The server at the address uses it to check that a message is from you. */
  secret: string;
  paused?: boolean;
  /** The newest first. */
  deliveries: Delivery[];
}

export const arrived = ({ answer }: Delivery) => answer !== null && answer.code >= 200 && answer.code < 300;
export const failed = (delivery: Delivery) => !arrived(delivery) && !delivery.sending;

/** What a wrong answer means, and where to look. */
function explain(answer: Answer | null) {
  if (!answer) return "Nobody answered within 10 seconds. Check that the server runs and can be reached from outside.";
  const { code } = answer;
  if (code >= 500) return "The message arrived, but the program there had an error. Its own logs say more.";
  if (code === 401 || code === 403) return "The server did not trust the message. Check that it uses the right secret.";
  if (code === 404 || code === 405 || code === 410) return "The server works, but nothing listens at this address. Check the end of the address.";
  if (code >= 300 && code < 400) return "The server sent us to another address. Enter that one instead, because we do not follow it.";
  return "The server did not accept the message.";
}

/** One bar for each delivery, the newest at the right. A failed one is short, and grows when it gets through. */
export function DeliveryBars({ deliveries, className }: { deliveries: Delivery[]; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex h-5 items-end gap-[3px]", className)}>
      {deliveries
        .slice(0, 18)
        .reverse()
        .map((delivery) => (
          <span
            key={delivery.id}
            className={cn(
              "h-full w-[3px] origin-bottom rounded-[1px] transition-[scale,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-y-0",
              delivery.sending ? "scale-y-50 animate-pulse bg-info motion-reduce:animate-none" : arrived(delivery) ? "bg-success/65" : "scale-y-[0.3] bg-destructive",
            )}
          />
        ))}
    </span>
  );
}

interface DeliveriesProps {
  deliveries: Delivery[];
  /** The id of the one that is open from the start. */
  defaultDelivery?: string;
  onSendAgain: (ids: string[]) => void;
}

export function Deliveries({ deliveries, defaultDelivery, onSendAgain }: DeliveriesProps) {
  const [count, setCount] = useState(() => Math.max(6, deliveries.findIndex(({ id }) => id === defaultDelivery) + 1));
  const list = useRef<HTMLUListElement>(null);
  const hidden = deliveries.length - count;

  if (deliveries.length === 0) return <p className="rounded-lg bg-muted px-4 py-5 text-center text-sm text-muted-foreground">Nothing was sent yet. Send a test to see if it arrives.</p>;

  return (
    <div className="overflow-hidden rounded-lg bg-muted/60">
      <ul ref={list} className="divide-y">
        {deliveries.slice(0, count).map((delivery) => (
          <li key={delivery.id}>
            <DeliveryRow delivery={delivery} defaultOpen={delivery.id === defaultDelivery} onSendAgain={() => onSendAgain([delivery.id])} />
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => {
            const at = count;
            setCount(at + 20);
            // The button may be gone, so the keyboard goes on at the first new row.
            requestAnimationFrame(() => list.current?.children[at]?.querySelector("button")?.focus({ preventScroll: true }));
          }}
          className="h-9 w-full cursor-pointer border-t text-xs text-muted-foreground tabular-nums -outline-offset-2 outline-ring transition-colors hover:text-foreground focus-visible:outline-2"
        >
          Show {Math.min(hidden, 20)} older
        </button>
      )}
    </div>
  );
}

function DeliveryRow({ delivery, defaultOpen, onSendAgain }: { delivery: Delivery; defaultOpen: boolean; onSendAgain: () => void }) {
  const { event, sent, answer, tries, message, sending, notSent } = delivery;
  const good = arrived(delivery);
  const result = sending ? "Sending" : answer ? `${answer.code} in ${answer.time} ms` : "No answer";

  return (
    <Collapsible.Root defaultOpen={defaultOpen}>
      <Collapsible.Trigger className="group flex min-h-10 pointer-coarse:min-h-11 w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-xs -outline-offset-2 outline-ring transition-colors hover:bg-accent focus-visible:outline-2 @lg:px-4">
        <Mark good={good} sending={sending} />
        {/* On a phone the answer and the time go under the name. */}
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5 text-muted-foreground tabular-nums @lg:flex-nowrap">
          <span className="flex w-full min-w-0 items-center gap-3 @lg:flex-1">
            <span className="min-w-0 flex-1 truncate font-mono text-foreground">{event}</span>
            {tries > 1 && <span className="shrink-0">{tries} tries</span>}
          </span>
          <span className="shrink-0 @lg:w-28">
            <Badge variant={sending ? "blue" : good ? "green" : "destructive"}>{result}</Badge>
          </span>
          <span className="shrink-0 @max-lg:ms-auto @lg:w-24 @lg:text-right">{sent}</span>
        </span>
        <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        <div className="flex flex-col gap-4 px-3 pt-2 pb-4 @lg:px-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p role="status" className="min-w-48 flex-1 text-sm text-pretty">
              {sending ? "Sending it again." : notSent ? "It was not sent again. Try once more." : good ? `It arrived${tries > 1 ? ` at try ${tries}` : ""}.` : explain(answer)}
            </p>
            <Button variant="secondary" size="sm" loading={sending} onClick={onSendAgain}>
              Send again
            </Button>
          </div>
          <div className="grid items-start gap-3 @2xl:grid-cols-2">
            <CodeBlock title="We sent" lang="json" code={JSON.stringify(message, null, 2) ?? "(empty)"} maxLines={14} wrap />
            {answer ? (
              <CodeBlock title={`They answered ${answer.code}`} lang={/^\s*[{[]/.test(answer.body) ? "json" : undefined} code={answer.body || "(empty)"} maxLines={14} wrap />
            ) : (
              <p className="grid h-full min-h-24 place-items-center rounded-lg bg-secondary p-4 text-center text-sm text-muted-foreground">No answer</p>
            )}
          </div>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

function Mark({ good, sending }: { good: boolean; sending?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-5 shrink-0 rounded-full p-1", sending ? "animate-spin text-info motion-reduce:animate-pulse" : good ? "bg-green-soft text-green-ink" : "bg-red-soft text-red-ink")}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={sending ? "Sending" : good ? "Arrived" : "Failed"}
    >
      <path d={sending ? "M21 12a9 9 0 1 1-6.2-8.6" : good ? "M20 6 9 17l-5-5" : "M18 6 6 18M6 6l12 12"} />
    </svg>
  );
}
