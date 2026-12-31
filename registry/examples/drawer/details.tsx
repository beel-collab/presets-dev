"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";

// Sample content. Replace it with your invoices.
const invoices = [
  {
    id: "2048",
    customer: "Lumen Labs",
    email: "billing@lumenlabs.example",
    sent: "18 December",
    status: "Open",
    items: [
      { name: "Team plan, seats", count: 14, price: 20 },
      { name: "Build time, hours", count: 36, price: 2 },
      { name: "Extra storage, 100 GB", count: 1, price: 10 },
    ],
    tax: 36.2,
    history: [
      ["Sent by email", "18 December, 16:41"],
      ["Checked by Sam Ortiz", "18 December, 16:40"],
      ["Created", "18 December, 06:00"],
    ],
  },
  {
    id: "2047",
    customer: "Adams Software",
    email: "office@adamssoftware.example",
    sent: "18 December",
    status: "Seen",
    items: [
      { name: "Team plan, seats", count: 6, price: 20 },
      { name: "Build time, hours", count: 9, price: 2 },
    ],
    tax: 13.8,
    history: [
      ["Opened by the customer", "Today, 08:30"],
      ["Sent by email", "18 December, 11:05"],
      ["Created", "18 December, 06:00"],
    ],
  },
  {
    id: "2046",
    customer: "Nordlys Studio",
    email: "hello@nordlys.example",
    sent: "17 December",
    status: "Paid",
    items: [{ name: "Team plan for one year, seats", count: 4, price: 200 }],
    tax: 0,
    history: [
      ["Paid by bank transfer", "Yesterday, 14:20"],
      ["Sent by email", "17 December, 08:30"],
      ["Created", "17 December, 06:00"],
    ],
  },
] as const;
type Invoice = (typeof invoices)[number];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format;
const totalOf = ({ items, tax }: Invoice) => items.reduce((sum, { count, price }) => sum + count * price, tax as number);
const tints = { Open: "yellow", Seen: "blue", Paid: "green" } as const;

export default function DrawerDetails() {
  const [open, setOpen] = useState(false);
  const [invoice, setInvoice] = useState<Invoice>(invoices[0]);

  return (
    <>
      <ul className="w-full max-w-lg divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
        {invoices.map((item) => (
          <li key={item.id} className="first:*:rounded-t-xl last:*:rounded-b-xl">
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2"
              onClick={() => {
                setInvoice(item);
                setOpen(true);
              }}
            >
              <Avatar name={item.customer} size="sm" aria-hidden="true" />
              <span className="text-muted-foreground tabular-nums">{item.id}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{item.customer}</span>
              <Badge variant={tints[item.status]} className="max-sm:hidden">
                {item.status}
              </Badge>
              <span className="w-16 text-right tabular-nums">{money(totalOf(item))}</span>
            </button>
          </li>
        ))}
      </ul>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Invoice {invoice.id}</DrawerTitle>
            <DrawerDescription>
              {invoice.customer}, sent on {invoice.sent}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="space-y-7 text-sm">
            <dl className="grid grid-cols-[7rem_1fr] gap-y-2.5">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <Badge variant={tints[invoice.status]}>{invoice.status}</Badge>
              </dd>
              <dt className="text-muted-foreground">Sent to</dt>
              <dd>{invoice.email}</dd>
              <dt className="text-muted-foreground">Payment</dt>
              <dd>Within 14 days</dd>
            </dl>
            <section>
              <h3 className="font-semibold">Items</h3>
              <ul className="mt-1 divide-y">
                {invoice.items.map(({ name, count, price }) => (
                  <li key={name} className="flex items-baseline justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate">{name}</p>
                      <p className="mt-0.5 text-muted-foreground tabular-nums">
                        {count} × {money(price)}
                      </p>
                    </div>
                    <span className="tabular-nums">{money(count * price)}</span>
                  </li>
                ))}
              </ul>
              <dl className="border-t pt-3 grid grid-cols-2 gap-y-2 tabular-nums *:even:text-right">
                <dt className="text-muted-foreground">Tax</dt>
                <dd>{invoice.tax ? money(invoice.tax) : "None"}</dd>
                <dt className="font-medium">Total</dt>
                <dd className="font-medium">{money(totalOf(invoice))}</dd>
              </dl>
            </section>
            <section>
              <h3 className="font-semibold">History</h3>
              <ol className="mt-3 space-y-2.5">
                {invoice.history.map(([event, time]) => (
                  <li key={event} className="flex justify-between gap-4">
                    <span>{event}</span>
                    <span className="text-muted-foreground tabular-nums">{time}</span>
                  </li>
                ))}
              </ol>
            </section>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="ghost">Download</Button>
            <DrawerClose render={<Button />}>Mark as paid</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
