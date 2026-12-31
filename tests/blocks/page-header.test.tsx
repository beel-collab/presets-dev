import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PageHeader } from "@/components/presets/page-header";

test("the status stands beside the title, but is not part of its name", () => {
  render(<PageHeader title="Harbor house" status="On track" tabs={[{ value: "tasks", label: "Tasks", content: "None" }]} />);
  expect(screen.getByRole("heading", { level: 1, name: "Harbor house" })).toBeTruthy();
  expect(screen.getByText("On track").closest("h1")).toBeNull();
});
