"use client";

import { useState } from "react";
import { PromoCode, type PromoDiscount } from "@/components/presets/promo-code";
import { RollingText } from "@/components/presets/rolling-text";
import { checkCode } from "./sample";

export default function PromoCodeBasic() {
  const [discount, setDiscount] = useState<PromoDiscount | null>(null);
  return (
    <div className="w-full max-w-sm rounded-xl bg-card p-4 text-sm text-card-foreground shadow-(--shadow-box)">
      <div className="flex justify-between gap-4 font-medium">
        <p>Team plan, 12 seats</p>
        <p className="tabular-nums">$240.00</p>
      </div>
      <p className="mt-1 text-muted-foreground">Billed each month</p>
      <PromoCode value={discount} onValueChange={setDiscount} onApply={checkCode} defaultOpen className="mt-5" />
      <p className="mt-2 text-xs text-muted-foreground">Try TEAM20, or LAUNCH, which is over.</p>
      <div className="mt-5 flex items-baseline justify-between gap-4 border-t pt-4 font-semibold">
        <p>Due today</p>
        <RollingText className="text-lg tabular-nums">{discount ? "$192.00" : "$240.00"}</RollingText>
      </div>
    </div>
  );
}
