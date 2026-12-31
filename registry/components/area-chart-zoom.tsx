"use client";

import { ChartWindow, type View } from "@/components/presets/chart-window";

export type { View };

interface ZoomProps {
  /** One name for each moment. */
  names: string[];
  view: View;
  /** held is true while people drag the window itself, which has to follow the finger. */
  onViewChange: (view: View, held: boolean) => void;
  /** The fewest steps that stay visible. */
  smallest: number;
  /** The lines of the chart over the whole time, as points in a box of 100 by 100. */
  lines: { tone: string; points: string }[];
}

/** The strip below the chart. */
export function AreaChartZoom({ names, view, onViewChange, smallest, lines }: ZoomProps) {
  const last = names.length - 1;

  return (
    <ChartWindow data-slot="area-chart-zoom" max={last} view={view} onViewChange={onViewChange} smallest={smallest} read={(place) => names[place] ?? ""} className="bg-muted">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-1.5 h-[calc(100%-0.75rem)] w-full" fill="none" aria-hidden="true">
        {lines.map(({ tone, points }, index) => (
          <polyline key={index} points={points} strokeWidth="1.5" vectorEffect="non-scaling-stroke" className={tone} />
        ))}
      </svg>
      <span className="absolute inset-y-0 left-0 bg-muted/45" style={{ width: `${(view[0] / last) * 100}%` }} />
      <span className="absolute inset-y-0 right-0 bg-muted/45" style={{ width: `${100 - (view[1] / last) * 100}%` }} />
    </ChartWindow>
  );
}
