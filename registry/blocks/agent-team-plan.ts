import type { TeamHelper } from "@/components/presets/agent-team";

/** Puts each helper below the ones it waits for. Helpers in one stage can work at the same time. */
export function stagesOf(helpers: TeamHelper[]) {
  const byId = new Map(helpers.map((helper) => [helper.id, helper]));
  const depths = new Map<string, number>();
  function depthOf(id: string, seen: string[] = []): number {
    const helper = byId.get(id);
    // Two helpers that wait for each other would never end.
    if (!helper || seen.includes(id)) return -1;
    const known = depths.get(id);
    if (known !== undefined) return known;
    const depth = Math.max(-1, ...(helper.needs ?? []).map((need) => depthOf(need, [...seen, id]))) + 1;
    depths.set(id, depth);
    return depth;
  }
  const stages: TeamHelper[][] = [];
  for (const helper of helpers) (stages[depthOf(helper.id)] ??= []).push(helper);
  return stages.filter(Boolean);
}

/** "Cause, Load test and Fix" */
export function nameList(names: string[], locale: string) {
  return new Intl.ListFormat(locale).format(names);
}
