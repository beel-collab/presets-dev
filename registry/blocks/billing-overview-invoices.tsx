"use client";

import { useState } from "react";
import { dayWriter } from "@/components/presets/billing-money";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

const tints = { paid: "green", open: "destructive", returned: "secondary" } as const;
const words = { paid: "Paid", open: "Unpaid", returned: "Refunded" };

export interface Invoice {
  number: string;
  /** Year, month and day, such as "2026-12-21". */
  day: string;
  /** With tax, in the smallest unit, such as cents. */
  amount: number;
  status: keyof typeof words;
  /** The address of the PDF. */
  file: string;
}

const short = 5;

/** With little room, the number moves under the date and the status under the amount. */
export function Invoices({ list, money, locale }: { list: Invoice[]; money: (amount: number) => string; locale: string }) {
  const [all, setAll] = useState(false);
  const day = dayWriter(locale, { month: "short", day: "numeric", year: "numeric" });
  const start = "first:pl-4";
  const last = "last:pr-3";

  return (
    <>
      <Table label="Invoices">
        <TableHeader className="@max-lg:sr-only">
          <TableRow>
            <TableHead className={start}>Date</TableHead>
            <TableHead className="@max-lg:hidden">Number</TableHead>
            <TableHead className="@max-lg:hidden">Status</TableHead>
            <TableHead align="end">Amount</TableHead>
            <TableHead className={last}>
              <span className="sr-only">Download</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.slice(0, all ? undefined : short).map(({ number, day: date, amount, status, file }) => {
            const state = (
              <Badge variant={tints[status]}>
                <StatusMark status={status} />
                {words[status]}
              </Badge>
            );
            return (
              <TableRow key={number}>
                <TableCell className={cn(start, "h-10 @max-lg:h-16")}>
                  {day(date)}
                  <span className="block text-xs leading-5 text-muted-foreground @lg:hidden">{number}</span>
                </TableCell>
                <TableCell className="text-muted-foreground @max-lg:hidden">{number}</TableCell>
                <TableCell className="@max-lg:hidden">{state}</TableCell>
                <TableCell align="end">
                  <span className={cn(status === "returned" && "text-muted-foreground line-through")}>{money(amount)}</span>
                  <span className="mt-1 block @lg:hidden">{state}</span>
                </TableCell>
                <TableCell className={cn(last, "w-12 py-0 pl-0")}>
                  <a href={file} download={`Invoice ${number}`} aria-label={`Download invoice ${number}`} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-muted-foreground")}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 4v11m-4.5-4 4.5 4.5 4.5-4.5M5 20h14" />
                    </svg>
                  </a>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {list.length > short && (
        <div className="border-t p-2">
          <Button variant="ghost" size="sm" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? "Show fewer" : `Show all ${list.length}`}
          </Button>
        </div>
      )}
    </>
  );
}

function StatusMark({ status }: { status: Invoice["status"] }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={{ paid: "m5 12.5 4.5 4.5L19 7.5", open: "M12 5v8M12 18h.01", returned: "M9 7 4 12l5 5M4 12h16" }[status]} />
    </svg>
  );
}
