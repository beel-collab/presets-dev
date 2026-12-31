import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TrainingRun, type TrainingPoint, type TrainingRunData } from "@/components/presets/training-run";
import { findBestSave, judge, thin } from "@/components/presets/training-run-judge";
import Basic from "@/registry/examples/training-run/basic";
import Failed from "@/registry/examples/training-run/failed";
import Waiting from "@/registry/examples/training-run/waiting";

const checks = (...all: number[]): TrainingPoint[] => all.map((check, index) => ({ step: index * 100, train: check, check }));
const run: TrainingRunData = { name: "Try", state: "running", points: checks(2, 1.5, 1, 1.1, 1.2), steps: 1000, saves: [200, 400], seconds: 600, cost: 10 };
const button = (name: string | RegExp) => screen.getByRole("button", { name });

test("the examples open", () => {
  render(<Basic />);
  render(<Failed />);
  render(<Waiting />);
  expect(screen.getByText("It has not got better since step 900")).toBeTruthy();
  expect(screen.getByText("It broke at step 880")).toBeTruthy();
});

test("says whether more training helps", () => {
  expect(judge(checks(2, 1.5)).verdict).toBe("early");
  expect(judge(checks(2, 1.5, 1.2, 1)).verdict).toBe("better");
  expect(judge(checks(2, 1, 0.999, 0.998, 0.999)).verdict).toBe("flat");
  expect(judge(checks(2, 1, 1.1, 1.2))).toEqual({ verdict: "worse", best: 100 });
  expect(judge([...checks(2, 1), { step: 200, train: null }]).verdict).toBe("broken");
  expect(judge([])).toEqual({ verdict: "early", best: undefined });
});

test("the best saved version is not always the last one", () => {
  expect(findBestSave(checks(2, 1.5, 1, 1.1, 1.2), [200, 400])).toBe(200);
  expect(findBestSave([], [100, 300])).toBe(300);
  expect(findBestSave(checks(1), [])).toBeUndefined();
  const long = Array.from({ length: 5000 }, (_, step) => ({ step, train: 1, check: step === 777 ? 1 : undefined }));
  expect(thin(long).length).toBeLessThan(260);
  expect(thin(long).some(({ step }) => step === 777)).toBe(true);
});

test("asks before it stops, says what stays, and says when it did not work", async () => {
  const onStop = vi.fn(() => Promise.reject(new Error("no")));
  render(<TrainingRun run={run} onStop={onStop} />);
  await userEvent.click(button("Stop"));
  expect(screen.getByText(/The best version, from step 200, stays\. Steps after 400 are lost\./)).toBeTruthy();
  expect(onStop).not.toHaveBeenCalled();
  await userEvent.click(button("Stop it"));
  expect(await screen.findByText("It was not stopped. Try again.")).toBeTruthy();
  expect(screen.getByText("Training")).toBeTruthy();
});

test("uses the best version, and goes on from the last one", async () => {
  const onUse = vi.fn(async () => {});
  const onContinue = vi.fn(async () => {});
  render(<TrainingRun run={{ ...run, state: "stopped" }} onUse={onUse} onContinue={onContinue} />);
  await userEvent.click(button("Go on from step 400"));
  expect(onContinue).toHaveBeenCalledExactlyOnceWith(400);
  await userEvent.click(button("Use the best version"));
  expect(onUse).toHaveBeenCalledExactlyOnceWith(200);
  expect(button("In use now")).toBeTruthy();
});

test("guesses the time and the cost at the end", () => {
  render(<TrainingRun run={run} />);
  expect(screen.getByText("about 15 min left")).toBeTruthy();
  expect(screen.getByText("about $25.00 at the end")).toBeTruthy();
});
