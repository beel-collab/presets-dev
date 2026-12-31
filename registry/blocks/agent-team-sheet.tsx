import type { AgentTeamData, TeamHelper } from "@/components/presets/agent-team";
import { TeamLogo } from "@/components/presets/agent-team-card";
import { CopyButton } from "@/components/presets/copy-button";
import { Markdown } from "@/components/presets/markdown";

const isHere = ({ state, part }: TeamHelper) => state === "done" && part !== undefined;

/** The result, at the end of the line. It has a place for each helper from the start. */
export function TeamSheet({ team }: { team: AgentTeamData }) {
  const { helpers, title, order, note, state, lead } = team;
  const places = order ? order.flatMap((id) => helpers.find((helper) => helper.id === id) ?? []) : helpers;
  const here = places.filter(isHere);
  return (
    <article aria-label={title}>
      <header className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
        <TeamLogo name={lead?.name ?? "Lead agent"} icon={lead?.icon} className="size-8" />
        <h3 className="font-semibold text-pretty wrap-anywhere">{title}</h3>
        <p role="status" className="ms-auto text-muted-foreground tabular-nums">
          {here.length === places.length ? "Every part is here" : `${here.length} of ${places.length} parts are here`}
        </p>
        {state === "done" && (
          <CopyButton value={here.map(({ part }) => part).join("\n\n")} size="sm" className="pointer-coarse:h-10">
            Copy
          </CopyButton>
        )}
      </header>
      <div className="ms-4 ps-4 pt-3 @lg:ps-7">
        {state === "done" && note && <p className="mb-3 text-pretty wrap-anywhere transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0">{note}</p>}
        <ul className="divide-y rounded-lg border">
          {places.map((helper) => (
            <li key={helper.id} className="px-4 py-3">
              {isHere(helper) ? (
                <div className="transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
                  <h4 className="font-semibold wrap-anywhere">{helper.name}</h4>
                  <Markdown text={helper.part!} className="mt-1 gap-2 text-sm/6" />
                </div>
              ) : (
                <p className="flex justify-between gap-4 text-muted-foreground">
                  <span className="min-w-0 wrap-anywhere">{helper.name}</span>
                  <span className="shrink-0">Not here yet</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
