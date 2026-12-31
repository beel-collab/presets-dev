import type { ReactNode } from "react";
import { DocumentPage, Spot } from "@/components/presets/document-reader-page";
import type { DocumentSum, DocumentValue } from "@/components/presets/document-reader-values";

// Sample content: an invoice for things that the team bought.
export const title = "Invoice from Weber Office Supply";

export const values: DocumentValue[] = [
  { id: "from", group: "Invoice", label: "From", kind: "text", value: "Weber Office Supply" },
  { id: "number", group: "Invoice", label: "Number", kind: "text", value: "2026-0918" },
  { id: "order", group: "Invoice", label: "Your order", kind: "text", value: "AC-4477", isUnsure: true, note: "This is written by hand. The last digit can be a 1 or a 7.", options: ["AC-4477", "AC-4471"] },
  { id: "date", group: "Invoice", label: "Date", kind: "date", value: "2026-12-15" },
  { id: "due", group: "Invoice", label: "Pay until", kind: "date", value: "2027-01-14", isUnsure: true, note: "There is no such day in the document. It is 30 days after December 15." },
  { id: "net", group: "Amounts", label: "Without tax", kind: "amount", value: 138_100, isUnsure: true, note: "A stain covers one digit. It can be a 3 or an 8.", options: [138_100, 133_100] },
  { id: "tax", group: "Amounts", label: "Sales tax", kind: "amount", value: 10_648 },
  { id: "total", group: "Amounts", label: "Total", kind: "amount", value: 143_748 },
  { id: "account", group: "Payment", label: "Account", kind: "text", value: "0042 7718 2206" },
];

export const sums: DocumentSum[] = [{ parts: ["net", "tax"], total: "total" }];

const lines = [
  { name: "Monitor, 27 inches", amount: 3, price: "289.00", total: "867.00" },
  { name: "Keyboard, wireless", amount: 4, price: "79.50", total: "318.00" },
  { name: "USB-C cable, 2 meters", amount: 6, price: "16.50", total: "99.00" },
  { name: "Delivery", amount: 1, price: "47.00", total: "47.00" },
];

const row = "flex items-baseline justify-between gap-6 py-1.5";

function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-0.5">
      <dt className="text-muted-foreground">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Spot marks where each value was read. For a scanned page, use a picture and give Spot a box. */
export function Invoice() {
  return (
    <DocumentPage className="flex min-h-[45rem] flex-col p-11 tabular-nums">
      <div className="flex items-start justify-between">
        <div className="leading-5">
          <p className="text-lg leading-6 font-semibold">
            <Spot value="from">Weber Office Supply</Spot>
          </p>
          <p className="text-muted-foreground">8 River Road, Millbrook</p>
        </div>
        <p className="text-2xl font-semibold tracking-tight">Invoice</p>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-10">
        <div>
          <p className="text-muted-foreground">To</p>
          <p className="font-medium">Presets</p>
          <p>41 Market Street</p>
          <p>Eastport</p>
        </div>
        <dl>
          <Detail name="Number">
            <Spot value="number">2026-0918</Spot>
          </Detail>
          <Detail name="Date">
            <Spot value="date">December 15, 2026</Spot>
          </Detail>
          <Detail name="Your order">
            <Spot value="order" className="mt-1">
              <span className="sr-only">AC-447, and a last digit that is hard to read</span>
              <svg viewBox="0 0 108 32" className="block w-20 text-blue-ink" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 27 12 6l6 20M7 19h10M35 10c-5-6-13-1-13 7s7 12 13 7M41 18l7-1M59 6l-6 12 13-1M62 11l-1 16M75 5l-6 13 13-1M78 11l-1 15M85 8l10-2-5 20M99 10c3-1 4-3 5-5l-4 22" />
              </svg>
            </Spot>
          </Detail>
        </dl>
      </div>
      <table className="mt-10 w-full text-right">
        <thead>
          <tr className="border-b border-foreground/60 *:pb-2 *:font-medium">
            <th className="text-left">Goods</th>
            <th>Pieces</th>
            <th>Each</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ name, amount, price, total }) => (
            <tr key={name} className="border-b *:py-2">
              <td className="text-left">{name}</td>
              <td>{amount}</td>
              <td>{price}</td>
              <td>{total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 ml-auto w-60">
        <p className={row}>
          <span>Without tax</span>
          <Spot value="net">
            <span className="relative">
              1,331.00
              {/* The stain. */}
              <span aria-hidden="true" className="absolute -top-2 left-4 h-8 w-4 rotate-12 rounded-[45%_55%_60%_40%] bg-orange-ink/70 blur-[2px]" />
            </span>
          </Spot>
        </p>
        <p className={row}>
          <span>Sales tax, 8%</span>
          <Spot value="tax">106.48</Spot>
        </p>
        <p className={`${row} mt-1 border-t border-foreground/60 pt-2.5 text-base font-semibold`}>
          <span>Total in USD</span>
          <Spot value="total">1,437.48</Spot>
        </p>
      </div>
      <p className="mt-auto pt-10 leading-6 text-muted-foreground">
        Please pay <Spot value="due">within 30 days</Spot> to our account <Spot value="account">0042 7718 2206</Spot> at Eastport Savings Bank. Thank you for your order.
      </p>
    </DocumentPage>
  );
}
