import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, expect, test } from "vitest";
import Basic from "@/registry/examples/product-tour/basic";
import Far from "@/registry/examples/product-tour/far";

beforeAll(() => {
  Element.prototype.getClientRects = () => [new DOMRect(0, 0, 10, 10)] as never;
  document.elementFromPoint = () => null;
  // jsdom does not have it.
  globalThis.DOMRect ??= class { constructor(public x: number, public y: number, public width: number, public height: number) {} } as never;
});

test("it can be left with Esc, goes on at the same step, and starts over after the end", async () => {
  const user = userEvent.setup();
  render(<Basic />);
  await user.click(screen.getByRole("button", { name: "Show me around" }));
  await screen.findByRole("dialog", { name: "All your pages" });
  await user.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByRole("dialog", { name: "Live or not" });
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await user.click(screen.getByRole("button", { name: "Continue the tour" }));
  await screen.findByRole("dialog", { name: "Live or not" });
  expect(screen.getByText("2 of 4")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await screen.findByText("3 of 4");
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.click(await screen.findByRole("button", { name: "Done" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.getByRole("button", { name: "Show me around" })).toBeTruthy();
});

test("a missing part is skipped in both directions and not counted", async () => {
  const user = userEvent.setup();
  render(<Far />);
  await user.click(screen.getByRole("button", { name: "What can I set here?" }));
  await screen.findByText("1 of 3");
  // The keys work from the moment the focus is in the card.
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" })));
  await user.keyboard("{ArrowRight}");
  await screen.findByRole("dialog", { name: "Reviews come by themselves" });
  expect(screen.getByText("2 of 3")).toBeTruthy();
  await user.keyboard("{ArrowLeft}");
  await screen.findByRole("dialog", { name: "Everybody sees it first" });
});

test("when a part goes away, the tour goes on with the next one", async () => {
  const user = userEvent.setup();
  render(<Far />);
  await user.click(screen.getByRole("button", { name: "What can I set here?" }));
  await screen.findByText("1 of 3");
  document.querySelector("[data-setting=previews]")!.removeAttribute("data-setting");
  document.querySelector("li")!.remove();
  await screen.findByRole("dialog", { name: "Reviews come by themselves" });
});
