import { Badge } from "@/components/presets/badge";
import { Card, CardTitle } from "@/components/presets/card";

const invoices = [
  { customer: "Lumen Labs", amount: "$2,400.00", variant: "green", sign: "check", status: "Paid" },
  { customer: "Nordlys Studio", amount: "$860.00", variant: "yellow", sign: "clock", status: "Due Friday" },
  { customer: "Osborn Logistics", amount: "$1,175.00", variant: "orange", sign: "alert", status: "9 days late" },
  { customer: "Berg Systems", amount: "$320.00", variant: "destructive", sign: "cross", status: "Card declined" },
  { customer: "Adams Software", amount: "$5,050.00", variant: "secondary", sign: "pencil", status: "Draft" },
] as const;

export default function BadgeStatus() {
  return (
    <Card className="w-full max-w-md gap-2 pb-3">
      <CardTitle>Invoices</CardTitle>
      <ul className="divide-y text-sm">
        {invoices.map(({ customer, amount, variant, sign, status }) => (
          <li key={customer} className="flex min-h-15 items-center gap-4 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{customer}</p>
              <p className="text-muted-foreground tabular-nums">{amount}</p>
            </div>
            <Badge size="lg" variant={variant} sign={sign}>
              {status}
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
