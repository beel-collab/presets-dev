"use client";

import { createContext, type ReactNode, use } from "react";

/** The language and the money of your invoices. */
export const locale = "en-US";
export const currency = "USD";

/** Who sends the invoices. All of it stands on the paper that customers get. */
export interface Business {
  name: string;
  /** Street and town, on separate lines. */
  address: string;
  email: string;
  /** What goes before the number of an invoice, such as "PR-". */
  prefix: string;
  /** How to pay you, without a full stop, such as "Bank transfer to Presets, account 1234". */
  pay: string;
  /** For new invoices, in hundredths of a percent. */
  taxRate: number;
  /** For new invoices. */
  daysToPay: number;
  /** Your mark for the corner of the paper, such as an <svg> or an <img>. */
  logo?: ReactNode;
}

export const BusinessContext = createContext<{ business: Business; /** Year, month and day. */ today: string } | null>(null);

export function useBusiness() {
  const context = use(BusinessContext);
  if (!context) throw new Error("Put this part inside Invoices, or inside a BusinessContext.");
  return context;
}
