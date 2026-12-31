import type { ChangeRequest, ReviewFile, ReviewPerson, ReviewThread } from "@/components/presets/code-review-types";

const lena: ReviewPerson = { id: "lena", name: "Lena Hoff" };
const owen: ReviewPerson = { id: "owen", name: "Owen Adams" };
const paige: ReviewPerson = { id: "paige", name: "Paige Nash" };
const sam: ReviewPerson = { id: "sam", name: "Sam Ortiz" };

export const viewer = lena;

export const change: ChangeRequest = {
  id: "482",
  title: "Refund single items of an order",
  text: "People can send back one item now. Before, the shop had to refund the whole order and send a new one.",
  author: paige,
  branch: "refund-items",
  into: "main",
  reviews: [{ person: owen, verdict: "changes" }],
};

const refundStart = `import { db } from "../db";
import { sendEmail } from "../emails/send";
import { charge } from "./payments";
import type { Order, OrderLine } from "./types";

const reasons = ["damaged", "late", "wrong item", "changed mind"] as const;
export type Reason = (typeof reasons)[number];

/** The shop gives money back for 60 days. */
const refundDays = 60;

export function isRefundable(order: Order, today: Date) {
  const days = (today.getTime() - order.paidAt.getTime()) / 86_400_000;
  return order.status === "paid" && days <= refundDays;
}

/** All prices are in cents. */
export function lineTotal(line: OrderLine) {
  return line.price * line.quantity;
}
`;

const refundBefore = `${refundStart}
export async function refundOrder(order: Order, reason: Reason) {
  if (!isRefundable(order, new Date())) {
    throw new Error("This order can no longer be refunded.");
  }
  const total = order.lines.reduce((sum, line) => sum + lineTotal(line), 0);
  await charge.refund(order.paymentId, total);
  await db.orders.update(order.id, { status: "refunded", reason });
  await sendEmail(order.email, "order-refunded", { total });
}
`;

const refundAfter = `${refundStart}
export async function refundOrder(order: Order, lineIds: string[], reason: Reason) {
  if (!isRefundable(order, new Date())) {
    throw new Error("This order can no longer be refunded.");
  }
  const lines = order.lines.filter((line) => lineIds.includes(line.id));
  const total = lines.reduce((sum, line) => sum + lineTotal(line), 0) * (1 - order.discount);
  await charge.refund(order.paymentId, total);
  const isAll = lines.length === order.lines.length;
  await db.orders.update(order.id, { status: isAll ? "refunded" : "partly refunded", reason });
  await sendEmail(order.email, "items-refunded", { lines, total });
}
`;

const email = `import { Email, Line, Total } from "./parts";
import type { OrderLine } from "../orders/types";

export function ItemsRefunded({ lines, total }: { lines: OrderLine[]; total: number }) {
  return (
    <Email subject="Your money is on its way">
      <p>We got your items back. The money is on your account within five working days. You do not have to do anything.</p>
      {lines.map((line) => (
        <Line key={line.id} name={line.name} price={line.price} />
      ))}
      <Total cents={total} />
    </Email>
  );
}
`;

const money = `const write = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Takes cents, such as 1299, and returns "$12.99". */
export function NAME(cents: number) {
  return write.format(cents / 100);
}
`;

const oldEmail = `import { Email } from "./parts";

export function OrderRefunded({ total }: { total: number }) {
  return <Email subject="Your order was refunded">You get {total / 100} dollars back.</Email>;
}
`;

const limits = `{
  "refunds": {
    "perDay": 200,
    "largest": 50000
  }
}
`;

export const files: ReviewFile[] = [
  { path: "src/orders/refund.ts", before: refundBefore, after: refundAfter },
  { path: "src/emails/items-refunded.tsx", after: email },
  { path: "src/emails/order-refunded.tsx", before: oldEmail },
  { path: "src/shared/money.ts", movedFrom: "src/orders/format.ts", before: money.replace("NAME", "format"), after: money.replace("NAME", "formatMoney") },
  { path: "config/limits.json", before: limits.replace("200", "50"), after: limits, viewed: true },
];

export const threads: ReviewThread[] = [
  {
    id: "rounding",
    path: "src/orders/refund.ts",
    side: "after",
    from: 27,
    to: 27,
    comments: [
      {
        id: "rounding-1",
        author: owen,
        at: "2026-03-10",
        text: "With a discount of 15%, one item can cost a part of a cent. The bank refuses that.",
        suggestion: `  const full = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  const total = Math.round(full * (1 - order.discount));`,
      },
      { id: "rounding-2", author: paige, at: "2026-03-10", text: "You are right, I only tried it with round prices." },
    ],
  },
  {
    id: "rest",
    path: "src/orders/refund.ts",
    side: "after",
    from: 29,
    to: 30,
    comments: [
      {
        id: "rest-1",
        author: sam,
        at: "2026-03-11",
        text: "What if someone sends back the other items a week later? Then `isAll` is never true, and the order stays on partly refunded.",
      },
    ],
  },
  {
    id: "job",
    path: "src/emails/order-refunded.tsx",
    side: "before",
    from: 3,
    to: 3,
    comments: [{ id: "job-1", author: owen, at: "2026-03-10", text: "Does the job that runs at night still send this one?" }],
  },
  {
    id: "name",
    path: "src/shared/money.ts",
    side: "after",
    from: 4,
    to: 4,
    resolved: true,
    comments: [
      { id: "name-1", author: lena, at: "2026-03-10", text: "The name format says little now that other parts use it." },
      { id: "name-2", author: paige, at: "2026-03-11", text: "It is formatMoney now." },
    ],
  },
];
