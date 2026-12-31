import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { UptimeStatus } from "@/components/presets/uptime-status";
import type { Incident } from "@/components/presets/uptime-status-days";

const services = [{ id: "shop", name: "Online shop" }];
const incident: Incident = { id: "a", title: "The shop is closed", services: ["shop"], level: "down", start: "2026-12-23T08:00:00Z", updates: [] };
const now = "2026-12-23T09:40:00Z";

test("says what is down now, and that it works again after the end", () => {
  const { rerender } = render(<UptimeStatus services={services} incidents={[incident]} now={now} />);
  expect(screen.getByRole("heading", { name: "Online shop: down right now" })).toBeTruthy();
  rerender(<UptimeStatus services={services} incidents={[{ ...incident, end: "2026-12-23T09:00:00Z" }]} now={now} />);
  expect(screen.getByRole("heading", { name: "Everything works" })).toBeTruthy();
});

test("does not say that everything works when nothing is watched", () => {
  render(<UptimeStatus services={[]} incidents={[]} now={now} />);
  expect(screen.queryByText("Everything works")).toBeNull();
  expect(screen.getByRole("heading", { name: "Nothing is watched yet" })).toBeTruthy();
});
