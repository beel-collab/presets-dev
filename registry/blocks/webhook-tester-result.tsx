"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { Button } from "@/components/presets/button";
import { CodeBlock } from "@/components/presets/code-block";
import { CopyButton } from "@/components/presets/copy-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";
import { checkCode, curlOf, type WebhookTry } from "@/components/presets/webhook-tester-words";
import { cn } from "@/lib/utils";

/** Exactly what came back, and exactly what went out. */
export function TryDetails({ one, sending, onAgain }: { one: WebhookTry; sending: boolean; onAgain: () => void }) {
  const { answer, sent, stopped, url } = one;
  // Without an answer, people can only look at what they sent.
  const nothingSent = stopped !== undefined && stopped !== "wait";
  return (
    <Tabs key={one.number} defaultValue={answer ? "answer" : "sent"}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <TabsList>
          <TabsTrigger value="answer" disabled={!answer}>
            They answered
          </TabsTrigger>
          <TabsTrigger value="sent">{nothingSent ? "Ready to send" : "We sent"}</TabsTrigger>
        </TabsList>
        <Button data-again variant="secondary" size="sm" aria-disabled={sending || undefined} onClick={onAgain} className="pointer-coarse:h-10">
          Send the same again
        </Button>
      </div>
      {answer && (
        <TabsContent value="answer" className="flex flex-col gap-3">
          <HeaderList headers={answer.headers} />
          {/* An answer can be a whole web page in one line. */}
          <div className="max-h-112 overflow-y-auto rounded-xl [scrollbar-width:thin]">
            <CodeBlock title="Body" lang={/^\s*[{[]/.test(answer.body) ? "json" : undefined} code={answer.body || "(empty)"} maxLines={14} wrap className="border-border shadow-none" />
          </div>
        </TabsContent>
      )}
      <TabsContent value="sent" className="flex flex-col gap-3">
        <HeaderList headers={sent.headers} />
        <CodeBlock
          title={`POST ${URL.canParse(url) ? new URL(url).pathname : url}`}
          lang="json"
          code={sent.body}
          maxLines={16}
          wrap
          actions={
            <CopyButton value={curlOf(one)} size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground">
              Copy as curl
            </CopyButton>
          }
        />
        <Collapsible.Root>
          <Collapsible.Trigger className="group flex min-h-8 pointer-coarse:min-h-9 cursor-pointer items-center gap-1.5 rounded-(--radius-button) text-sm font-medium outline-ring focus-visible:outline-2">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 text-muted-foreground transition-[rotate] duration-200 group-data-panel-open:rotate-90 motion-reduce:transition-none">
              <path d="m9 6 6 6-6 6" />
            </svg>
            How to check the signature
          </Collapsible.Trigger>
          <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
            <p className="pt-1 pb-3 text-pretty text-muted-foreground">It is made from the id, the time and the body, with your secret. One changed letter makes another signature, so check the text before you parse it.</p>
            <CodeBlock title="Node" lang="js" code={checkCode} maxLines={30} />
          </Collapsible.Panel>
        </Collapsible.Root>
      </TabsContent>
    </Tabs>
  );
}

function HeaderList({ headers }: { headers: [string, string][] }) {
  if (headers.length === 0) return null;
  return (
    <dl aria-label="Headers" className="rounded-xl bg-muted px-4 py-2.5 font-mono text-xs/5">
      {headers.map(([name, value], index) => (
        <div key={`${name} ${index}`} className="py-1 @lg:flex @lg:gap-4">
          <dt className="shrink-0 text-muted-foreground @lg:w-40">{name}</dt>
          <dd className={cn("min-w-0 wrap-anywhere", name === "webhook-signature" && "text-purple-ink")}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
