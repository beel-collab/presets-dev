"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { CopyButton } from "@/components/presets/copy-button";
import { type DnsRecord, RecordRow, type RecordResult } from "@/components/presets/domain-setup-records";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Skeleton } from "@/components/presets/skeleton";

export interface Domain {
  /** Without https, such as "presets.example". */
  name: string;
  records: DnsRecord[];
}

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

export interface DomainSetupProps {
  /** null when there is none yet. Leave it out while you load. */
  domain?: Domain | null;
  /** What people see at the domain, such as the name of their site. */
  site?: string;
  /** Shows gray shapes, also when domain is missing. */
  loading?: boolean;
  /** Keeps a new domain and returns the records that people have to add for it. Throw an error when it did not work. */
  onConnect: (name: string) => Promise<DnsRecord[]>;
  /** Looks up the records and returns a result for each record id. Throw an error when it did not work. */
  onCheck: (domain: Domain) => Promise<Record<string, RecordResult>>;
  /** Removes the domain. Throw an error when it did not work. */
  onRemove: (name: string) => Promise<unknown>;
  /** How often it checks by itself while the page is open, in seconds. 0 turns it off. */
  every?: number;
}

export function DomainSetup({ domain: given, site = "Your site", loading, onConnect, onCheck, onRemove, every = 60 }: DomainSetupProps) {
  const first = given ?? null;
  const [loaded, setLoaded] = useState(first);
  const [domain, setDomain] = useState(first);
  /** The records that wait for a result. */
  const [checking, setChecking] = useState<string[]>([]);
  // The same domain in a new object does not undo what a check found.
  if (loaded !== first) {
    setLoaded(first);
    if (JSON.stringify(loaded) !== JSON.stringify(first)) setDomain(first);
    if (loaded?.name !== first?.name) setChecking([]);
  }
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const checkButton = useRef<HTMLButtonElement>(null);
  // Answers for a domain that is no longer here are thrown away.
  const run = useRef(0);

  const found = domain?.records.filter(({ result }) => result.state === "found").length ?? 0;
  const connected = domain !== null && found > 0 && found === domain.records.length;
  const busy = checking.length > 0;

  async function check(now: Domain) {
    const mine = ++run.current;
    setFailed(false);
    setChecking(now.records.map(({ id }) => id));
    try {
      const results = await onCheck(now);
      const onButton = document.activeElement === checkButton.current;
      const pause = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240;
      // One after the other, so people can follow what changed.
      for (const { id } of now.records) {
        if (mine !== run.current) return;
        setDomain((old) => old && { ...old, records: old.records.map((record) => (record.id === id ? { ...record, result: results[id] ?? record.result } : record)) });
        setChecking((all) => all.filter((one) => one !== id));
        await wait(pause);
      }
      if (mine !== run.current) return;
      const count = now.records.filter(({ id }) => results[id]?.state === "found").length;
      // The button to check goes away when all is well, so the title takes over.
      requestAnimationFrame(() => onButton && document.activeElement === document.body && title.current?.focus());
      setMessage(count === now.records.length ? `${now.name} is connected.` : `${count} of ${now.records.length} records found.`);
    } catch {
      if (mine !== run.current) return;
      setChecking([]);
      setFailed(true);
    }
  }

  const checkAgain = useRef(() => {});
  useEffect(() => {
    checkAgain.current = () => {
      if (domain && !connected && !busy && !document.hidden) check(domain);
    };
  });
  useEffect(() => {
    if (!every) return;
    const timer = setInterval(() => checkAgain.current(), every * 1000);
    return () => clearInterval(timer);
  }, [every]);
  useEffect(
    () => () => {
      run.current++;
    },
    [first?.name],
  );

  if (loading || given === undefined) {
    return (
      <Card aria-busy="true" aria-label="Loading your domain" className="w-full max-w-3xl gap-5">
        <Skeleton className="h-5 w-48" />
        {[1, 2, 3].map((line) => (
          <Skeleton key={line} className="h-8" />
        ))}
      </Card>
    );
  }

  if (!domain) {
    return (
      <Card className="@container w-full max-w-3xl p-4 @lg:p-5">
        <ConnectForm
          title={title}
          onSubmit={async (name) => {
            const next = { name, records: await onConnect(name) };
            setDomain(next);
            setMessage(`Add ${next.records.length} records for ${name}.`);
            // The form is gone. The title of the next step takes over.
            requestAnimationFrame(() => document.activeElement === document.body && title.current?.focus());
          }}
        />
        <p role="status" className="sr-only">
          {message}
        </p>
      </Card>
    );
  }

  const isOpen = ({ result }: DnsRecord) => result.state === "new" || result.state === "missing";
  const toAdd = domain.records.filter(isOpen).length;
  const toCorrect = domain.records.length - found - toAdd;
  const recordsOf = (count: number) => (count === 1 ? "1 record" : `${count} records`);
  const nextStep = toCorrect
    ? `Correct ${recordsOf(toCorrect)}${toAdd ? ` and add ${toAdd} more` : ""}`
    : toAdd === domain.records.length
      ? "Add these records"
      : `Add ${toAdd === 1 ? "one more record" : `${toAdd} more records`}`;
  const asText = [`Please add these records for ${domain.name}:`, ...domain.records.map(({ type, name, value }) => `Type: ${type}\nName: ${name}\nValue: ${value}`)].join("\n\n");

  return (
    <Card className="@container w-full max-w-3xl gap-0 overflow-hidden p-0">
      {/* On a phone the buttons go to the end, because people need the records first. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-5 @max-lg:contents @lg:p-5">
        <div className="@max-lg:p-4 @lg:flex-1">
          <h2 ref={title} tabIndex={-1} className="text-lg leading-6 font-semibold wrap-anywhere outline-none">
            {domain.name}
          </h2>
          <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
            {connected ? `Connected. ${site} shows here now.` : `${nextStep} where you bought the domain.`}
          </p>
        </div>
        <div className="flex items-center gap-2 @max-lg:order-last @max-lg:border-t @max-lg:p-4">
          <ConfirmButton
            action="Remove"
            problem="Not removed"
            size="default"
            aria-label={`Remove ${domain.name}`}
            onConfirm={async () => {
              await onRemove(domain.name);
              run.current++;
              setChecking([]);
              setDomain(null);
              setMessage(`${domain.name} is removed.`);
              requestAnimationFrame(() => title.current?.focus());
            }}
          />
          {connected && (
            <a href={`https://${domain.name}`} target="_blank" rel="noreferrer" className={buttonVariants()}>
              Open
            </a>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="hidden h-9 items-center gap-x-3 border-t bg-muted/60 px-5 text-xs font-medium text-muted-foreground @2xl:grid @2xl:grid-cols-[1rem_3.5rem_minmax(0,0.8fr)_minmax(0,1.4fr)_7.5rem]">
        <span />
        <span>Type</span>
        <span>Name</span>
        <span>Value</span>
        <span />
      </div>
      <ul aria-label="Records to add" className="divide-y border-t">
        {domain.records.map((record) => (
          <RecordRow key={record.id} record={record} checking={checking.includes(record.id)} />
        ))}
      </ul>

      {!connected && (
        <div className="flex flex-wrap items-center gap-3 border-t px-4 py-4 @lg:px-5">
          <p role={failed ? "alert" : undefined} className="min-w-48 flex-1 text-sm text-pretty text-muted-foreground">
            {failed ? <span className="text-destructive">We could not look it up. Try again.</span> : every ? "We also check by ourselves while this page is open." : "It can take a while until a new record shows up."}
          </p>
          <CopyButton value={asText}>Copy all</CopyButton>
          <Button ref={checkButton} loading={busy} onClick={() => check(domain)}>
            Check now
          </Button>
        </div>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
    </Card>
  );
}

/** Takes the domain out of whatever people paste, such as https://www.presets.example/shop. */
function readDomain(text: unknown) {
  const host = String(text ?? "")
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/[/?#:].*$/, "")
    .replace(/^www\.|\.$/g, "");
  const isDomain = host.length <= 253 && /^([\p{L}\p{N}]([\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]+$/u.test(host);
  return isDomain ? host : null;
}

function ConnectForm({ title, onSubmit }: { title: RefObject<HTMLHeadingElement | null>; onSubmit: (name: string) => Promise<unknown> }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  return (
    <Form<{ domain: string }>
      className="flex flex-col gap-5"
      onFormSubmit={async ({ domain }) => {
        const name = readDomain(domain);
        if (!name || state === "busy") return;
        setState("busy");
        try {
          await onSubmit(name);
        } catch {
          setState("failed");
        }
      }}
    >
      <h2 ref={title} tabIndex={-1} className="text-lg font-semibold outline-none">
        Connect your domain
      </h2>
      <div className="flex flex-wrap items-start gap-3">
        <Field name="domain" className="min-w-56 flex-1" validate={(value) => (!String(value ?? "").trim() ? "Enter your domain." : readDomain(value) ? null : "Enter a domain, like presets.example.")}>
          <FieldLabel className="sr-only">Domain</FieldLabel>
          <Input inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="presets.example" />
          <FieldError />
          <FieldDescription>One that you own. You need to sign in where you bought it.</FieldDescription>
        </Field>
        <Button type="submit" loading={state === "busy"}>
          Connect
        </Button>
      </div>
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {state === "failed" && "That didn’t work. Try again."}
      </p>
    </Form>
  );
}
