import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { CancelPlan, type PlanToCancel } from "@/components/presets/cancel-plan";

const plan: PlanToCancel = { name: "Studio", price: 2400, period: "month", paidUntil: "2027-01-09", deletedOn: "2027-04-09", pausedUntil: "2027-04-09", copyHref: "#copy", afterEnd: "Your 7 maps go offline.", deletes: "12 maps" };
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

test("cancels, and says so only after the server did", async () => {
  let finish = () => {};
  const onStop = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<CancelPlan backHref="/billing" plan={plan} onStop={onStop} onStartAgain={vi.fn()} />);
  expect(screen.getByText("We delete your 12 maps")).toBeTruthy();
  await press("Cancel plan");
  expect(onStop).toHaveBeenCalledExactlyOnceWith("cancel");
  expect(screen.queryByText("Your plan is cancelled")).toBeNull();
  finish();
  expect(await screen.findByText("Your plan is cancelled")).toBeTruthy();
  // Nobody would read the answer.
  expect(screen.queryByText("Why did you cancel?")).toBeNull();
});

test("says when it did not work", async () => {
  render(<CancelPlan backHref="/billing" plan={plan} onStop={() => { throw new Error("no"); }} onStartAgain={vi.fn()} />);
  await press("Cancel plan");
  expect(await screen.findByText(/Your plan is as it was before/)).toBeTruthy();
  expect(screen.getByText("Cancel your plan")).toBeTruthy();
});

test("knows what people chose before, also when that comes after loading", async () => {
  const { rerender } = render(<CancelPlan backHref="/billing" onStop={vi.fn()} onStartAgain={vi.fn()} />);
  expect(screen.getByText("Loading your plan")).toBeTruthy();
  rerender(<CancelPlan backHref="/billing" plan={plan} stopped="pause" onStop={vi.fn()} onStartAgain={vi.fn()} />);
  expect(screen.getByText("Your plan is paused")).toBeTruthy();
});

test("a reason that did not arrive gets no thank you", async () => {
  render(<CancelPlan backHref="/billing" plan={plan} stopped="cancel" onStop={vi.fn()} onStartAgain={vi.fn()} onReason={() => Promise.reject(new Error("no"))} />);
  await press("Too expensive");
  expect(await screen.findByText(/We did not get your answer/)).toBeTruthy();
});
