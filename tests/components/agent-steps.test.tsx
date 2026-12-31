import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { AgentSteps } from "@/components/presets/agent-steps";

test("the goal shows in a draft and while it works", () => {
  const steps = [{ id: "1", title: "Find venues" }];
  const { rerender } = render(<AgentSteps draft steps={steps} goal="Nothing gets booked." />);
  expect(screen.getByText("Nothing gets booked.")).toBeTruthy();
  rerender(<AgentSteps steps={steps} goal="Nothing gets booked." />);
  expect(screen.getByText("Nothing gets booked.")).toBeTruthy();
});
