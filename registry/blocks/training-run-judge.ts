export interface TrainingPoint {
  step: number;
  /** The loss on the examples it learns from. null when it was no number any more. */
  train: number | null;
  /** The loss on examples it has not seen. Only for the steps where this was measured. */
  check?: number;
}

export type Verdict = "early" | "better" | "flat" | "worse" | "broken";

const checksOf = (points: TrainingPoint[]) => points.filter((point): point is TrainingPoint & { check: number } => Number.isFinite(point.check));

/** Whether more training helps. It looks at the examples the model has not seen, because the others nearly always get better. */
export function judge(points: TrainingPoint[]): { verdict: Verdict; best?: number } {
  const first = points.find(({ train }) => train !== null)?.train;
  const last = points.at(-1);
  if (last && (last.train === null || (first && last.train > first * 1.5))) return { verdict: "broken", best: bestOf(points)?.step };
  const checks = checksOf(points);
  const best = bestOf(points);
  if (!best || checks.length < 4) return { verdict: "early", best: best?.step };
  const since = checks.length - 1 - checks.indexOf(best);
  const now = checks[checks.length - 1].check;
  if (since >= 2 && now > best.check * 1.02) return { verdict: "worse", best: best.step };
  // Three checks together have to bring at least one percent.
  if (checks[checks.length - 4].check - Math.min(...checks.slice(-3).map(({ check }) => check)) < checks[checks.length - 4].check * 0.01) return { verdict: "flat", best: best.step };
  return { verdict: "better", best: best.step };
}

function bestOf(points: TrainingPoint[]) {
  const checks = checksOf(points);
  return checks.length ? checks.reduce((best, point) => (point.check < best.check ? point : best)) : undefined;
}

/** The saved version that was best on examples it has not seen. Without such numbers, the newest one. */
export function findBestSave(points: TrainingPoint[], saves: number[]) {
  const checks = checksOf(points);
  let best: { step: number; check: number } | undefined;
  for (const step of saves) {
    const at = checks.findLast((point) => point.step <= step);
    if (at && (!best || at.check < best.check)) best = { step, check: at.check };
  }
  return best?.step ?? (saves.length ? Math.max(...saves) : undefined);
}

/** Fewer points for the same line. Every check stays. */
export function thin(points: TrainingPoint[], most = 240) {
  const every = Math.ceil(points.length / most);
  return points.filter(({ check }, index) => index % every === 0 || check !== undefined || index === points.length - 1);
}
