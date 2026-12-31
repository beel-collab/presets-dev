import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Roadmap, type RoadmapProps } from "@/components/presets/roadmap";
import type { Plan } from "@/components/presets/roadmap-plan";
import { Toaster } from "@/components/presets/toast";

const permit: Plan = { id: "permit", name: "Permit", group: "Platform", lead: "Owen Adams", start: "2027-03-01", end: "2027-03-05", done: 50, after: [] };
const build: Plan = { ...permit, id: "build", name: "Build", start: "2027-03-06", end: "2027-03-10", after: ["permit"] };
const page = (props: Partial<RoadmapProps>) => (
  <>
    <Roadmap title="Harbor Days" today="2027-03-08" people={["Owen Adams"]} plans={[permit, build]} onSave={async () => {}} {...props} />
    <Toaster />
  </>
);
const openPermit = async () => {
  await userEvent.click(screen.getByRole("button", { name: /^Permit,/ }));
  return screen.findByRole("button", { name: "+ 1 day" });
};

test("saves the plan that moved, and the one it pushes", async () => {
  const onSave = vi.fn(async () => {});
  render(page({ onSave }));
  expect(screen.getByText("1 late.")).toBeTruthy();
  await userEvent.click(await openPermit());
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
  expect(onSave).toHaveBeenCalledWith("permit", { ...permit, start: "2027-03-02", end: "2027-03-06" });
  expect(onSave).toHaveBeenCalledWith("build", { ...build, start: "2027-03-07", end: "2027-03-11" });
});

test("says again that a change is not saved, after an earlier message was closed", async () => {
  const onSave = vi.fn(async () => {}).mockRejectedValueOnce(new Error("no"));
  render(page({ plans: [permit], onSave }));
  const later = await openPermit();
  const messages = () => screen.queryAllByText("Some changes are not saved").length;
  fireEvent.click(later);
  await waitFor(() => expect(messages()).toBeGreaterThan(0));
  fireEvent.click(document.querySelector("[data-slot=toast] [aria-label=Close]")!);
  await waitFor(() => expect(messages()).toBe(0));
  fireEvent.click(later);
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
  onSave.mockRejectedValueOnce(new Error("no"));
  fireEvent.click(later);
  await waitFor(() => expect(messages()).toBeGreaterThan(0));
});

test("without plans it is loading, and then shows them", () => {
  const { container, rerender } = render(page({ plans: undefined }));
  expect(container.querySelector("[aria-busy=true]")).toBeTruthy();
  rerender(page({ plans: undefined, onRetry: () => {} }));
  expect(screen.getByText("The plans did not load")).toBeTruthy();
  rerender(page({}));
  expect(screen.getByRole("button", { name: /^Permit,/ })).toBeTruthy();
});
