import type { BarChartRaceSeries } from "@/components/presets/bar-chart-race";

// Sample numbers: the projects on a platform by their main language, in thousands.
export const years = ["2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"];

export const projects: BarChartRaceSeries[] = [
  { name: "JavaScript", values: [410, 468, 530, 602, 688, 742, 781, 806, 818, 824, 829] },
  { name: "PHP", values: [372, 398, 421, 437, 446, 451, 449, 444, 438, 431, 426] },
  { name: "Java", values: [298, 316, 335, 351, 366, 379, 390, 398, 405, 411, 416] },
  { name: "Ruby", values: [214, 226, 236, 243, 247, 246, 241, 236, 231, 227, 224] },
  { name: "TypeScript", values: [28, 47, 96, 178, 302, 441, 586, 724, 861, 998, 1142] },
  { name: "Python", values: [131, 158, 196, 249, 322, 408, 497, 592, 704, 846, 1003] },
  { name: "Go", values: [52, 66, 84, 107, 133, 161, 190, 221, 252, 284, 317] },
  { name: "C#", values: [118, 137, 159, 178, 198, 214, 229, 243, 256, 268, 279] },
  { name: "Rust", values: [null, null, 14, 27, 45, 70, 103, 146, 201, 268, 341] },
  { name: "Swift", values: [96, 104, 113, 121, 128, 134, 139, 143, 147, 150, 153] },
];
