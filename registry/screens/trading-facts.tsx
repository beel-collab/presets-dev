import { Change, money } from "@/components/presets/trading-lists";
import { type Company, gainOf, type Position } from "@/components/presets/trading-math";

export interface TradingFactsProps {
  company: Company;
  price: number;
  position?: Position;
}

/** Beside the order: what people already own, and if the price is high or low right now. */
export function TradingFacts({ company, price, position }: TradingFactsProps) {
  const day = company.minutes.at(-1)?.at.slice(0, 10);
  const owned = position && gainOf(position, price);
  const rows = [
    { name: "Today", prices: company.minutes.filter(({ at }) => at.startsWith(day ?? "none")) },
    { name: "This year", prices: company.days },
  ].map((row) => ({ name: row.name, all: [...row.prices.flatMap((moment) => [moment.low ?? moment.price, moment.high ?? moment.price]), price] }));

  return (
    <section aria-label={`Your shares and the price of ${company.name}`} className="mt-4 space-y-5 border-t pt-4 text-sm">
      {owned && (
        <dl className="space-y-2 tabular-nums *:flex *:justify-between *:gap-3">
          <div>
            <dt className="text-muted-foreground">You own</dt>
            <dd className="font-medium">
              {position.shares} {position.shares === 1 ? "share" : "shares"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Worth now</dt>
            <dd className="font-medium">{money(owned.value)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Since you bought</dt>
            <dd>
              <Change amount={owned.gain} />
            </dd>
          </div>
        </dl>
      )}
      {rows.map(({ name, all }) => {
        const [low, high] = [Math.min(...all), Math.max(...all)];
        return (
          <div key={name}>
            <p className="font-medium">{name}</p>
            <div aria-hidden="true" className="relative my-3 h-1.5 rounded-full bg-secondary">
              <span className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-background bg-primary" style={{ left: `${high > low ? 3 + ((price - low) / (high - low)) * 94 : 50}%` }} />
            </div>
            <dl className="flex justify-between text-muted-foreground tabular-nums">
              <div className="flex gap-1.5">
                <dt>Low</dt>
                <dd>{money(low)}</dd>
              </div>
              <div className="flex gap-1.5">
                <dt>High</dt>
                <dd>{money(high)}</dd>
              </div>
            </dl>
          </div>
        );
      })}
    </section>
  );
}
