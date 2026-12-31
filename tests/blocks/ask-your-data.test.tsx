import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type AskData, AskYourData, type DataAnswer } from "@/components/presets/ask-your-data";
import Basic from "@/registry/examples/ask-your-data/basic";
import Start from "@/registry/examples/ask-your-data/start";

const answer = (text: string): DataAnswer => ({
  text,
  result: { title: "Sales by day", columns: [{ name: "Day" }, { name: "Sales" }], rows: [["Mon", 3], ["Tue", null]] },
  choices: [{ id: "time", label: "Time", value: "This week", options: ["This week", "This year"] }],
  more: ["And last year?"],
});
const old = { question: "Which day is best?", answer: answer("Monday is best.") };
const heading = () => screen.getByRole("heading").textContent;

test("a changed choice asks the same question again, and a failure keeps the old numbers", async () => {
  const ask = vi.fn<AskData>().mockRejectedValueOnce(new Error("no")).mockResolvedValue(answer("Tuesday is best."));
  render(<AskYourData ask={ask} about="sales" defaultAnswers={[old]} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Time" }));
  await userEvent.click(await screen.findByRole("option", { name: "This year" }));
  expect(ask).toHaveBeenCalledWith(expect.objectContaining({ question: "Which day is best?", choices: { time: "This year" } }));
  expect(await screen.findByText(/These are still the old numbers/)).toBeTruthy();
  expect(screen.getAllByText("Monday is best.").length).toBeGreaterThan(0);
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect((await screen.findAllByText("Tuesday is best.")).length).toBeGreaterThan(0);
  expect(ask.mock.lastCall![0].choices).toEqual({ time: "This year" });
});

test("a stopped change goes back to what the numbers show", async () => {
  render(<AskYourData ask={() => new Promise(() => {})} about="sales" defaultAnswers={[old]} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Time" }));
  await userEvent.click(await screen.findByRole("option", { name: "This year" }));
  expect(screen.getByRole("combobox", { name: "Time" }).textContent).toContain("This year");
  await userEvent.click(screen.getByRole("button", { name: "Stop" }));
  expect(screen.getByRole("combobox", { name: "Time" }).textContent).toContain("This week");
});

test("follow-up questions know the ones before, and people can go back", async () => {
  const ask = vi.fn<AskData>().mockResolvedValue(answer("It was worse."));
  render(<AskYourData ask={ask} about="sales" defaultAnswers={[old]} />);
  await userEvent.click(screen.getByRole("button", { name: "And last year?" }));
  expect(ask).toHaveBeenCalledWith(expect.objectContaining({ question: "And last year?", history: ["Which day is best?"], choices: {} }));
  expect(heading()).toBe("And last year?");
  await userEvent.click(screen.getByRole("button", { name: "Question before" }));
  expect(heading()).toBe("Which day is best?");
});

test("shows the numbers as a table, and says when one is missing", async () => {
  render(<AskYourData ask={vi.fn()} about="sales" defaultAnswers={[old]} />);
  await userEvent.click(screen.getByRole("radio", { name: "Table" }));
  expect(screen.getByRole("table", { name: "Sales by day" }).textContent).toContain("TueNo number");
});

test("the examples open", () => {
  render(<><Basic /><Start /></>);
  expect(screen.getAllByText(/Tuesday brings the most sign-ups, 399/).length).toBeGreaterThan(0);
});
