import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { PullToRefresh } from "@/components/presets/pull-to-refresh";
import Basic from "@/registry/examples/pull-to-refresh/basic";
import Failure from "@/registry/examples/pull-to-refresh/failure";

function pull(box: Element, distance: number) {
  const touches = (y: number) => ({ touches: [{ clientX: 100, clientY: y }], cancelable: true });
  fireEvent.touchStart(box, touches(100));
  fireEvent.touchMove(box, touches(100 + distance / 2));
  fireEvent.touchMove(box, touches(100 + distance));
  fireEvent.touchEnd(box);
}

test("a long pull refreshes, a short one, an upward one and one from the middle do not", () => {
  const refresh = vi.fn(() => new Promise<void>(() => {}));
  render(<PullToRefresh title="Orders" onRefresh={refresh}>List</PullToRefresh>);
  const box = screen.getByRole("group", { name: "Orders" });
  pull(box, 60);
  pull(box, -200);
  box.scrollTop = 40;
  pull(box, 200);
  expect(refresh).not.toHaveBeenCalled();
  box.scrollTop = 0;
  pull(box, 200);
  pull(box, 200);
  expect(refresh).toHaveBeenCalledTimes(1);
});

test("the button loads new things and says how many", async () => {
  render(<Basic />);
  await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("2 new payments"), { timeout: 3000 });
  expect(screen.getAllByRole("listitem")[0].textContent).toContain("Shaw Health");
});

test("a failure is said, keeps the list, and the next try clears it", async () => {
  render(<Failure />);
  await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("No connection"), { timeout: 3000 });
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Nothing has changed"), { timeout: 3000 });
});
