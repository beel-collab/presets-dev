"use client";

import type { ReactNode, Ref } from "react";
import type { OrderItem, OrderSums } from "@/components/presets/checkout-sums";
import { Line } from "@/components/presets/order-summary-cancel";
import { cn } from "@/lib/utils";

/** Something that was cancelled, with what is paid back for it. All in the smallest unit, such as cents. */
export interface Refund {
  /** Such as "2 of Lavender". */
  name: string;
  items: { id: string; count: number }[];
  goods: number;
  discount: number;
  delivery: number;
  total: number;
}

// The paper ends in teeth, as if it was torn off. Printing gives only the papers, in black on white.
const css = `
[data-slot="receipt-paper"] {
  mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 14px 100%;
}
@media print {
  @page { margin: 16mm; }
  body :not(:has([data-receipt]), [data-receipt], [data-receipt] *) { display: none !important; }
  :has([data-receipt]) { display: block !important; container-type: normal !important; min-height: 0 !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; background: none !important; }
  [data-receipt], [data-receipt] * { color: #000 !important; border-color: #999 !important; background-color: transparent !important; }
  [data-slot="receipt-paper"] { mask: none; }
}
`;

export function Paper({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className="drop-shadow-sm">
      <div data-slot="receipt-paper" className={cn("rounded-t-md bg-card px-5 pt-6 pb-8 @lg:px-7", className)}>
        <style href="order-summary" precedence="default">
          {css}
        </style>
        {children}
      </div>
    </div>
  );
}

export interface ReceiptItemProps {
  item: OrderItem;
  /** How many of them were cancelled. */
  cancelled: number;
  money: (amount: number) => string;
  /** The button to cancel it. */
  action?: ReactNode;
  /** The question that opens under it. */
  children?: ReactNode;
}

export function ReceiptItem({ item, cancelled, money, action, children }: ReceiptItemProps) {
  const { name, detail, price, count, src } = item;
  const isGone = cancelled === count;
  return (
    <li className="py-3.5">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3.5">
        <span
          aria-hidden="true"
          className={cn("size-12 rounded-lg bg-orange-soft bg-cover bg-center transition-opacity in-[li:nth-child(3n+2)]:bg-purple-soft in-[li:nth-child(3n)]:bg-blue-soft motion-reduce:transition-none", isGone && "opacity-40")}
          style={{ backgroundImage: src && `url("${src}")` }}
        />
        <div className="min-w-0">
          <p className={cn("font-medium wrap-anywhere", isGone && "text-muted-foreground line-through")}>{name}</p>
          <p className="text-balance text-muted-foreground tabular-nums wrap-anywhere">{count === 1 ? detail : `${count} × ${money(price)}${detail ? `, ${detail}` : ""}`}</p>
          {cancelled > 0 && <p className="font-medium">{isGone ? "Cancelled" : `${cancelled} of ${count} cancelled`}</p>}
        </div>
        <div className="flex flex-col items-end">
          <span className={cn("tabular-nums", isGone && "text-muted-foreground line-through")}>{money(price * count)}</span>
          {action}
        </div>
      </div>
      {children}
    </li>
  );
}

export function ReceiptSums({ sums, code, percent, deliveryName, money, paidWith }: { sums: OrderSums; code?: string; percent: number; deliveryName: string; money: (amount: number) => string; paidWith: string }) {
  return (
    <dl className="flex flex-col gap-2 border-t border-dashed border-input pt-4 tabular-nums">
      <Line name="Goods">{money(sums.goods)}</Line>
      {sums.discount > 0 && <Line name={`${code ? `${code}, ` : ""}${percent}% off`}>{money(-sums.discount)}</Line>}
      <Line name={deliveryName}>{sums.delivery ? money(sums.delivery) : "Free"}</Line>
      <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-dashed border-input pt-4">
        <dt className="text-base font-semibold @2xl:text-lg">You paid</dt>
        <dd className="text-2xl font-semibold tracking-tight">{money(sums.total)}</dd>
      </div>
      <Line name="Tax in it">{money(sums.tax)}</Line>
      <Line name="Paid with">{paidWith}</Line>
    </dl>
  );
}

/** One more piece of paper for each refund. It comes out from under the last one. */
export function RefundPaper({ refund, title, note, money }: { refund: Refund; title?: Ref<HTMLHeadingElement>; note?: string; money: (amount: number) => string }) {
  return (
    <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:grid-rows-[0fr]">
      <div className="min-h-0 overflow-y-clip pt-2">
        <div className="transition-[translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:-translate-y-full">
          <Paper className="rounded-none pt-5">
            <h3 ref={title} tabIndex={-1} className="font-semibold outline-none wrap-anywhere">
              Cancelled: {refund.name}
            </h3>
            <dl className="mt-3 flex flex-col gap-2 tabular-nums">
              <Line name="Goods">{money(refund.goods)}</Line>
              {refund.discount > 0 && <Line name="Its part of the discount">{money(-refund.discount)}</Line>}
              {refund.delivery > 0 && <Line name="Delivery">{money(refund.delivery)}</Line>}
              <Line name="You get back" strong>
                {money(refund.total)}
              </Line>
            </dl>
            {note && <p className="mt-2 text-pretty text-muted-foreground">{note}</p>}
          </Paper>
        </div>
      </div>
    </div>
  );
}
