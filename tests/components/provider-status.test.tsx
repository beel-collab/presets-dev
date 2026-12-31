import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ProviderStatus } from "@/components/presets/provider-status";
import AllWell from "@/registry/examples/provider-status/all-well";
import Basic from "@/registry/examples/provider-status/basic";

test("the heading counts the problems, and the one that is down is open", () => {
  render(<Basic />);
  expect(screen.getByRole("heading", { name: "2 of 5 have a problem" })).toBeTruthy();
  expect(screen.getByText("Our own server does not answer")).toBeTruthy();
  const slow = screen.getByRole("button", { name: /Speech server/ });
  expect(slow.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(slow);
  expect(screen.getByText("Answers start late")).toBeTruthy();
});

test("only a row with a problem can be opened", () => {
  render(<AllWell />);
  expect(screen.getByRole("heading", { name: "All 3 work" })).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});

test("numbers are honest: nearly all is not all, and long waits are in seconds", () => {
  render(<ProviderStatus providers={[{ id: "a", name: "A", speed: 8240, uptime: 0.99999, days: ["good", null, "slow"], state: "slow" }]} />);
  expect(screen.getByText("99.99%")).toBeTruthy();
  expect(screen.getByText(/8\.2 sec/)).toBeTruthy();
  expect(screen.getByRole("img", { name: "Last 3 days: problems on 1 day" })).toBeTruthy();
});

test("without services it says so", () => {
  render(<ProviderStatus providers={[]} />);
  expect(screen.getByRole("heading", { name: "No services yet" })).toBeTruthy();
});
