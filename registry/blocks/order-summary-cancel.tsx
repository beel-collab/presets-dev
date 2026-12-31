"use client";

import type { ReactNode, RefObject } from "react";
import { Button } from "@/components/presets/button";
import type { OrderSums } from "@/components/presets/checkout-sums";
import { NumberField } from "@/components/presets/number-field";
import { cn } from "@/lib/utils";

export interface CancelQuestionProps {
  title: RefObject<HTMLHeadingElement | null>;
  /** What is cancelled, such as "Olive tree". */
  name: string;
  /** How many of it. Without most, there is nothing to choose. */
  count: number;
  most?: number;
  onCount?: (count: number) => void;
  /** The order now, and after it. The difference is what people get back. */
  before: OrderSums;
  after: OrderSums;
  money: (amount: number) => string;
  saving: boolean;
  failed: boolean;
  onConfirm: () => void;
  onKeep: () => void;
  /** It stands on a color and not on the paper. */
  onColor?: boolean;
}

/** Asks before something is cancelled, and works out the refund. */
export function CancelQuestion({ title, name, count, most = 1, onCount, before, after, money, saving, failed, onConfirm, onKeep, onColor }: CancelQuestionProps) {
  const refund = before.total - after.total;
  return (
    <div role="group" aria-label={`Cancel ${name}`} className={cn("rounded-lg p-4 text-left print:hidden", onColor ? "max-w-md bg-card text-foreground" : "bg-muted")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 ref={title} tabIndex={-1} className="font-semibold text-pretty outline-none wrap-anywhere">
          Cancel {name}?
        </h4>
        {most > 1 && (
          <NumberField
            aria-label="How many to cancel"
            value={count}
            onValueChange={(value) => value !== null && onCount?.(Math.round(value))}
            min={1}
            max={most}
            format={{ maximumFractionDigits: 0 }}
            readOnly={saving}
            className="w-28"
          />
        )}
      </div>
      <dl className="mt-3 flex flex-col gap-1.5 tabular-nums">
        <Line name="Goods">{money(before.goods - after.goods)}</Line>
        {before.discount > after.discount && <Line name="Its part of the discount">{money(after.discount - before.discount)}</Line>}
        {before.delivery > after.delivery && <Line name="Delivery">{money(before.delivery - after.delivery)}</Line>}
        <Line name="You get back" strong>
          {money(refund)}
        </Line>
      </dl>
      {failed && (
        <p role="alert" className="mt-3 text-pretty text-destructive">
          That did not work. Nothing is cancelled. Try again.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="destructive" loading={saving} onClick={onConfirm} className="h-auto pointer-coarse:min-h-9 min-h-8 grow py-1.5 whitespace-normal">
          Cancel and get {money(refund)} back
        </Button>
        <Button variant="secondary" disabled={saving} onClick={onKeep} className={cn("grow", !onColor && "bg-card hover:not-data-disabled:bg-card/60")}>
          Keep it
        </Button>
      </div>
    </div>
  );
}

export function Line({ name, strong, children }: { name: ReactNode; strong?: boolean; children: ReactNode }) {
  return (
    <div className={strong ? "flex justify-between gap-4 font-semibold" : "flex justify-between gap-4"}>
      <dt className={strong ? "min-w-0" : "min-w-0 text-muted-foreground wrap-anywhere"}>{name}</dt>
      <dd className="shrink-0">{children}</dd>
    </div>
  );
}
