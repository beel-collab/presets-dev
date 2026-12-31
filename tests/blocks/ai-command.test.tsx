import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AiCommand } from "@/components/presets/ai-command";
import type { AiCommandAsk } from "@/components/presets/ai-command-talk";
import Basic from "@/registry/examples/ai-command/basic";
import Search from "@/registry/examples/ai-command/search";
import Window from "@/registry/examples/ai-command/window";

const open = vi.fn();
const groups = [{ title: "Go to", items: [{ id: "invoices", title: "Invoices", onSelect: open }] }];
const action = { id: "x", title: "Move the date", confirmLabel: "Move it", doneText: "It is moved" };
const answers = (more?: "action"): AiCommandAsk =>
  vi.fn(async function* () {
    yield { type: "text" as const, text: "Not yet." };
    if (more) yield { type: "action" as const, action };
  });
const box = () => screen.getByRole<HTMLInputElement>("combobox");

test("a word opens the page, a question goes to the AI", async () => {
  const ask = answers();
  render(<AiCommand groups={groups} ask={ask} />);
  await userEvent.type(box(), "invoi{Enter}");
  expect(open).toHaveBeenCalledOnce();
  expect(ask).not.toHaveBeenCalled();
  await userEvent.type(box(), "invoices paid?{Enter}");
  expect(ask).toHaveBeenCalledWith(expect.objectContaining({ question: "invoices paid?", history: [] }));
  expect((await screen.findAllByText("Not yet.")).length).toBeGreaterThan(0);
  await userEvent.type(screen.getByRole("textbox"), "And before?{Enter}");
  expect(ask).toHaveBeenLastCalledWith(expect.objectContaining({ history: [{ question: "invoices paid?", answer: "Not yet." }] }));
});

test("does nothing before people confirm, and says when it did not work", async () => {
  const onConfirm = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(<AiCommand groups={groups} ask={answers("action")} onConfirm={onConfirm} />);
  await userEvent.type(box(), "move it?{Enter}");
  const button = await screen.findByRole("button", { name: /Move it/ });
  expect(onConfirm).not.toHaveBeenCalled();
  await userEvent.click(button);
  expect(await screen.findByText(/It did not work/)).toBeTruthy();
  expect(screen.queryByText("It is moved")).toBeNull();
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await waitFor(() => expect(screen.getByText("It is moved")).toBeTruthy());
  expect(onConfirm).toHaveBeenCalledTimes(2);
});

test("a failed answer keeps what arrived and can be asked again", async () => {
  const ask = vi.fn(async function* () {
    yield { type: "text" as const, text: "Half" };
    throw new Error("gone");
  });
  render(<AiCommand groups={groups} ask={ask} />);
  await userEvent.type(box(), "why is that so{Enter}");
  expect((await screen.findByRole("alert")).textContent).toContain("The rest of the answer did not arrive.");
  expect(screen.getByText("Half")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(ask).toHaveBeenCalledTimes(2);
});

test("the examples open", () => {
  render(<><Basic /><Window /><Search /></>);
  expect(screen.getByText("Move the due date of invoice 2041")).toBeTruthy();
});
