import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { OnboardingChecklist } from "@/components/presets/onboarding-checklist";

const steps = [
  { id: "a", title: "Create your account", done: true },
  { id: "b", title: "Add your first bike", done: false, href: "#bikes" },
];

test("says when a step is done in the product", () => {
  const { rerender } = render(<OnboardingChecklist defaultSmall steps={steps} />);
  expect(screen.queryByText("2 of 2 steps done")).toBeNull();
  rerender(<OnboardingChecklist defaultSmall steps={steps.map((step) => ({ ...step, done: true }))} />);
  expect(screen.getByText("2 of 2 steps done")).toBeTruthy();
});

test("without steps there is no list, and it comes with them", () => {
  const { container, rerender } = render(<OnboardingChecklist steps={[]} />);
  expect(container.querySelector("[data-slot=onboarding-checklist]")).toBeNull();
  rerender(<OnboardingChecklist steps={steps} />);
  expect(screen.getAllByText("Add your first bike").length).toBeGreaterThan(0);
});
