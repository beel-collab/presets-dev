"use client";

import { Badge } from "@/components/presets/badge";
import { BarChart } from "@/components/presets/bar-chart";
import { Card } from "@/components/presets/card";
import { StepSwap } from "@/components/presets/scroll-showcase-swap";
import { Timeline } from "@/components/presets/timeline";
import { cn } from "@/lib/utils";

// One invoice that goes through four states, so people see the same thing change.
const total = "$2,480";
const states = [
  { status: "Draft", note: "Three lines, two minutes", badge: "secondary", panel: "bg-yellow-soft/50" },
  { status: "Opened", note: "19 minutes after you sent it", badge: "blue", panel: "bg-blue-soft/50" },
  { status: "Late", note: "Two days after October 22", badge: "destructive", panel: "bg-red-soft/50" },
  { status: "Paid", note: "On October 26", badge: "green", panel: "bg-green-soft/50" },
] as const;

const lines = [
  { name: "Two coats, living room", amount: "$1,260" },
  { name: "Ceiling", amount: "$540" },
  { name: "Paint and tape", amount: "$680" },
];
const events = [
  { id: "sent", at: "2026-10-08T16:12:00Z", title: "You sent the invoice" },
  { id: "arrived", at: "2026-10-08T16:12:30Z", title: "The link arrived" },
  { id: "opened", at: "2026-10-08T16:31:00Z", title: "opened it", person: { name: "Mira Solberg" } },
];
const months = [
  { label: "May", value: 6200 },
  { label: "Jun", value: 7400 },
  { label: "Jul", value: 5100 },
  { label: "Aug", value: 8800 },
  { label: "Sep", value: 7900 },
];

export function InvoicePicture({ step }: { step: number }) {
  return (
    <div
      role="img"
      aria-label={`Preview: invoice 204 for Mira Solberg over ${total}, from the draft to the payment.`}
      className={cn("rounded-3xl p-3 transition-colors duration-500 motion-reduce:transition-none @3xl:p-10", states[step].panel)}
    >
      <Card inert className="gap-0 overflow-hidden rounded-2xl p-0">
        <div className="flex items-start justify-between gap-4 p-4 @3xl:p-6">
          <div className="min-w-0">
            <p className="truncate text-sm text-muted-foreground">Invoice 204, Mira Solberg</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums @3xl:mt-2 @3xl:text-4xl">{total}</p>
            <StepSwap step={step} className="mt-1 text-sm text-muted-foreground">
              {states.map(({ note }) => note)}
            </StepSwap>
          </div>
          <StepSwap step={step} className="justify-items-end">
            {states.map(({ status, badge }) => (
              <Badge key={status} variant={badge}>
                {status}
              </Badge>
            ))}
          </StepSwap>
        </div>

        <div className="border-t">
          <StepSwap step={step} far className="h-50 @3xl:h-64">
            <ul className="divide-y px-4 text-sm @3xl:px-6">
              {lines.map((line) => (
                <li key={line.name} className="flex justify-between gap-4 py-3.5 @3xl:py-5">
                  <span className="min-w-0 truncate">{line.name}</span>
                  <span className="tabular-nums">{line.amount}</span>
                </li>
              ))}
              <li className="flex justify-between gap-4 py-3.5 font-semibold @3xl:py-5">
                <span>Total</span>
                <span className="tabular-nums">{total}</span>
              </li>
            </ul>
            <Timeline events={events} timeZone="UTC" className="px-4 py-2 @3xl:p-6" />
            <div className="flex h-full flex-col items-end justify-end gap-2 p-4 @3xl:p-6">
              <p className="max-w-sm rounded-lg rounded-br-sm bg-secondary px-4 py-3 text-sm leading-6 text-pretty">
                Hi Mira, invoice 204 was due on Thursday. Maybe it got lost? You can pay it with this link. Thanks, Sam
              </p>
              <p className="text-xs text-muted-foreground">Sent by itself on Saturday, 9:00 AM</p>
            </div>
            {/* October grows by this invoice at the moment it is paid. */}
            <BarChart
              label="Money that came in"
              data={[...months, { label: "Oct", value: step === 3 ? 8880 : 6400 }]}
              format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
              className="h-full p-4 @3xl:p-6"
            />
          </StepSwap>
        </div>
      </Card>
    </div>
  );
}
