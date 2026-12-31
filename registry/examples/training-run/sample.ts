import type { TrainingPoint, TrainingRunData } from "@/components/presets/training-run";

/** A made-up curve. The wobble is always the same, so the server and the browser agree. */
function curve(to: number, turn: number, shootsUpFrom = Infinity): TrainingPoint[] {
  return Array.from({ length: to / 20 + 1 }, (_, index) => {
    const step = index * 20;
    const wobble = (Math.sin(index * 2.7) + Math.sin(index * 5.3)) * 0.035;
    const down = 0.42 + 1.75 * Math.exp(-step / 380);
    const up = step > shootsUpFrom ? ((step - shootsUpFrom) / 40) ** 2 * 0.35 : 0;
    const check = 0.62 + 1.55 * Math.exp(-step / 330) + Math.max(step - turn, 0) * 0.00042 + up * 0.8;
    return { step, train: Number((down + wobble + up).toFixed(3)), check: step % 100 === 0 ? Number(check.toFixed(3)) : undefined };
  });
}

const about = "Learns how your team answers, from 48,210 support emails, on top of Presets Medium";

export const running: TrainingRunData = { name: "Support answers, third try", about, state: "running", points: curve(1440, 850), steps: 2400, saves: [300, 600, 900, 1200], seconds: 4380, cost: 21.9 };

export const failed: TrainingRunData = {
  name: "Support answers, second try",
  about,
  state: "failed",
  points: curve(880, 2000, 760),
  steps: 2400,
  saves: [300, 600],
  seconds: 2610,
  cost: 13.05,
  problem: "The numbers got too large to count with. A smaller learning rate helps: try half of it.",
};
