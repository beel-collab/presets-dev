"use client";

import { type ReactNode, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/presets/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { SearchField } from "@/components/presets/search-field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { toast } from "@/components/presets/toast";

export interface Invoice {
  id: number;
  /** Who sent it. */
  company: string;
  /** The logo of the company. */
  icon?: ReactNode;
  amount: number;
  status: "Paid" | "Open" | "Overdue";
  /** The day it has to be paid, as year-month-day. */
  due: string;
}

export interface DashboardInvoicesProps {
  invoices: Invoice[];
  /** Makes an invoice, and returns it with its number. Throw an error when it did not work. */
  onCreate: (invoice: { company: string; amount: number; due: string }) => Promise<Invoice>;
  /** Saves a new status. Throw an error when it did not work. */
  onStatusChange: (id: number, status: Invoice["status"]) => Promise<unknown>;
  /** Throw an error when it did not work. */
  onDelete: (id: number) => Promise<unknown>;
  /** Brings a deleted invoice back. Without it, the message after deleting has no Undo. */
  onRestore?: (invoice: Invoice) => Promise<unknown>;
}

const badges = { Paid: "green", Open: "secondary", Overdue: "destructive" } as const;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format;
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format;

type Column = "company" | "amount" | "due";
type NewInvoice = { company: string; amount: string; due: string };

function NewInvoiceDialog({ onCreate }: { onCreate: (invoice: NewInvoice) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function create(invoice: NewInvoice) {
    if (isSaving) return;
    setIsSaving(true);
    setFailed(false);
    try {
      await onCreate(invoice);
      setOpen(false);
    } catch {
      setFailed(true);
    }
    setIsSaving(false);
  }

  function change(next: boolean) {
    // Closing it now would hide that it did not work.
    if (isSaving) return;
    setOpen(next);
    setFailed(false);
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger render={<Button />}>Add invoice</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add invoice</DialogTitle>
          <DialogDescription>It starts as open, until you mark it as paid.</DialogDescription>
        </DialogHeader>
        <Form<NewInvoice>
          className="flex flex-col gap-5"
          onFormSubmit={create}
        >
          <Field name="company">
            <FieldLabel>Company</FieldLabel>
            <Input required autoComplete="off" />
            <FieldError match="valueMissing">Enter the name of the company.</FieldError>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="amount">
              <FieldLabel>Amount in dollars</FieldLabel>
              <Input type="number" inputMode="decimal" min="0.01" step="0.01" required />
              <FieldError match="valueMissing">Enter an amount.</FieldError>
              <FieldError match="rangeUnderflow">Enter more than 0.</FieldError>
              <FieldError match="stepMismatch">Use at most two numbers after the point.</FieldError>
            </Field>
            <Field name="due">
              <FieldLabel>Due date</FieldLabel>
              <Input type="date" required />
              <FieldError match="valueMissing">Choose a date.</FieldError>
            </Field>
          </div>
          {failed && (
            <p role="alert" className="text-sm text-destructive">
              The invoice was not added. Try again.
            </p>
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Button type="submit" loading={isSaving}>
              Add invoice
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export function DashboardInvoices({ invoices: given, onCreate, onStatusChange, onDelete, onRestore }: DashboardInvoicesProps) {
  const [invoices, setInvoices] = useState(given);
  // New invoices from your server take the place of the ones here. The same ones in a new list do not.
  const content = JSON.stringify(given, (name, value) => (name === "icon" ? undefined : value));
  const [known, setKnown] = useState(content);
  if (known !== content) {
    setKnown(content);
    setInvoices(given);
  }
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ by: Column; descending: boolean }>({ by: "due", descending: true });
  const title = useRef<HTMLHeadingElement>(null);

  const words = search.trim().toLowerCase();
  const rows = invoices
    .filter(({ id, company, status }) => `${id} ${company} ${status}`.toLowerCase().includes(words))
    .sort((a, b) => {
      const order = sort.by === "amount" ? a.amount - b.amount : a[sort.by].localeCompare(b[sort.by]);
      return sort.descending ? -order : order;
    });

  const waiting = invoices.filter(({ status }) => status !== "Paid");

  const sortBy = (by: Column) => ({
    sort: sort.by !== by ? ("none" as const) : sort.descending ? ("descending" as const) : ("ascending" as const),
    onSort: () => setSort({ by, descending: sort.by === by && !sort.descending }),
  });

  const put = (invoice: Invoice) => setInvoices((all) => (all.some(({ id }) => id === invoice.id) ? all : [...all, invoice]));

  async function create({ company, amount, due }: NewInvoice) {
    const invoice = await onCreate({ company, amount: Number(amount), due });
    put(invoice);
    setSearch("");
    toast(`Invoice ${invoice.id} added`, { type: "success" });
  }

  /** Shows the new status at once, and the old one again when it was not saved. */
  async function setStatus({ id, status: before }: Invoice, status: Invoice["status"]) {
    const show = (next: Invoice["status"]) => setInvoices((all) => all.map((invoice) => (invoice.id === id ? { ...invoice, status: next } : invoice)));
    show(status);
    try {
      await onStatusChange(id, status);
      return true;
    } catch {
      show(before);
      toast(`Invoice ${id} was not changed`, { type: "error", description: "It could not be saved. Try again." });
    }
  }

  async function markAsPaid(invoice: Invoice) {
    if (!(await setStatus(invoice, "Paid"))) return;
    toast(`Invoice ${invoice.id} marked as paid`, { action: { label: "Undo", onClick: () => void setStatus({ ...invoice, status: "Paid" }, invoice.status) } });
  }

  async function remove(invoice: Invoice) {
    setInvoices((all) => all.filter(({ id }) => id !== invoice.id));
    // The row and its button are gone, so the keyboard continues from the title.
    title.current?.focus();
    try {
      await onDelete(invoice.id);
      toast(`Invoice ${invoice.id} deleted`, { action: onRestore && { label: "Undo", onClick: () => void restore(invoice) } });
    } catch {
      put(invoice);
      toast(`Invoice ${invoice.id} was not deleted`, { type: "error", description: "It is back in the table. Try again." });
    }
  }

  async function restore(invoice: Invoice) {
    try {
      await onRestore?.(invoice);
      put(invoice);
    } catch {
      toast(`Invoice ${invoice.id} did not come back`, { type: "error", description: "It is still deleted." });
    }
  }

  return (
    <Card className="@container min-w-0 gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <div className="me-auto">
          <h2 ref={title} tabIndex={-1} className="text-sm leading-snug font-semibold outline-none">
            Invoices
          </h2>
          <p className="text-sm text-muted-foreground">{waiting.length === 0 ? "All invoices are paid" : `${money(waiting.reduce((sum, { amount }) => sum + amount, 0))} to pay`}</p>
        </div>
        <SearchField
          aria-label="Search invoices"
          placeholder="Search"
          value={search}
          onValueChange={setSearch}
          className="@max-lg:order-1 @lg:w-52"
        />
        <NewInvoiceDialog onCreate={create} />
      </div>
      <div className="border-t">
        <Table label="Invoices">
          <TableHeader>
            <TableRow>
              <TableHead {...sortBy("company")}>
                Company
              </TableHead>
              <TableHead className="@max-2xl:hidden">Invoice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead {...sortBy("due")}>Due</TableHead>
              <TableHead align="end" {...sortBy("amount")}>
                Amount
              </TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>
                  <span className="flex items-center gap-3">
                    {invoice.icon ? (
                      <span aria-hidden="true" className="grid size-7 place-items-center rounded-md border bg-card text-foreground @max-md:hidden [&_svg]:size-4">{invoice.icon}</span>
                    ) : (
                      <Avatar name={invoice.company} size="sm" aria-hidden="true" className="rounded-md @max-md:hidden" />
                    )}
                    <span>
                      <span className="block font-medium">{invoice.company}</span>
                      <span className="block text-xs text-muted-foreground @2xl:hidden">INV-{invoice.id}</span>
                    </span>
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground tabular-nums @max-2xl:hidden">INV-{invoice.id}</TableCell>
                <TableCell>
                  <Badge variant={badges[invoice.status]}>{invoice.status}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{day(new Date(invoice.due))}</TableCell>
                <TableCell align="end">{money(invoice.amount)}</TableCell>
                <TableCell align="end">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for invoice ${invoice.id}`} />}
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <circle cx="5" cy="12" r="1.75" />
                        <circle cx="12" cy="12" r="1.75" />
                        <circle cx="19" cy="12" r="1.75" />
                      </svg>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem disabled={invoice.status === "Paid"} onClick={() => markAsPaid(invoice)}>
                        Mark as paid
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => remove(invoice)}>
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p role="status" className="text-center text-sm text-muted-foreground not-empty:p-10">
          {rows.length === 0 && (words ? `No invoices match “${search.trim()}”` : "No invoices yet")}
        </p>
      </div>
    </Card>
  );
}
