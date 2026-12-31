import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { OnboardingSurvey, type SetupStep, type SurveyAnswers, type SurveyQuestion } from "@/components/presets/onboarding-survey";

const questions: SurveyQuestion[] = [
  { id: "product", name: "Product", title: "What are you building?", options: [{ id: "web", label: "Web app", icon: null }, { id: "api", label: "API", icon: null }] },
  { id: "team", name: "Team size", title: "How many people?", options: [{ id: "one", label: "Just me", icon: null }, { id: "more", label: "More", icon: null }] },
];
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const pick = (name: string) => userEvent.click(screen.getByRole("radio", { name }));
const show = (setup: (answers: SurveyAnswers) => SetupStep[], defaultAnswers?: SurveyAnswers) => {
  const onOpen = vi.fn();
  render(<OnboardingSurvey questions={questions} setup={setup} onOpen={onOpen} openLabel="Open Presets" defaultAnswers={defaultAnswers} />);
  return onOpen;
};
const ready = () => screen.findByText("Your workspace is ready", undefined, { timeout: 4000 });

test("a number and Enter answer a question, and the setup gets all answers", async () => {
  const setup = vi.fn(() => [{ label: "Creating it", run: async () => {} }]);
  const onOpen = show(setup);
  await pick("Web app");
  await userEvent.keyboard("2{Enter}");
  expect(screen.getByText("How many people?")).toBeTruthy();
  await press("Skip");
  await ready();
  expect(setup).toHaveBeenCalledWith({ product: "api", team: null });
  await press("Open Presets");
  expect(onOpen).toHaveBeenCalledWith({ product: "api", team: null });
});

test("a step is done only when its work is over, and a failed one can be tried again", async () => {
  let isBroken = true;
  let finish = () => {};
  const first = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  const second = vi.fn(async () => {
    if (isBroken) throw new Error("no");
  });
  show(() => [{ label: "One", run: first }, { label: "Two", run: second }], { product: "web" });
  await pick("More");
  await press("Continue");
  expect(second).not.toHaveBeenCalled();
  await act(async () => finish());
  expect(screen.getByText("One step did not work")).toBeTruthy();
  isBroken = false;
  await press("Try again");
  await ready();
  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(2);
});

test("an answer can be changed at the end, and Back leaves it as it was", async () => {
  const setup = vi.fn(() => [{ label: "Creating it", run: async () => {} }]);
  show(setup, { product: "web", team: "one" });
  await press(/^Team size/);
  await pick("More");
  await press("Back");
  expect(screen.getByRole("button", { name: /Just me/ })).toBe(document.activeElement);
  expect(setup).not.toHaveBeenCalled();
  await press(/^Team size/);
  await pick("More");
  await press("Save");
  await ready();
  expect(setup).toHaveBeenCalledWith({ product: "web", team: "more" });
  expect(screen.getByRole("button", { name: /More/ })).toBe(document.activeElement);
});
