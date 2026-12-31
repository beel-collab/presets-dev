import type { Stat } from "@/components/presets/stats-band";

export const stats: Stat[] = [
  {
    value: 98,
    suffix: "%",
    label: "of deployments work the first time",
    proof: "The other 2 of 100 never reached a live site.",
    picture: { type: "dots" },
  },
  {
    value: 68,
    suffix: " sec",
    label: "from your push to the live site",
    proof: "Half of all deployments are faster.",
    // Of 100 deployments, how many took up to 15 seconds, up to 30, and so on.
    picture: { type: "columns", counts: [2, 7, 13, 19, 17, 14, 10, 7, 5, 3, 2, 1], step: 15 },
  },
  {
    value: 340,
    suffix: "K",
    label: "deployments in a week",
    proof: "It was 12K a week, six years ago.",
    picture: { type: "line", values: [12, 31, 58, 96, 170, 251, 340] },
  },
  {
    value: 4.8,
    decimals: 1,
    label: "out of 5 for our support",
    proof: "The average of 61,204 ratings.",
    picture: { type: "bars", shares: [87, 9, 2, 1, 1], names: ["5", "4", "3", "2", "1"] },
  },
];
