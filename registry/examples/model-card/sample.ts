import type { ModelFacts } from "@/components/presets/model-card";

const tests = (code: number, help: number, tables: number) => [
  { name: "Fix a bug", hint: "in a real code base", solved: code, of: 100 },
  { name: "Answer support", hint: "with the help pages", solved: help, of: 100 },
  { name: "Read tables", hint: "from PDF files", solved: tables, of: 100 },
];

// Sample content. The numbers are made up, so read the real ones from the people who make your models.
export const models: ModelFacts[] = [
  { id: "medium", name: "Medium", maker: "Presets", goodAt: "Everyday questions, long emails and careful writing in twenty languages.", can: ["Reads pictures", "Uses tools", "Thinks longer"], price: { read: 2, write: 10 }, speed: 92, memory: 400_000, results: tests(71, 88, 93) },
  { id: "large", name: "Large", maker: "Presets", goodAt: "Hard problems, long plans and code.", can: ["Reads pictures", "Uses tools", "Thinks longer"], price: { read: 6, write: 30 }, speed: 38, memory: 1_000_000, results: tests(84, 94, 96) },
  { id: "small", name: "Small", maker: "Presets", goodAt: "Short answers, sorting and tagging.", can: ["Uses tools"], price: { read: 0.25, write: 1.25 }, speed: 210, memory: 128_000, results: tests(39, 76, 81) },
];
