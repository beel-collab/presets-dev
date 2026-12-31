import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CostCalculator, type CostModel } from "@/components/presets/cost-calculator";
import { getMonthlyCost, roundTo } from "@/components/presets/cost-calculator-sums";
import Basic from "@/registry/examples/cost-calculator/basic";
import One from "@/registry/examples/cost-calculator/one";

const model: CostModel = { id: "a", name: "A", price: { read: 2, write: 10, cached: 0.5 } };
const use = { people: 100, messages: 10, question: 100, answer: 200, reads: 1000 };

test("the examples open", () => {
  render(<Basic />);
  render(<One />);
  expect(screen.getAllByText("a month").length).toBe(2);
});

test("adds up a month: people x messages x days x tokens x price", () => {
  // 30,000 messages. One token for each word: 30M read each time, 3M asked, 6M answered.
  expect(getMonthlyCost(model, use, false, 30, 1)).toEqual({ reads: 60, question: 6, answer: 60, total: 126 });
  expect(getMonthlyCost(model, use, true, 30, 1).reads).toBe(15);
  expect(getMonthlyCost({ ...model, price: { read: 2, write: 10 } }, use, true, 30, 1).reads).toBe(60);
});

test("the rounded parts add up to the rounded total", () => {
  expect(roundTo(414.07, [291.6, 5.83, 116.64])).toEqual([291, 6, 117]);
  expect(roundTo(0, [0, 0, 0])).toEqual([0, 0, 0]);
});

test("a number in the sentence, another model and the saving change the cost", async () => {
  const onChange = vi.fn();
  render(<CostCalculator models={[model, { id: "b", name: "B", price: { read: 4, write: 20, cached: 1 } }]} defaultUse={use} tokensPerWord={1} onChange={onChange} />);
  const people = screen.getByRole("textbox", { name: "People on one day" });
  await userEvent.clear(people);
  await userEvent.type(people, "200{Enter}");
  expect(onChange).toHaveBeenLastCalledWith({ model: "a", use: { ...use, people: 200 }, reuse: false, cost: 252 });
  await userEvent.click(screen.getByRole("radio", { name: /B/ }));
  expect(onChange.mock.lastCall![0].cost).toBe(504);
  await userEvent.click(screen.getByRole("switch"));
  expect(onChange.mock.lastCall![0].cost).toBe(324);
  expect(screen.getByText("This saves $180 a month.")).toBeTruthy();
});

test("nobody uses it: zero, and no broken numbers", () => {
  const { container } = render(<CostCalculator models={[model]} defaultUse={{ ...use, people: 0 }} />);
  expect(container.textContent).toContain("$0");
  expect(container.textContent).not.toMatch(/NaN|∞/);
  fireEvent.keyDown(screen.getByRole("textbox", { name: "People on one day" }), { key: "ArrowUp" });
  expect(container.textContent).toContain("for each person");
});

test("without prices people can fill in the sentence, and nothing is lost", async () => {
  const onChange = vi.fn();
  const onRetry = vi.fn();
  const { rerender } = render(<CostCalculator defaultUse={use} tokensPerWord={1} onChange={onChange} />);
  expect(screen.getByText("Loading the prices")).toBeTruthy();
  const people = screen.getByRole("textbox", { name: "People on one day" });
  await userEvent.clear(people);
  await userEvent.type(people, "200{Enter}");
  expect(onChange).not.toHaveBeenCalled();
  rerender(<CostCalculator failed onRetry={onRetry} defaultUse={use} tokensPerWord={1} />);
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(onRetry).toHaveBeenCalledOnce();
  rerender(<CostCalculator models={[]} defaultUse={use} tokensPerWord={1} />);
  expect(screen.getByText("No models yet")).toBeTruthy();
  rerender(<CostCalculator models={[model]} defaultUse={use} tokensPerWord={1} />);
  expect(screen.getByRole("region", { name: "A in detail" }).textContent).toContain("$252");
});
