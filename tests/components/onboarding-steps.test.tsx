import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { OnboardingSteps } from "@/components/presets/onboarding-steps";
import Dialog from "@/registry/examples/onboarding-steps/dialog";
import { steps } from "@/registry/examples/onboarding-steps/sample";

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const shown = (container: HTMLElement) => container.querySelector("h3")!.closest("section")!.querySelector("[data-step=now] h3")!.textContent;

test("goes forward and back, and ends after the last step", () => {
  const onDone = vi.fn();
  const { container } = render(<OnboardingSteps steps={steps} onDone={onDone} onSkip={() => {}} />);
  expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
  press("Next");
  expect(shown(container)).toBe("Choose your agents");
  expect(screen.getByRole("status").textContent).toBe("Step 2 of 4: Choose your agents");
  press("Back");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
  for (let step = 0; step < 3; step++) press("Next");
  expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();
  expect(onDone).not.toHaveBeenCalled();
  press("Start");
  expect(onDone).toHaveBeenCalledTimes(1);
});

test("shows Skip only when something can happen", () => {
  const { rerender } = render(<OnboardingSteps steps={steps} onDone={() => {}} />);
  expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();
  const onSkip = vi.fn();
  rerender(<OnboardingSteps steps={steps} onDone={() => {}} onSkip={onSkip} />);
  press("Skip");
  expect(onSkip).toHaveBeenCalledTimes(1);
});

test("takes your own picture", () => {
  render(<OnboardingSteps steps={[{ title: "Look", text: "Here", picture: <svg role="img" aria-label="A map" /> }]} onDone={() => {}} />);
  expect(screen.getByRole("img", { name: "A map" })).toBeTruthy();
});

test("the dialog example opens", () => {
  render(<Dialog />);
  press("See how it works");
  expect(screen.getByRole("dialog", { name: "How it works" })).toBeTruthy();
});
