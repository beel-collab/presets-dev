import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ExpandableCard } from "@/components/presets/expandable-card";
import Address from "@/registry/examples/expandable-card/address";
import Basic from "@/registry/examples/expandable-card/basic";

test("Esc and the back button both close it, and the focus returns to the card", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<ExpandableCard title="One oak" onOpenChange={change}>Story</ExpandableCard>);
  const card = screen.getByRole("button", { name: "One oak" });
  await user.click(card);
  expect(await screen.findByRole("dialog", { name: "One oak" })).toBeTruthy();
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(document.activeElement).toBe(card));

  await user.click(card);
  await screen.findByRole("dialog");
  act(() => history.back());
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(change.mock.calls).toEqual([[true], [false], [true], [false]]);
});

test("the address of the story is there while it is open", async () => {
  const user = userEvent.setup();
  render(<Address />);
  await user.click(screen.getByRole("link", { name: "Drafts can be shared" }));
  expect(location.hash).toBe("#shared-drafts");
  await user.click(await screen.findByRole("button", { name: "Close" }));
  await waitFor(() => expect(location.hash).toBe(""));
});

test("the first example renders", () => {
  render(<Basic />);
  expect(screen.getAllByRole("article")).toHaveLength(4);
});
