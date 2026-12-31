"use client";

import { CodeDiff } from "@/components/presets/code-diff";
import { TripBar } from "@/components/presets/webhook-tester-trip";
import { resultOf, totalOf, verdictOf, type WebhookTry } from "@/components/presets/webhook-tester-words";
import { Badge } from "@/components/presets/badge";

const toneBadges = { good: "green", warning: "yellow", bad: "destructive" } as const;

/** The result of a try in a small round label. */
export function TryBadge({ one }: { one: WebhookTry }) {
  return <Badge variant={toneBadges[verdictOf(one).tone]}>{resultOf(one)}</Badge>;
}

// These are new with every message, so they are no real difference.
const withoutIds = (body: string) => body.replace(/^( {2}"(?:id|created)": ").*(",?)$/gm, "$1…$2");
const headersOf = ({ url, sent }: WebhookTry) => [`POST ${url}`, ...sent.headers.filter(([name]) => !name.startsWith("webhook-")).map(([name, value]) => `${name}: ${value}`)].join("\n");

/** Two tries next to each other: what you changed, and what changed because of it. */
export function CompareTries({ before, after, locale }: { before: WebhookTry; after: WebhookTry; locale: string }) {
  const longest = Math.max(totalOf(before), totalOf(after), 1);
  const difference = totalOf(after) - totalOf(before);
  const [bodyBefore, bodyAfter] = [withoutIds(before.sent.body), withoutIds(after.sent.body)];
  const [headersBefore, headersAfter] = [headersOf(before), headersOf(after)];
  const changed = [
    bodyBefore !== bodyAfter && "the data",
    before.url !== after.url && "the address",
    headersBefore.split("\n").slice(1).join() !== headersAfter.split("\n").slice(1).join() && "the headers",
    Boolean(before.wrongSignature) !== Boolean(after.wrongSignature) && "the signature",
  ].filter((text) => text !== false);
  const canTime = before.answer && after.answer;

  return (
    <div className="flex flex-col gap-5 text-sm">
      <div>
        <ul className="flex flex-col gap-2.5">
          {[before, after].map((one) => (
            <li key={one.number} className="flex items-center gap-3">
              <span className="w-10 shrink-0 font-medium">Try {one.number}</span>
              <span className="w-20 shrink-0">
                <TryBadge one={one} />
              </span>
              <TripBar one={one} longest={longest} locale={locale} />
            </li>
          ))}
        </ul>
        <p aria-hidden="true" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-chart-6" />
            On the way
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-chart-3" />
            Their program
          </span>
        </p>
      </div>
      <p className="text-pretty">
        {changed.length ? `Between them, ${new Intl.ListFormat(locale).format(changed)} changed.` : "Both times the same message went out."}
        {resultOf(before) !== resultOf(after) ? ` The answer went from ${resultOf(before)} to ${resultOf(after)}.` : " The answer is the same."}
        {canTime && difference !== 0 && ` It was ${new Intl.NumberFormat(locale).format(Math.abs(difference))} ms ${difference < 0 ? "faster" : "slower"}.`}
      </p>
      {headersBefore !== headersAfter && <CodeDiff file="Address and headers" before={headersBefore} after={headersAfter} defaultView="unified" />}
      {bodyBefore !== bodyAfter && <CodeDiff file="We sent" before={bodyBefore} after={bodyAfter} defaultView="unified" />}
      {before.answer?.body !== after.answer?.body && <CodeDiff file="They answered" before={before.answer?.body ?? "No answer"} after={after.answer?.body ?? "No answer"} defaultView="unified" />}
    </div>
  );
}
