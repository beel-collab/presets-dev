"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { Fragment, type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { CopyValue } from "@/components/presets/copy-button";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { type Answer, arrived, Deliveries, type Delivery, DeliveryBars, failed, type WebhookAddress } from "@/components/presets/webhooks-delivery";
import { type AddressDraft, AddressForm } from "@/components/presets/webhooks-form";
import { cn } from "@/lib/utils";

/** Your own server calls. Throw an error when something did not work. */
export interface WebhookServer {
  /** Makes the secret too, and gives it back with the id. */
  add: (draft: AddressDraft) => Promise<{ id: string; secret: string }>;
  change: (id: string, change: Partial<AddressDraft> & { paused?: boolean }) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
  /** Sends one old message again. Returns the new answer, or null when nobody answered. */
  sendAgain: (addressId: string, deliveryId: string) => Promise<Answer | null>;
  /** Sends a message that is marked as a test. */
  test: (addressId: string, event: string) => Promise<Delivery>;
}

const none: WebhookAddress[] = [];

/** The one that needs help is open at first. */
const firstOpen = (all: WebhookAddress[]) => [all.find(({ deliveries }) => deliveries.some(failed)) ?? all[0]].flatMap((one) => one?.id ?? []);

export interface WebhooksProps {
  /** Leave it out while you load. */
  addresses?: WebhookAddress[];
  /** What people can listen to, such as "order.paid". */
  events: string[];
  /** Shows gray shapes, also when addresses is missing. */
  loading?: boolean;
  /** The id of a delivery that is open from the start, for example from a link in an email about a failed one. */
  defaultDelivery?: string;
  calls: WebhookServer;
}

