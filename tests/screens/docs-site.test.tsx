import { act, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { DocsSite } from "@/components/presets/docs-site";
import type { DocsPage } from "@/components/presets/docs-site-types";

const pages: DocsPage[] = [
  { id: "start", group: "Start", name: "Quickstart", title: "Send your first email", intro: "It takes five minutes.", parts: [{ title: "Install it", text: "Add it." }] },
  { id: "keys", group: "Start", name: "Keys", title: "Keys", intro: "They say who you are.", parts: [{ title: "Change a key", text: "Make a new one." }] },
];

function goTo(hash: string) {
  act(() => {
    history.replaceState(null, "", hash);
    dispatchEvent(new HashChangeEvent("hashchange"));
  });
}
afterEach(() => history.replaceState(null, "", "/"));

test("shows the product and the pages it gets, and marks the one in the address", () => {
  render(<DocsSite product="Larkbell" pages={pages} />);
  expect(screen.getByText("Larkbell")).toBeTruthy();
  const list = within(screen.getAllByRole("navigation", { name: "All pages" })[0]);
  expect(list.getByRole("link", { name: "Quickstart" }).getAttribute("aria-current")).toBe("page");
  goTo("#keys-change-a-key");
  expect(list.getByRole("link", { name: "Keys" }).getAttribute("aria-current")).toBe("page");
  expect(screen.queryByRole("link", { name: "Dashboard" })).toBeNull();
});

test("a broken address shows the first page and does not crash", () => {
  render(<DocsSite product="Larkbell" pages={pages} />);
  goTo("#100%");
  expect(screen.getAllByRole("link", { name: "Quickstart" })[0].getAttribute("aria-current")).toBe("page");
});

test("without pages it says so", () => {
  render(<DocsSite product="Larkbell" pages={[]} />);
  expect(screen.getByText("Nothing is written yet.")).toBeTruthy();
});
