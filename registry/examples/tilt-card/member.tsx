import { TiltCard, TiltLayer } from "@/components/presets/tilt-card";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { Seal } from "./seal";

export default function TiltCardMember() {
  return (
    <TiltCard tilt={10} className="max-w-96 rounded-2xl">
      <div className="flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-2xl bg-neutral-900 p-5 dark:bg-neutral-700 text-white sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <TiltLayer depth={3}>
            <p className="text-sm text-white/70">Presets certificate</p>
            <h3 className="mt-1 text-xl leading-tight font-semibold tracking-tight">Agent developer</h3>
          </TiltLayer>
          <TiltLayer depth={8} className="[--primary-foreground:#fff] [--primary:#171716]">
            <Seal className="size-16 sm:size-20">
              <PresetsLogo className="size-8 opacity-85 sm:size-10" />
            </Seal>
          </TiltLayer>
        </div>
        <dl className="grid grid-cols-[1fr_auto_auto] gap-x-6 text-sm">
          {[
            ["Holder", "Mira Solberg"],
            ["Since", "May 2026"],
            ["Number", "4471 082"],
          ].map(([name, value]) => (
            <div key={name} className="min-w-0">
              <dt className="text-xs text-white/70">{name}</dt>
              <dd className="mt-0.5 truncate font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </TiltCard>
  );
}
