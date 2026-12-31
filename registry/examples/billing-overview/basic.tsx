"use client";

import { BillingOverview } from "@/components/presets/billing-overview";
import { card, invoices, next, payInvoice, plan, problem, saveCard } from "./sample";

export default function BillingOverviewBasic() {
  return <BillingOverview plan={plan} next={next} taxRate={1900} card={card} invoices={invoices} problem={problem} onPay={payInvoice} onSaveCard={saveCard} />;
}
