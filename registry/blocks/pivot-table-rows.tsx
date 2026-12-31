"use client";

import { type RefObject, useState } from "react";
import { Button } from "@/components/presets/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import type { PivotField, PivotRow } from "@/components/presets/pivot-table-math";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";

const step = 50;

export interface PivotCell {
  /** Where the number is, such as "Island line, Adult, Summer". */
  title: string;
  /** The number, with its name. */
  number: string;
  rows: PivotRow[];
}

interface PivotRowsProps {
  cell?: PivotCell;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fields: PivotField[];
  /** The button that opened it. The keyboard goes back there. */
  from: RefObject<HTMLElement | null>;
  locale: string;
}

/** The rows behind one number, so people can check it. */
export function PivotRows({ cell, open, onOpenChange, fields, from, locale }: PivotRowsProps) {
  const [shown, setShown] = useState({ cell, count: step });
  if (shown.cell !== cell) setShown({ cell, count: step });
  const rows = cell?.rows ?? [];
  const count = new Intl.NumberFormat(locale).format;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent finalFocus={from} className="sm:w-[36rem]">
        <DrawerHeader>
          <DrawerTitle>{cell?.title}</DrawerTitle>
          <DrawerDescription>
            {cell?.number}, from {count(rows.length)} {rows.length === 1 ? "row" : "rows"}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="px-0 pb-0">
          <Table label="Rows behind this number">
            <TableHeader>
              <TableRow>
                {fields.map(({ name, number }) => (
                  <TableHead key={name} align={number ? "end" : "start"} className="first:pl-4 last:pr-4">
                    {name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, shown.count).map((row, index) => (
                <TableRow key={index}>
                  {fields.map(({ name, number }) => (
                    <TableCell key={name} align={number ? "end" : "start"} className="h-10 first:pl-4 last:pr-4">
                      {number ? new Intl.NumberFormat(locale, number).format(Number(row[name])) : row[name]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {rows.length > shown.count && (
            <Button variant="ghost" className="m-2" onClick={() => setShown({ cell, count: shown.count + step })}>
              Show {count(Math.min(step, rows.length - shown.count))} more
            </Button>
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
