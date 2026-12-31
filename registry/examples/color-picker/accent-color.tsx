"use client";

import { useState, type CSSProperties } from "react";
import { ColorPanel } from "@/components/presets/color-picker";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const PAGE = "#ffffff";

export default function ColorPickerAccentColor({ start = "#171716" }) {
  const [accent, setAccent] = useState(start);
  const [saved, setSaved] = useState(["#171716", "#2457ff", "#6d28d9", "#08703b", "#f4511e"]);

  return (
    <div className="grid w-full max-w-xl overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) sm:grid-cols-[minmax(0,1fr)_auto]">
      {/* The page people design has its own colors, so it does not change with the theme. */}
      <div className="grid place-items-center border-b px-4 py-6 sm:border-r sm:border-b-0" style={{ background: PAGE }}>
        <div className="w-full max-w-80 sm:max-w-52 text-sm text-neutral-600">
          <div style={{ "--primary": accent, "--primary-foreground": PAGE } as CSSProperties}>
            <PresetsLogo />
          </div>
          <p className="mt-2 text-lg leading-6 font-semibold text-neutral-950">Your first agent is free</p>
          <p className="mt-2 text-balance">It reviews your code and explains every change.</p>
          <p className="mt-5 grid h-9 place-items-center rounded-md font-medium" style={{ background: accent, color: PAGE }}>
            Start now
          </p>
          <p className="mt-4 underline underline-offset-4" style={{ color: accent }}>
            See the prices
          </p>
        </div>
      </div>
      <div className="grid place-items-center p-4">
        <ColorPanel className="w-full max-w-80 sm:w-62" value={accent} onValueChange={setAccent} opacity={false} background={PAGE} swatches={saved} onSwatchesChange={setSaved} />
      </div>
    </div>
  );
}
