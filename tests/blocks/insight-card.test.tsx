import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { InsightCard } from "@/components/presets/insight-card";
import type { InsightRow, InsightView } from "@/components/presets/insight-card-parts";

const row = (day: string, count: number, amount: number): InsightRow => ({ by: { day }, count, amount });
const rows = [row("Mon", 100, 2000), row("Tue", 100, 500), row("Wed", 100, 700)];
const views: InsightView[] = [
  { id: "day", question: "What stands out?", chart: "Minutes by day", by: "day", value: "average", finding: "highest", text: "On {bar} it takes {value} minutes, on others {rest}.", otherwise: "No day stands out. {bar} takes {value}.", restName: "Others" },
];
const usual = { title: "Answers", period: "in December", units: { count: "messages", amount: "minutes" } };
const sentence = () => document.querySelector("p[tabindex='-1']")?.textContent;

test("writes the sentence from the rows, and again without a bar that is left out", async () => {
  render(<InsightCard {...usual} rows={rows} views={views} />);
  expect(sentence()).toContain("On Mon it takes 20");
  await userEvent.click(screen.getByRole("button", { name: /Mon/ }));
  expect(sentence()).toContain("Wed");
});

test("without numbers it shows gray shapes, and an empty list says there is nothing", () => {
  const { rerender } = render(<InsightCard {...usual} />);
  expect(screen.getByText("Reading the numbers")).toBeTruthy();
  rerender(<InsightCard {...usual} rows={[]} views={views} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
  rerender(<InsightCard {...usual} onRetry={() => {}} />);
  expect(screen.getByText("The finding could not be loaded")).toBeTruthy();
});

test("the numbers decide what is a reason, and a press opens its chart", async () => {
  const count: InsightView = { id: "count", question: "More messages?", chart: "Messages by day", by: "day", value: "count", finding: "highest", text: "{bar} brings {times} times as many messages.", otherwise: "Every day brings as many messages.", restName: "Others" };
  const why = [{ ...views[0], why: ["count", "gone"] }, count];
  const { rerender } = render(<InsightCard {...usual} rows={rows} views={why} />);
  expect(screen.getByText("Not the reason")).toBeTruthy();
  expect(screen.queryByText("Why")).toBeNull();
  rerender(<InsightCard {...usual} rows={[row("Mon", 300, 6000), rows[1], rows[2]]} views={why} />);
  expect(screen.getByText("Why")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: /Mon brings 3 times as many messages/ }));
  expect(sentence()).toContain("Mon brings 3");
  expect(screen.getByText("Messages by day")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "What stands out?" }));
  expect(sentence()).toContain("On Mon it takes 20");
});
