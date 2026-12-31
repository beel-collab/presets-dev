import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Goals } from "@/components/presets/goals";
import type { Goal } from "@/components/presets/goals-math";

const goal: Goal = { id: "bikes", name: "Repair 10 bikes", owner: "Sam Ortiz", starts: "2026-12-01", ends: "2026-12-31", from: 0, to: 10, unit: "bikes", updates: [{ id: "one", date: "2026-12-10", value: 2 }] };
const usual = { title: "Goals of this month", goals: [goal], today: "2026-12-23" };
const note = () => screen.getByRole<HTMLInputElement>("textbox", { name: /^Note/ });
const rows = () => screen.getByRole("list", { name: "Updates" }).children.length;

async function write(text = "Two more") {
  await userEvent.type(note(), text);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
}

test("saves what people typed, and says so after the server did", async () => {
  let finish = () => {};
  const onUpdate = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<Goals {...usual} onUpdate={onUpdate} />);
  await write();
  expect(onUpdate).toHaveBeenCalledExactlyOnceWith("bikes", expect.objectContaining({ value: 2, note: "Two more", date: "2026-12-23" }));
  expect(screen.queryByText("Saved.")).toBeNull();
  finish();
  expect(await screen.findByText("Saved.")).toBeTruthy();
  // Nobody said how to take it back.
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
});

test("says when it was not saved, and keeps the note", async () => {
  render(<Goals {...usual} onUpdate={() => { throw new Error("no"); }} />);
  await write();
  expect(await screen.findByText("This was not saved. Try again.")).toBeTruthy();
  expect(note().value).toBe("Two more");
});

test("new goals from the server show up, and a saved update is there only once", async () => {
  const more = (updates: Goal["updates"]) => [{ ...goal, updates: [...goal.updates, ...updates] }];
  const page = (goals: Goal[]) => <Goals {...usual} goals={goals} onUpdate={onUpdate} />;
  const onUpdate = vi.fn(async (_: string, update: Goal["updates"][number]) => view.rerender(page(more([{ ...update, id: "from-server" }]))));
  const view = render(page([goal]));
  await write();
  await waitFor(() => expect(screen.getByText("Saved.")).toBeTruthy());
  // Only the newest update shows at first. The older ones are one press away.
  expect(rows()).toBe(1);
  await userEvent.click(screen.getByRole("button", { name: "Show all 2" }));
  expect(rows()).toBe(2);
  view.rerender(page([{ ...goal, name: "Repair 12 bikes" }]));
  expect(screen.getByText("Repair 12 bikes")).toBeTruthy();
});

test("without goals it shows gray shapes", () => {
  render(<Goals {...usual} goals={undefined} onUpdate={vi.fn()} />);
  expect(screen.getByText("Loading goals")).toBeTruthy();
});
