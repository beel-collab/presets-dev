import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { BottomSheet, BottomSheetBody, BottomSheetHeader } from "@/components/presets/bottom-sheet";
import Basic from "@/registry/examples/bottom-sheet/basic";
import Player from "@/registry/examples/bottom-sheet/player";

function show(onHeightChange = vi.fn()) {
  render(
    <BottomSheet aria-label="Places" onHeightChange={onHeightChange}>
      <BottomSheetHeader>
        <h2>Places</h2>
        <button type="button">Filter</button>
      </BottomSheetHeader>
      <BottomSheetBody data-testid="body">List</BottomSheetBody>
    </BottomSheet>,
  );
  return onHeightChange;
}

test("the handle goes up step by step, then back to the lowest", async () => {
  const user = userEvent.setup();
  const change = show();
  await user.click(screen.getByRole("button", { name: "Show more" }));
  await user.click(screen.getByRole("button", { name: "Show more" }));
  await user.click(screen.getByRole("button", { name: "Show less" }));
  expect(change.mock.calls).toEqual([[0.5], [0.92], ["header"]]);
});

test("arrow keys stop at both ends", async () => {
  const user = userEvent.setup();
  const change = show();
  screen.getByRole("button", { name: "Show more" }).focus();
  await user.keyboard("{ArrowDown}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowDown}");
  expect(change.mock.calls).toEqual([[0.5], [0.92], [0.5]]);
});

test("a press on the low header opens it, a press on a button in it does not", async () => {
  const user = userEvent.setup();
  const change = show();
  expect(screen.getByTestId("body").className).toContain("invisible");
  await user.click(screen.getByRole("button", { name: "Filter" }));
  expect(change).not.toHaveBeenCalled();
  await user.click(screen.getByRole("heading"));
  expect(change).toHaveBeenCalledWith(0.5);
  expect(screen.getByTestId("body").className).not.toContain("invisible");
});

test("the examples render", () => {
  render(<Basic />);
  render(<Player />);
  expect(screen.getByRole("region", { name: "Player" })).toBeTruthy();
});
