"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/presets/badge";
import { SegmentedControl, type SegmentedControlProps } from "@/components/presets/segmented-control";
import { cn } from "@/lib/utils";

export type BillingPeriod = "monthly" | "yearly";

export interface BillingToggleProps extends Omit<SegmentedControlProps<BillingPeriod>, "options" | "iconOnly"> {
  /** What people save when they pay yearly, such as "Save 20%". */
  saving?: ReactNode;
  /** Your own words, for example in another language. */
  labels?: Record<BillingPeriod, string>;
}

export function BillingToggle({
  saving,
  labels = { monthly: "Monthly", yearly: "Yearly" },
  defaultValue = "monthly",
  className,
  ...props
}: BillingToggleProps) {
  return (
    <SegmentedControl<BillingPeriod>
      data-slot="billing-toggle"
      aria-label="Billing period"
      defaultValue={defaultValue}
      options={[
        { value: "monthly", label: labels.monthly },
        {
          value: "yearly",
          label: saving ? (
            // Where there is no room for both, the saving goes below the word.
            <span className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-1">
              {labels.yearly} <Badge variant="green">{saving}</Badge>
            </span>
          ) : (
            labels.yearly
          ),
        },
      ]}
      className={cn("h-auto min-h-10", className)}
      {...props}
    />
  );
}
