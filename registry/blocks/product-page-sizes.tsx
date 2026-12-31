"use client";

import { useState } from "react";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import type { Measures } from "@/components/presets/product-page-shop";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

const places = [
  { name: "Chest", how: "Around the widest part, under the arms." },
  { name: "Waist", how: "Around the narrowest part, above the hips." },
  { name: "Hips", how: "Around the widest part, with your feet together." },
];

export interface SizeGuideProps {
  sizes: string[];
  measures: Measures;
  /** The chosen size. Its row stands out. */
  size?: string;
  fit?: string;
  locale: string;
}

/** Opens from the side, and from the bottom on a phone. */
export function SizeGuide({ sizes, measures, size, fit, locale }: SizeGuideProps) {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const write = ([from, to]: [number, number]) => [from, to].map((value) => number.format(unit === "cm" ? value : value / 2.54)).join(" to ");

  return (
    <Drawer snapPoints={[0.85, 1]}>
      <DrawerTrigger className="cursor-pointer rounded-sm py-0.5 text-sm underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2">Size guide</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Size guide</DrawerTitle>
          <DrawerDescription>Measure yourself, not your clothes, and hold the tape loosely.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-6 text-sm">
          {fit && (
            <p className="rounded-lg bg-blue-soft p-4 text-pretty text-blue-ink">{fit}</p>
          )}
          <div className="flex flex-col gap-3">
            <SegmentedControl aria-label="Unit" value={unit} onValueChange={setUnit} options={[{ value: "cm", label: "Centimeters" }, { value: "in", label: "Inches" }]} className="w-full" />
            <div className="overflow-hidden rounded-lg border">
              <Table label={`Sizes in ${unit === "cm" ? "centimeters" : "inches"}`}>
                <TableHeader>
                  <TableRow>
                    <TableHead>Size</TableHead>
                    {places.map(({ name }) => (
                      <TableHead key={name} className="px-2 sm:px-3">{name}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sizes.filter((name) => measures[name]).map((name) => (
                    <TableRow key={name} className={cn(name === size && "bg-accent font-medium")}>
                      <TableCell>
                        {name}
                        {name === size && <span className="sr-only">, the one you chose</span>}
                      </TableCell>
                      {measures[name].map((range, index) => (
                        <TableCell key={places[index].name} className="px-2 tabular-nums sm:px-3">
                          {write(range)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          <div className="grid grid-cols-[6rem_1fr] items-center gap-5">
            <Body />
            <ol className="flex flex-col gap-3">
              {places.map(({ name, how }, index) => (
                <li key={name} className="flex gap-3">
                  <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    {index + 1}
                  </span>
                  <p className="text-pretty text-muted-foreground">
                    <span className="font-medium text-foreground">{name}.</span> {how}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

function Body() {
  return (
    <svg viewBox="0 0 96 200" className="w-full" aria-hidden="true">
      <path
        className="fill-secondary"
        d="M48 4c9 0 14 7 14 16 0 8-4 14-8 17v7c4 3 12 4 18 7 8 4 10 12 11 22l5 46c1 7-7 8-9 2l-9-40-1 12c0 12 5 22 6 36l1 67H54l-5-58h-2l-5 58H20l1-67c1-14 6-24 6-36l-1-12-9 40c-2 6-10 5-9-2l5-46c1-10 3-18 11-22 6-3 14-4 18-7v-7c-4-3-8-9-8-17 0-9 5-16 14-16Z"
      />
      {[72, 97, 122].map((y, index) => (
        <g key={y}>
          <path d={`M${[24, 27, 21][index]} ${y}c10 6 ${[38, 32, 44][index]} 6 ${[48, 42, 54][index]} 0`} className="stroke-info" strokeWidth="2.5" strokeDasharray="5 3" strokeLinecap="round" fill="none" />
          <circle cx="48" cy={y + 4} r="7.5" className="fill-primary" />
          <text x="48" y={y + 7.5} textAnchor="middle" className="fill-primary-foreground text-[10px] font-semibold">
            {index + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
