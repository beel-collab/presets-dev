import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { addDays } from "@/components/presets/calendar-dates";
import { StepForm } from "@/components/presets/step-form";
import { Question } from "@/components/presets/step-form-question";
import type { FormStep } from "@/components/presets/step-form-types";
import { noAnswers, steps } from "@/registry/examples/step-form/steps";

const usual = { title: "Book a training", steps, noAnswers, thanks: () => ({ title: "Your request is on its way" }), sendLabel: "Send request" };

const today = new Date().toLocaleDateString("sv");
const answers = { topic: "Security", wish: "", day: addDays(today, 30), people: 12, format: "long", notes: "", name: "Lena Hoff", email: "lena@presets.example", phone: "" };
const keep = (change = {}) => localStorage.setItem("step-form", JSON.stringify({ step: 3, answers: { ...answers, ...change } }));
const send = () => userEvent.click(screen.getByRole("button", { name: "Send request" }));
beforeEach(() => localStorage.clear());

test("sends all answers, and says so after the server has them", async () => {
  let finish = () => {};
  const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  keep();
  render(<StepForm {...usual} onSubmit={onSubmit} />);
  await send();
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith(answers);
  expect(screen.queryByText("Your request is on its way")).toBeNull();
  finish();
  expect(await screen.findByText("Your request is on its way")).toBeTruthy();
});

test("says when it did not send, and keeps the answers", async () => {
  keep();
  render(<StepForm {...usual} onSubmit={() => Promise.reject(new Error("no"))} />);
  await send();
  expect(await screen.findByText("That did not send. Your answers are still here.")).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("step-form")!).answers).toEqual(answers);
});

test.each([
  ["a day that is over", { day: "2020-01-20" }, "What do you want to learn?"],
  ["too many people", { people: 400 }, "What do you want to learn?"],
  ["a format that is gone", { format: "evening" }, "How do you want to learn?"],
])("an old draft with %s is not sent, and people can choose again", async (_, change, question) => {
  const onSubmit = vi.fn(async () => {});
  keep(change);
  render(<StepForm {...usual} onSubmit={onSubmit} />);
  await send();
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getByText(question)).toBeTruthy();
  expect(screen.getByText(/^Something here no longer works/)).toBeTruthy();
});

test("works with questions of your own, and thanks with the answers", async () => {
  const onSubmit = vi.fn(async () => {});
  const own: FormStep<{ bike: string }>[] = [
    {
      title: "Bike",
      heading: "Which bike is it?",
      Fields: ({ answers, set }) => (
        <Question name="bike" label="Your bike" missing="Write which one.">
          <input required value={answers.bike} onChange={(event) => set({ bike: event.target.value })} />
        </Question>
      ),
      isDone: ({ bike }) => bike !== "",
      summary: ({ bike }) => bike,
      lines: ({ bike }) => [{ name: "bike", label: "Bike", value: bike }],
    },
  ];
  const { container } = render(<StepForm title="Book a repair" steps={own} noAnswers={{ bike: "" }} thanks={({ bike }) => ({ title: `See you soon, ${bike}` })} onSubmit={onSubmit} />);
  await userEvent.type(container.querySelector("[data-question=bike] input")!, "Red one");
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ bike: "Red one" });
  expect(await screen.findByText("See you soon, Red one")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});
