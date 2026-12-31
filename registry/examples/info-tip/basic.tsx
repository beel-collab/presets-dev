import { InfoTip } from "@/components/presets/info-tip";

const numbers = [
  { name: "Orders", value: "1,284", before: "1,188 in August" },
  {
    name: "Returns",
    value: "2.4%",
    before: "2.7% in August",
    text: "Of 100 orders, this many came back within 30 days.",
  },
  {
    name: "Spent per order",
    value: "$64.20",
    before: "$62.40 in August",
    text: "All sales divided by the number of orders, with taxes and without delivery.",
  },
];

export default function InfoTipBasic() {
  return (
    <section aria-labelledby="september" className="@container w-full max-w-2xl rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <h3 id="september" className="font-semibold">
        September
      </h3>
      <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 @lg:grid-cols-3 @lg:gap-x-6">
        {numbers.map(({ name, value, before, text }) => (
          <div key={name}>
            <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {name}
              {text && <InfoTip label={name}>{text}</InfoTip>}
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{value}</dd>
            <dd className="mt-1 text-sm text-muted-foreground">{before}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
