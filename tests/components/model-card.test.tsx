import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { ModelCard, type ModelFacts } from "@/components/presets/model-card";
import { compareModels } from "@/components/presets/model-card-facts";
import Alone from "@/registry/examples/model-card/alone";
import Basic from "@/registry/examples/model-card/basic";

const base: ModelFacts = { id: "a", name: "A", goodAt: "Everything.", price: { read: 2, write: 10 }, speed: 100, memory: 400_000 };

test("the examples open", () => {
  render(<Basic />);
  render(<Alone />);
  expect(screen.getAllByText("Medium").length).toBeGreaterThan(1);
});

test("the sentence says the good news first, and is honest about the rest", () => {
  expect(compareModels(base, { ...base, id: "b", name: "B", price: { read: 6, write: 30 }, speed: 50, memory: 1_000_000 })).toBe("It costs 3 times less and answers 2 times as fast, but keeps less in mind.");
  expect(compareModels(base, { ...base, id: "b", name: "B", price: { read: 1, write: 5 } })).toBe("It costs 2 times as much.");
  expect(compareModels(base, { ...base, id: "b", name: "B", price: { read: 1, write: 20 } })).toBe("It costs more to read, but less to write.");
  expect(compareModels(base, { ...base, id: "b", name: "B", speed: 98 })).toMatch(/^It is about the same/);
  expect(compareModels({ ...base, price: undefined }, { ...base, id: "b", name: "B", price: { read: 0, write: 0 } })).toMatch(/^It is about the same/);
});

test("people choose what it stands next to, never the model itself", async () => {
  const onAgainstChange = vi.fn();
  render(<ModelCard model={base} others={[base, { ...base, id: "b", name: "B" }, { ...base, id: "c", name: "C", speed: undefined }]} onAgainstChange={onAgainstChange} />);
  await userEvent.click(screen.getByRole("combobox"));
  expect(screen.getAllByRole("option").length).toBe(2);
  await userEvent.click(screen.getByRole("option", { name: /^C/ }));
  expect(onAgainstChange).toHaveBeenCalledExactlyOnceWith("c");
  expect(screen.getByText("Not known")).toBeTruthy();
});

test("ref and own props reach the card, and unknown numbers are left out", () => {
  const ref = createRef<HTMLDivElement>();
  render(<ModelCard ref={ref} data-mine="yes" model={{ id: "x", name: "X", goodAt: "Little." }} />);
  expect(ref.current?.dataset.mine).toBe("yes");
  expect(screen.queryByText("Speed")).toBeNull();
});

test("the slider shows the bill of a month, and tests stand next to those of the other model", async () => {
  const results = (solved: number) => [{ name: "Fix a bug", solved, of: 50 }];
  const other = { ...base, id: "b", name: "B", price: { read: 6, write: 30 }, results: results(41) };
  const { rerender } = render(<ModelCard model={{ ...base, results: results(33) }} others={[other]} usage={{ read: 1000, write: 200, messages: 10_000 }} />);
  expect(screen.getByText("$40")).toBeTruthy();
  expect(screen.getByText("$120")).toBeTruthy();
  expect(screen.getByText("33 of 50")).toBeTruthy();
  expect(screen.getByText("41 of 50")).toBeTruthy();
  screen.getByRole("slider").focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByText("$44")).toBeTruthy();
  rerender(<ModelCard model={base} others={[other]} />);
  expect(screen.queryByRole("slider")).toBeNull();
  expect(screen.queryByText("Test results")).toBeNull();
});
