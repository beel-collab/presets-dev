"use client";

import { useId, useState } from "react";
import { Button } from "@/components/presets/button";
import { IconMorph } from "@/components/presets/icon-morph";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const pages = ["Projects", "People", "Billing"];

export default function IconMorphMenu() {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="relative w-full max-w-xs overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="flex items-center justify-between border-b py-1.5 ps-4 pe-1.5">
        <PresetsLogo />
        <Button
          variant="ghost"
          size="icon"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <IconMorph icon="menu" active={open} className="size-5" />
        </Button>
      </div>
      <nav
        id={id}
        aria-label="Main"
        inert={!open}
        className="absolute inset-x-0 top-12.25 bottom-0 bg-card p-2 transition-opacity duration-150 inert:opacity-0 motion-reduce:transition-none"
      >
        {pages.map((page) => (
          <a key={page} href={`#${page.toLowerCase()}`} className="block rounded-md p-2 text-sm outline-ring hover:bg-accent focus-visible:outline-2">
            {page}
          </a>
        ))}
      </nav>
      <div inert={open} className="p-4 pb-10">
        <p className="text-lg font-semibold tracking-tight">Good morning, Paige</p>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">Two projects need your answer today. The rest can wait until tomorrow.</p>
      </div>
    </div>
  );
}
