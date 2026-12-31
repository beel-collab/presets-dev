import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TrialBanner } from "@/components/presets/trial-banner";

// jsdom moves nothing, so every movement is over at once.
Element.prototype.animate = () => {
  const animation = { onfinish: null as (() => void) | null, cancel() {}, reverse() {}, pause() {}, play() {} };
  queueMicrotask(() => act(() => animation.onfinish?.()));
  return animation as unknown as Animation;
};

const usual = { trial: { start: "2026-12-16", end: "2026-12-29", deletedOn: "2027-02-27" }, today: "2026-12-23", copyHref: "/copy", planHref: "/plans" };

test("says the days that are left, and tells you the stage when people close it", async () => {
  const onClose = vi.fn();
  render(<TrialBanner {...usual} onClose={onClose} />);
  expect(screen.getByText("7 days left in your trial")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Close until the last days" }));
  expect(onClose).toHaveBeenCalledExactlyOnceWith("early");
});

test("stays closed when the saved stage comes later, and comes back in the next one", async () => {
  const { rerender } = render(<TrialBanner {...usual} />);
  rerender(<TrialBanner {...usual} closedIn="early" />);
  await vi.waitFor(() => expect(screen.queryByRole("region", { name: "Trial" })).toBeNull());
  rerender(<TrialBanner {...usual} closedIn="early" today="2026-12-28" />);
  expect(screen.getByText("2 days left in your trial")).toBeTruthy();
});

test("the card shows every step, and the note only the days", () => {
  const { rerender } = render(<TrialBanner {...usual} layout="card" things="projects" />);
  expect(screen.getByText("We delete your projects")).toBeTruthy();
  expect(screen.getAllByRole("listitem").findIndex((item) => item.getAttribute("aria-current") === "step")).toBe(0);
  rerender(<TrialBanner {...usual} layout="note" things="projects" today="2026-12-30" />);
  expect(screen.queryByRole("listitem")).toBeNull();
  expect(screen.getByRole("status").textContent).toContain("Your projects are still here");
});

test("closing the note says its stage", async () => {
  const onClose = vi.fn();
  render(<TrialBanner {...usual} layout="note" onClose={onClose} />);
  await userEvent.click(screen.getByRole("button", { name: "Close until the last days" }));
  expect(onClose).toHaveBeenCalledExactlyOnceWith("early");
});

test("takes days with a time in them, as a server often sends them", () => {
  render(<TrialBanner {...usual} trial={{ start: "2026-12-16T00:00:00Z", end: "2026-12-29T00:00:00Z", deletedOn: "2027-02-27T00:00:00Z" }} />);
  expect(screen.getByText("7 days left in your trial")).toBeTruthy();
});
