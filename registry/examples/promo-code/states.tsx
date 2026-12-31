"use client";

import { PromoCode } from "@/components/presets/promo-code";
import { checkCode } from "./sample";

export default function PromoCodeStates() {
  return (
    <div className="grid w-full max-w-sm gap-6 rounded-xl bg-card p-4 shadow-(--shadow-box)">
      <PromoCode onApply={checkCode} />
      <PromoCode onApply={checkCode} defaultValue={{ code: "TEAM20", label: "20% off for 3 months", saving: "-$48.00" }} />
      <PromoCode
        onApply={checkCode}
        defaultValue={{ code: "STUDENT-2026", label: "Free until you finish your studies" }}
        onRemove={async () => {
          throw new Error("This code belongs to your school. Ask your admin to remove it.");
        }}
      />
    </div>
  );
}
