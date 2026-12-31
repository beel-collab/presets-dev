"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ButtonGroup } from "@/components/presets/button-group";

const levels = [50, 75, 100, 150, 200];

export default function ButtonGroupVertical() {
  const [level, setLevel] = useState(2);

  return (
    <div className="relative grid h-64 w-full max-w-sm place-items-center overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <svg
        viewBox="0 0 120 90"
        className="w-40 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        style={{ transform: `scale(${levels[level] / 100})` }}
        fill="none"
        stroke="currentColor"
        role="img"
        aria-label="Floor plan with three rooms"
      >
        <path className="fill-blue-soft" stroke="none" d="M10 10h56v38H10z" />
        <path className="fill-yellow-soft" stroke="none" d="M66 10h44v70H66z" />
        <path className="fill-green-soft" stroke="none" d="M10 48h56v32H10z" />
        <path vectorEffect="non-scaling-stroke" d="M10 10h100v70H70M54 80H10V10M66 10v26M66 50v30M10 48h24M48 48h18" />
      </svg>
      <p role="status" className="absolute bottom-3 left-3 text-xs text-muted-foreground tabular-nums">
        <span className="sr-only">Zoom </span>
        {levels[level]}%
      </p>
      <ButtonGroup orientation="vertical" aria-label="Zoom" className="absolute right-3 bottom-3 rounded-md bg-card">
        <Button variant="secondary" size="icon" aria-label="Zoom in" focusableWhenDisabled disabled={level === levels.length - 1} onClick={() => setLevel(level + 1)}>
          <Icon path="M12 5v14M5 12h14" />
        </Button>
        <Button variant="secondary" size="icon" aria-label="Zoom out" focusableWhenDisabled disabled={level === 0} onClick={() => setLevel(level - 1)}>
          <Icon path="M5 12h14" />
        </Button>
      </ButtonGroup>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
