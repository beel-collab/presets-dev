"use client";

import { useState } from "react";
import { BudgetReport } from "@/components/presets/budget-report";
import type { BudgetArea } from "@/components/presets/budget-report-sums";
import { SegmentedControl } from "@/components/presets/segmented-control";

// Sample content: two years of a small product team. 2025 is over and stayed under the plan. In 2026 nine months are over.
const every = (amount: number) => Array<number>(12).fill(amount);
const monthsOf = (year: string) => Array.from({ length: 12 }, (_, month) => `${year}-${String(month + 1).padStart(2, "0")}`);
const thisYear: BudgetArea[] = [
  {
    name: "People",
    lines: [
      { name: "Engineers", planned: every(14200), spent: [14200, 14200, 14200, 14200, 14650, 14650, 14650, 14650, 14650], note: "One more person for a day each week since May." },
      { name: "Support", planned: every(9800), spent: [9800, 9800, 9800, 9800, 9800, 9800, 9800, 8900, 8900], note: "One person works part time since August." },
    ],
  },
  {
    name: "Security",
    lines: [
      { name: "Outside audits", planned: [0, 0, 18000, 0, 0, 4000, 0, 22000, 0, 0, 6000, 0], spent: [0, 0, 17200, 0, 0, 3900, 0, 21400, 0] },
      { name: "Rewards for found bugs", planned: [0, 8000, 6000, 0, 0, 0, 9000, 7000, 0, 0, 5000, 3000], spent: [0, 7600, 6900, 0, 0, 0, 9400, 6500, 0] },
      { name: "Alert service", planned: every(1100), spent: [1100, 1100, 1100, 1100, 1100, 1100, 1100, 1100, 1100] },
    ],
  },
  {
    name: "Cloud",
    lines: [
      { name: "Servers", planned: [2800, 2800, 2900, 2900, 3000, 3000, 3100, 3100, 3200, 3200, 3300, 3300], spent: [2850, 2760, 2940, 2980, 3050, 3720, 4180, 4150, 4390], note: "Agents build previews day and night since June." },
      { name: "Incidents", planned: every(800), spent: [350, 1200, 400, 900, 0, 650, 6900, 1100, 300], once: true, note: "We moved a full database in one night in July." },
      { name: "Backups", planned: every(1900), spent: [1900, 1900, 1900, 1900, 1900, 1900, 1900, 1900, 1900] },
    ],
  },
  {
    name: "Marketing",
    lines: [
      { name: "Ads", planned: [1500, 1500, 3500, 1500, 1500, 1500, 1500, 3500, 1500, 1500, 3500, 1500], spent: [1450, 1300, 3100, 900, 850, 900, 950, 2400, 900], note: "Fewer ads since April. More people come from the docs." },
      { name: "Meetups", planned: [0, 0, 2500, 0, 0, 0, 0, 2500, 0, 0, 2500, 0], spent: [0, 0, 2650, 0, 0, 0, 0, 2300, 0] },
    ],
  },
  {
    name: "Training",
    lines: [
      { name: "Courses", planned: [2400, 2400, 2400, 2400, 2400, 2400, 0, 0, 2400, 2400, 2400, 2400], spent: [2400, 2400, 2400, 2400, 2400, 2400, 0, 0, 2400] },
      { name: "Books and exams", planned: every(450), spent: [510, 380, 470, 440, 530, 460, 90, 60, 620] },
    ],
  },
];

const lastYear: BudgetArea[] = [
  {
    name: "People",
    lines: [
      { name: "Engineers", planned: every(13400), spent: [13400, 13400, 13400, 13400, 13400, 13400, 11200, 11200, 13400, 13400, 13400, 13400], note: "One person was away in July and August." },
      { name: "Support", planned: every(9400), spent: every(9400) },
    ],
  },
  {
    name: "Security",
    lines: [
      { name: "Outside audits", planned: [0, 0, 16000, 0, 0, 0, 0, 20000, 0, 0, 0, 0], spent: [0, 0, 15800, 0, 0, 0, 0, 19600, 0, 0, 0, 0] },
      { name: "Alert service", planned: every(950), spent: every(950) },
    ],
  },
  {
    name: "Cloud",
    lines: [
      { name: "Servers", planned: every(2700), spent: [2380, 2410, 2460, 2440, 2520, 2550, 2490, 2530, 2610, 2640, 2690, 2760] },
      { name: "Backups", planned: every(1700), spent: every(1700) },
    ],
  },
  {
    name: "Marketing",
    lines: [{ name: "Ads", planned: every(1800), spent: [1700, 1650, 1900, 1750, 1800, 1600, 1500, 1550, 1900, 2100, 3400, 3250], note: "More ads for the launch in November." }],
  },
  {
    name: "Training",
    lines: [{ name: "Courses", planned: every(1500), spent: [1500, 1500, 1500, 1500, 1500, 1500, 0, 0, 1500, 1500, 1500, 1500] }],
  },
];
const years = { "2025": lastYear, "2026": thisYear };
type Year = keyof typeof years;

export default function BudgetReportBasic() {
  const [year, setYear] = useState<Year>("2026");

  return (
    <div className="flex w-full max-w-4xl flex-col items-start gap-4">
      <SegmentedControl aria-label="Year" value={year} onValueChange={setYear} options={(Object.keys(years) as Year[]).map((value) => ({ value, label: value }))} />
      {/* With a key, each year opens the area that is off the most. */}
      <BudgetReport key={year} title={`Product budget ${year}`} months={monthsOf(year)} areas={years[year]} />
    </div>
  );
}
