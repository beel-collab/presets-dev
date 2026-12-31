"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useState } from "react";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import type { Customer } from "@/components/presets/invoices-sums";
import { Textarea } from "@/components/presets/textarea";

export interface InvoicesCustomerProps {
  customer: Customer;
  /** Everyone who got an invoice before. */
  customers: Customer[];
  problems?: { name?: string; email?: string };
  onChange: (part: Partial<Customer>) => void;
}

/** Who gets the invoice. Choosing someone from before fills in the rest, and a new name is fine too. */
export function InvoicesCustomer({ customer, customers, problems, onChange }: InvoicesCustomerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { contains } = Autocomplete.useFilter();
  // An open list hides the rest of the page from screen readers, so it closes when nothing matches.
  const hasMatch = customers.some(({ name }) => contains(name, customer.name));

  return (
    <div className="flex flex-col gap-4">
      <Field invalid={Boolean(problems?.name)}>
        <FieldLabel>For</FieldLabel>
        <Autocomplete.Root
          items={customers}
          itemToStringValue={(item: Customer) => item.name}
          value={customer.name}
          onValueChange={(name, { reason }) => onChange((reason === "item-press" && customers.find((one) => one.name === name)) || { name })}
          open={isOpen && hasMatch}
          onOpenChange={setIsOpen}
          openOnInputClick
          autoHighlight
        >
          <Autocomplete.Input
            data-customer
            placeholder="Name of the customer"
            className="h-8 pointer-coarse:h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-base outline-ring transition-colors placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:-outline-offset-1 aria-invalid:border-destructive aria-invalid:outline-destructive sm:text-sm"
          />
          <Autocomplete.Portal>
            <Autocomplete.Positioner sideOffset={4} className="z-50 outline-hidden data-empty:hidden">
              <Autocomplete.Popup className="w-(--anchor-width) max-w-(--available-width) rounded-md border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden">
                <Autocomplete.List className="max-h-[min(20rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden">
                  {(item: Customer) => (
                    <Autocomplete.Item
                      key={item.name}
                      value={item}
                      className="cursor-pointer rounded-sm px-2 py-1.5 text-base outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground sm:text-sm"
                    >
                      {item.name}
                      <span className="block truncate text-xs text-muted-foreground">{item.email}</span>
                    </Autocomplete.Item>
                  )}
                </Autocomplete.List>
              </Autocomplete.Popup>
            </Autocomplete.Positioner>
          </Autocomplete.Portal>
        </Autocomplete.Root>
        <FieldError match={Boolean(problems?.name)}>{problems?.name}</FieldError>
      </Field>
      <Field invalid={Boolean(problems?.email)}>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" autoComplete="off" placeholder="name@shop.example" value={customer.email} onValueChange={(email) => onChange({ email })} />
        <FieldError match={Boolean(problems?.email)}>{problems?.email}</FieldError>
      </Field>
      <Field>
        <FieldLabel>Address</FieldLabel>
        <Textarea value={customer.address} onChange={(event) => onChange({ address: event.target.value })} placeholder={"Street\nTown"} className="min-h-16" />
      </Field>
    </div>
  );
}
