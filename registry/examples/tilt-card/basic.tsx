import { Avatar } from "@/components/presets/avatar";
import { TiltCard, TiltLayer } from "@/components/presets/tilt-card";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { Seal } from "./seal";

const facts = [
  { name: "Votes", value: "212" },
  { name: "Built in", value: "31 h" },
  { name: "Entries", value: "24" },
];

export default function TiltCardBasic() {
  return (
    <TiltCard hint tilt={12} className="max-w-80 rounded-2xl">
      <article className="flex aspect-[0.72] flex-col justify-between rounded-2xl bg-card p-6 text-card-foreground">
        <TiltLayer depth={4} className="flex items-center justify-between text-sm text-muted-foreground">
          <PresetsLogo className="size-9" />
          Spring hackathon
        </TiltLayer>
        <TiltLayer depth={16} className="self-center">
          <Seal className="size-36">
            <p className="text-center leading-none font-semibold">
              <span className="block text-4xl tracking-tight">1st</span>
              <span className="mt-1.5 block text-xs">prize</span>
            </p>
          </Seal>
        </TiltLayer>
        <TiltLayer depth={9}>
          <h3 className="text-xl leading-tight font-semibold tracking-tight text-balance">The agent that writes release notes</h3>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Avatar name="Paige Nash" size="sm" />
            Built by Paige Nash
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t pt-3.5 text-sm">
            {facts.map(({ name, value }) => (
              <div key={name}>
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="mt-0.5 text-base font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </TiltLayer>
      </article>
    </TiltCard>
  );
}
