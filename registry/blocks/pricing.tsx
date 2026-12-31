import { type ReactNode, useId } from "react";
import { Badge } from "@/components/presets/badge";
import { moneyWriter } from "@/components/presets/billing-money";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/presets/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";
import { cn } from "@/lib/utils";

export interface PricingPlan {
  name: string;
  /** One line about who it is for. */
  description: string;
  /** For one month, in the smallest unit, such as cents. 0 is free. */
  monthly?: number;
  /** For one month when people pay for a year, in the smallest unit. */
  yearly?: number;
  /** One price that does not come every month, such as for a dinner or a class. In the smallest unit, in place of monthly. */
  amount?: number;
  /** What the amount is for, such as "per person". */
  per?: string;
  /** Words in place of a number, such as "Let’s talk". */
  price?: string;
  features: string[];
  action: { label: string; href: string };
  /** Marks this plan, such as "Most popular". On one plan at most. */
  highlight?: string;
}

export interface PricingProps {
  title: string;
  /** One or two sentences below the title. */
  text?: ReactNode;
  /** The smallest first. Two to four is best. */
  plans: PricingPlan[];
  /** Three letters. It also decides how many decimals there are. */
  currency?: string;
  locale?: string;
  /** Shown below the plans, such as a word about tax. */
  children?: ReactNode;
  /** For links to this part of the page. */
  id?: string;
}

type Period = "monthly" | "yearly";

const grids: Record<number, string> = {
  1: "mx-auto max-w-sm",
  2: "mx-auto max-w-3xl @3xl:grid-cols-2",
  4: "@3xl:grid-cols-2 @5xl:grid-cols-4",
};

/** Says how much a year saves, rounded down, so it never promises too much. */
function findSaving(plans: PricingPlan[]) {
  const savings = plans.filter(({ monthly }) => monthly).map(({ monthly = 0, yearly = monthly }) => Math.floor(((monthly - yearly) * 100) / monthly));
  const most = Math.max(0, ...savings);
  if (most === 0) return null;
  return savings.every((saving) => saving === most) ? `Save ${most}%` : `Save up to ${most}%`;
}

interface PlansProps {
  plans: PricingPlan[];
  period: Period;
  money: (amount: number) => string;
}

const large = "text-5xl font-semibold tracking-tight tabular-nums @5xl:in-data-[plans=4]:text-4xl";

function Price({ plan, period, money }: Omit<PlansProps, "plans"> & { plan: PricingPlan }) {
  const { monthly, yearly, amount, per, price } = plan;
  if (amount !== undefined) {
    return (
      <div>
        <p className={large}>{money(amount)}</p>
        {/* On its own line, so a long price does not push it down in one plan only. */}
        {per && <p className="mt-1 text-muted-foreground">{per}</p>}
      </div>
    );
  }
  // The space below stands for the line about billing, so the lists next to each other start at the same height.
  if (monthly === undefined) return <p className="text-3xl leading-12 font-semibold tracking-tight @3xl:pb-6 @5xl:in-data-[plans=4]:leading-10">{price}</p>;
  const isYearly = period === "yearly" && yearly !== undefined;
  return (
    <div>
      <p>
        <span className={large}>{money(isYearly ? yearly : monthly)}</span>{" "}
        <span className="ml-1 whitespace-nowrap text-muted-foreground">per month</span>
      </p>
      <p className="mt-1 text-muted-foreground">{monthly === 0 ? "Free forever" : isYearly ? `${money(yearly * 12)} billed once a year` : "Billed every month"}</p>
    </div>
  );
}

function Plans({ plans, period, money }: PlansProps) {
  return (
    <ul data-plans={plans.length} className={cn("grid gap-4 @3xl:gap-6", grids[plans.length] ?? "@3xl:grid-cols-3")}>
      {plans.map((plan) => (
        // The three parts of the cards share their rows, so the prices line up when one description is longer.
        <li key={plan.name} className="@3xl:row-span-3 @3xl:grid @3xl:grid-rows-subgrid">
          <Card className={cn("h-full rounded-3xl p-7 @3xl:row-span-3 @3xl:grid @3xl:grid-rows-subgrid", plan.highlight && "ring-2 ring-primary")}>
            <CardHeader>
              <div className="flex min-h-6 items-center justify-between gap-2">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                {plan.highlight && <Badge>{plan.highlight}</Badge>}
              </div>
              <CardDescription className="text-balance">{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Price plan={plan} period={period} money={money} />
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5">
                    <svg
                      className="size-5 shrink-0 rounded-full bg-chosen p-1 text-chosen-ink"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <a href={plan.action.href} className={cn(buttonVariants({ variant: plan.highlight ? "default" : "secondary", size: "lg" }), "w-full")}>
                {plan.action.label}
              </a>
            </CardFooter>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export function Pricing({ title, text, plans, currency = "USD", locale = "en-US", children, id = "pricing" }: PricingProps) {
  const titleId = useId();
  // $30 and not $30.00, but still $19.50.
  const money = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions);
  const saving = findSaving(plans);

  return (
    <section id={id} aria-labelledby={titleId} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-xl text-center">
          <h2 id={titleId} className="text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
            {title}
          </h2>
          {text && <p className="mt-3 text-lg text-balance text-muted-foreground">{text}</p>}
        </div>

        {plans.some(({ yearly }) => yearly !== undefined) ? (
          <Tabs defaultValue="monthly" className="mt-8 gap-8">
            <TabsList aria-label="Billing period" className="self-center">
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="yearly">
                Yearly
                {saving && <Badge variant="green">{saving}</Badge>}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="monthly">
              <Plans plans={plans} period="monthly" money={money} />
            </TabsContent>
            <TabsContent value="yearly">
              <Plans plans={plans} period="yearly" money={money} />
            </TabsContent>
          </Tabs>
        ) : (
          <div className="mt-10">
            <Plans plans={plans} period="monthly" money={money} />
          </div>
        )}
        {children && <div className="mt-8 text-center text-sm text-muted-foreground">{children}</div>}
      </div>
    </section>
  );
}