export function Webhooks({ addresses: given, events, loading: isLoading, calls: call, defaultDelivery }: WebhooksProps) {
  const first = given ?? none;
  const loading = isLoading || !given;
  const [loaded, setLoaded] = useState(first);
  const [addresses, setAddresses] = useState(first);
  const [open, setOpen] = useState(() => firstOpen(first));
  // New ones from outside. The same ones in a new list do not undo what people changed since.
  if (loaded !== first) {
    setLoaded(first);
    if (JSON.stringify(loaded) !== JSON.stringify(first)) setAddresses(first);
    if (loaded === none) setOpen(firstOpen(first));
  }
  const [adding, setAdding] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  const change = (id: string, next: (address: WebhookAddress) => WebhookAddress) => setAddresses((all) => all.map((one) => (one.id === id ? next(one) : one)));
  const changeDelivery = (id: string, deliveryId: string, next: Partial<Delivery>) =>
    change(id, (address) => ({ ...address, deliveries: address.deliveries.map((one) => (one.id === deliveryId ? { ...one, ...next } : one)) }));

  /** Resolves when every answer is there. */
  async function sendAgain({ id, deliveries }: WebhookAddress, ids: string[]) {
    await Promise.all(
      deliveries.map(async (delivery) => {
        if (!ids.includes(delivery.id) || delivery.sending) return;
        changeDelivery(id, delivery.id, { sending: true, notSent: false });
        try {
          const answer = await call.sendAgain(id, delivery.id);
          changeDelivery(id, delivery.id, { sending: false, answer, tries: delivery.tries + 1 });
        } catch {
          changeDelivery(id, delivery.id, { sending: false, notSent: true });
        }
      }),
    );
  }

  return (
    <Card ref={card} className="@container w-full max-w-4xl gap-0 overflow-hidden p-0">
      {/* On a phone the sentence gets the full width, below the title and the button. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 p-4 @max-lg:gap-y-2">
        <h2 ref={title} tabIndex={-1} className="leading-6 font-semibold outline-none">
          Webhooks
        </h2>
        <p className="text-sm text-pretty text-muted-foreground @max-lg:col-span-2 @lg:row-start-2">We tell these addresses when something happens.</p>
        {(loading || addresses.length > 0) && (
          <Button data-add="" className="col-start-2 row-start-1 @lg:row-span-2" disabled={loading || adding} focusableWhenDisabled={adding} onClick={() => setAdding(true)}>
            Add address
          </Button>
        )}
      </div>

      <Fold open={adding}>
        <div className="p-4">
          <AddressForm
            choices={events}
            taken={addresses.map(({ url }) => url)}
            onCancel={() => {
              setAdding(false);
              requestAnimationFrame(() => card.current?.querySelector<HTMLElement>("[data-add]")?.focus());
            }}
            onSubmit={async (draft) => {
              const { id, secret } = await call.add(draft);
              // Unless people went on somewhere else in the meantime.
              const isHere = document.activeElement?.closest("form") || document.activeElement === document.body;
              flushSync(() => {
                setAddresses((all) => [{ ...draft, id, secret, deliveries: [] }, ...all.filter((one) => one.id !== id)]);
                setOpen((all) => [id, ...all]);
                setAdding(false);
              });
              if (isHere) card.current?.querySelector<HTMLElement>("[data-address]")?.focus();
            }}
          />
        </div>
      </Fold>

      {loading ? (
        <ul aria-hidden="true" className="divide-y border-t">
          {[52, 60, 40].map((width) => (
            <li key={width} className="flex h-18 items-center gap-6 px-4">
              <div className="flex flex-1 flex-col gap-2.5">
                <Skeleton className="h-3" style={{ width: `${width}%` }} />
                <Skeleton className="h-2.5 w-32" />
              </div>
              <Skeleton className="h-4 w-24" />
            </li>
          ))}
        </ul>
      ) : addresses.length > 0 ? (
        <ul className="divide-y border-t">
          {addresses.map((address) => (
            <li key={address.id}>
              <Address
                address={address}
                choices={events}
                taken={addresses.filter(({ id }) => id !== address.id).map(({ url }) => url)}
                open={open.includes(address.id)}
                onOpenChange={(next) => setOpen((all) => (next ? [...all, address.id] : all.filter((id) => id !== address.id)))}
                defaultDelivery={defaultDelivery}
                onSendAgain={(ids) => sendAgain(address, ids)}
                onTest={async () => {
                  const delivery = await call.test(address.id, address.events[0] ?? events[0]);
                  change(address.id, (one) => ({ ...one, deliveries: [delivery, ...one.deliveries] }));
                  return arrived(delivery);
                }}
                onChange={async (draft) => {
                  await call.change(address.id, draft);
                  change(address.id, (one) => ({ ...one, ...draft }));
                }}
                onRemove={async () => {
                  await call.remove(address.id);
                  // The button goes away with its address, so the keyboard goes on from the title.
                  title.current?.focus({ preventScroll: true });
                  setAddresses((all) => all.filter(({ id }) => id !== address.id));
                }}
              />
            </li>
          ))}
        </ul>
      ) : (
        !adding && (
          <EmptyState
            className="border-t"
            title="No addresses yet"
            description="Add the address of your own program, and it hears at once when something happens."
            action={
              <Button data-add="" onClick={() => setAdding(true)}>
                Add address
              </Button>
            }
          />
        )
      )}
    </Card>
  );
}

interface AddressProps {
  address: WebhookAddress;
  choices: string[];
  taken: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDelivery?: string;
  onSendAgain: (ids: string[]) => Promise<unknown>;
  onTest: () => Promise<boolean>;
  onChange: (change: Partial<AddressDraft> & { paused?: boolean }) => Promise<unknown>;
  onRemove: () => Promise<unknown>;
}

function Address({ address, choices, taken, open, onOpenChange, defaultDelivery, onSendAgain, onTest, onChange, onRemove }: AddressProps) {
  const { url, events, secret, paused, deliveries } = address;
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<"test" | "pause">();
  const [message, setMessage] = useState({ text: "", bad: false });
  /** How many failed ones are being sent again together. */
  const [group, setGroup] = useState(0);
  const editButton = useRef<HTMLButtonElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
  const problems = deliveries.filter(failed);
  const sending = deliveries.some((one) => one.sending);
  const shown = url.replace(/^https:\/\//, "");

  async function run(what: "test" | "pause", task: () => Promise<string>, problem: string) {
    if (busy) return;
    setBusy(what);
    setMessage({ text: "", bad: false });
    try {
      setMessage({ text: await task(), bad: false });
    } catch {
      setMessage({ text: problem, bad: true });
    }
    setBusy(undefined);
  }

  async function sendFailed() {
    setGroup(problems.length);
    await onSendAgain(problems.map(({ id }) => id));
    setGroup(0);
    // When all got through, the button is gone.
    requestAnimationFrame(() => document.activeElement === document.body && listTitle.current?.focus());
  }

  return (
    <Collapsible.Root open={open} onOpenChange={onOpenChange}>
      <Collapsible.Trigger
        data-address=""
        className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2.5 px-4 py-4 text-left text-xs text-muted-foreground -outline-offset-2 outline-ring transition-colors hover:bg-accent/50 focus-visible:outline-2 @2xl:grid-cols-[minmax(0,1fr)_6.5rem_8rem_auto]"
      >
        <span className="min-w-0">
          <span title={url} className={cn("block font-mono text-xs leading-5 @max-2xl:wrap-anywhere @2xl:truncate", !paused && "text-foreground")}>
            {/* It breaks before a slash, not inside a word. */}
            {shown.split("/").map((part, index) => (
              <Fragment key={index}>
                {index > 0 && (
                  <>
                    <wbr />/
                  </>
                )}
                {part}
              </Fragment>
            ))}
          </span>
          <span className="mt-0.5 block leading-5 @2xl:truncate">{events.join(", ")}</span>
        </span>
        <span className="flex items-center gap-3 @max-2xl:col-span-2 @max-2xl:row-start-2 @2xl:contents">
          <DeliveryBars deliveries={deliveries} className={cn("@2xl:justify-end", deliveries.length === 0 && "@max-2xl:hidden", paused && "opacity-40")} />
          <Badge variant={paused || !deliveries.length ? "secondary" : sending ? "blue" : problems.length ? "destructive" : "green"} className="justify-self-start tabular-nums">
            {paused ? "Paused" : sending ? "Sending" : problems.length ? `${problems.length} of ${deliveries.length} failed` : deliveries.length ? "All arrived" : "Nothing sent yet"}
          </Badge>
        </span>
        <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-200 group-data-panel-open:rotate-180 motion-reduce:transition-none @max-2xl:col-start-2 @max-2xl:row-start-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Collapsible.Trigger>
      <Collapsible.Panel className={panel}>
        <div className="flex flex-col gap-5 px-4 pt-1 pb-4">
          {editing ? (
            <AddressForm
              first={address}
              choices={choices}
              taken={taken}
              onCancel={() => {
                setEditing(false);
                requestAnimationFrame(() => editButton.current?.focus());
              }}
              onSubmit={async (draft) => {
                await onChange(draft);
                flushSync(() => {
                  setEditing(false);
                  setMessage({ text: "Saved.", bad: false });
                });
                if (document.activeElement === document.body) editButton.current?.focus();
              }}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-2 @max-lg:gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                aria-label="Send a test"
                loading={busy === "test"}
                onClick={() => run("test", async () => ((await onTest()) ? "The test arrived." : "The test did not arrive. Open it below to see why."), "The test was not sent. Try again.")}
              >
                Test
              </Button>
              <Button ref={editButton} variant="secondary" size="sm" onClick={() => setEditing(true)}>
                Change
              </Button>
              <Button
                variant="secondary"
                size="sm"
                aria-label={paused ? "Start again" : undefined}
                loading={busy === "pause"}
                onClick={() =>
                  run(
                    "pause",
                    async () => {
                      await onChange({ paused: !paused });
                      return paused ? "It gets messages again." : "It gets no more messages until you start it again.";
                    },
                    "That didn’t save. Try again.",
                  )
                }
              >
                {paused ? "Start" : "Pause"}
              </Button>
              <ConfirmButton action="Remove" done="Removed" problem="Not removed" align="start" onConfirm={onRemove} aria-label={`Remove ${shown}`} />
              <span className="flex min-w-0 items-center text-xs text-muted-foreground @max-lg:w-full @2xl:ml-auto">
                Secret
                <CopyValue value={secret} size="sm" aria-label={`Copy the secret ••••${secret.slice(-4)}`}>
                  {`••••${secret.slice(-4)}`}
                </CopyValue>
              </span>
            </div>
          )}
          <p role="status" className={cn("-mt-2 text-sm empty:hidden", message.bad && "text-destructive")}>
            {message.text}
          </p>
          <section aria-label={`Deliveries to ${shown}`}>
            <div className="mb-2.5 flex h-8 items-center justify-between gap-4">
              <h3 ref={listTitle} tabIndex={-1} className="text-sm font-semibold outline-none">
                Recent deliveries
              </h3>
              {(problems.length > 1 || group > 0) && (
                <Button variant="secondary" size="sm" loading={group > 0} onClick={sendFailed}>
                  Send {group || problems.length} failed again
                </Button>
              )}
            </div>
            <Deliveries deliveries={deliveries} defaultDelivery={defaultDelivery} onSendAgain={onSendAgain} />
          </section>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

const panel =
  "h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none";

function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <Collapsible.Root open={open}>
      <Collapsible.Panel className={cn(panel, "border-t bg-muted/25")}>{children}</Collapsible.Panel>
    </Collapsible.Root>
  );
}
