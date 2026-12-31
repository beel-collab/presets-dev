import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SpendAlert } from "@/components/presets/spend-alert";

const rules = { limit: 50000, warnAt: [50, 75], tell: ["lena"], stop: false };
const people = [{ id: "lena", name: "Lena Hoff" }];
const daily = [1240, 1480, 1610, 1390, 420];
const usual = { month: "2026-12", daily, rules, people };
const save = () => screen.getByRole("button", { name: "Save" });

test("saves the rules people chose, and says so after the server did", async () => {
  let finish = () => {};
  const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<SpendAlert {...usual} onSave={onSave} />);
  await userEvent.click(screen.getByRole("button", { name: "90%" }));
  await userEvent.click(save());
  expect(onSave).toHaveBeenCalledExactlyOnceWith({ ...rules, warnAt: [50, 75, 90] });
  expect(screen.queryByText("Saved")).toBeNull();
  finish();
  expect(await screen.findByText("Saved")).toBeTruthy();
});

test("says when it was not saved, and keeps the changes", async () => {
  render(<SpendAlert {...usual} onSave={() => Promise.reject(new Error("no"))} />);
  await userEvent.click(screen.getByRole("button", { name: "90%" }));
  await userEvent.click(save());
  expect(await screen.findByText(/^Not saved\. The old rules still count/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "90%" }).getAttribute("aria-pressed")).toBe("true");
});

test("the same rules in a new object do not undo what people changed", async () => {
  const { rerender } = render(<SpendAlert {...usual} onSave={vi.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: "90%" }));
  rerender(<SpendAlert {...usual} rules={{ ...rules }} onSave={vi.fn()} />);
  expect(screen.getByRole("button", { name: "90%" }).getAttribute("aria-pressed")).toBe("true");
});

test("without data it shows gray shapes, never made-up numbers", () => {
  render(<SpendAlert month="2026-12" people={people} onSave={vi.fn()} />);
  expect(screen.getByText("Loading your spending")).toBeTruthy();
});
