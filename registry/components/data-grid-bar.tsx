import type { ReactNode } from "react";
import { Button } from "@/components/presets/button";

export interface DataGridBarProps {
  /** The cell people are on, such as "Price 2". */
  name?: string;
  /** Its whole value, also when the cell is too narrow for it. */
  value?: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

/** Above the grid: where people are, and undo and redo. */
export function DataGridBar({ name, value, canUndo, canRedo, onUndo, onRedo }: DataGridBarProps) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-3 border-b ps-3 pe-2">
      {/* Screen readers already read the cell itself. */}
      <div aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-3">
        {name && <span className="max-w-1/2 shrink-0 truncate rounded-md bg-secondary px-2.5 py-1 font-medium tabular-nums">{name}</span>}
        <span className="truncate">{value}</span>
      </div>
      <div className="flex shrink-0">
        <Step label="Undo" isOn={canUndo} onPress={onUndo}>
          <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </Step>
        <Step label="Redo" isOn={canRedo} onPress={onRedo}>
          <path d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
        </Step>
      </div>
    </div>
  );
}

function Step({ label, isOn, onPress, children }: { label: string; isOn: boolean; onPress: () => void; children: ReactNode }) {
  return (
    <Button variant="ghost" size="icon" aria-label={label} title={label} disabled={!isOn} focusableWhenDisabled onClick={onPress} className="size-9">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </Button>
  );
}
