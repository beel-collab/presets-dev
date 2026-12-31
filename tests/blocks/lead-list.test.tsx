import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { LeadList } from "@/components/presets/lead-list";
import type { Lead, LeadStep } from "@/components/presets/lead-list-state";

const old: LeadStep = { kind: "note", on: "2026-12-01", note: "Likes blue" };
const lead: Lead = { id: "paige", name: "Paige Nash", company: "Harbor Logistics", wants: "A new roof", reasons: [{ text: "Asked for a price", points: 40 }], history: [old] };
const usual = { leads: [lead], today: "2026-12-23" };
const note = () => screen.getByRole<HTMLTextAreaElement>("textbox");

async function write(text: string) {
  await userEvent.type(note(), text);
  await userEvent.click(screen.getByRole("button", { name: "Save note" }));
}

/** A server that answers when the test says so. */
function slowServer() {
  const answers: { resolve: () => void; reject: () => void }[] = [];
  const onStep = vi.fn<(id: string, step: LeadStep | null) => Promise<void>>(() => new Promise((resolve, reject) => answers.push({ resolve, reject })));
  return { answers, onStep };
}

test("saves the note, and says so after the server did", async () => {
  const { answers, onStep } = slowServer();
  render(<LeadList {...usual} onStep={onStep} />);
  await write("Wants an offer");
  expect(onStep).toHaveBeenCalledExactlyOnceWith("paige", { kind: "note", on: "2026-12-23", note: "Wants an offer" });
  expect(screen.getByText("Saving the note about Paige Nash.")).toBeTruthy();
  answers[0].resolve();
  expect(await screen.findByText("The note about Paige Nash is saved.")).toBeTruthy();
});

test("says when it was not saved, and the note is in its field again", async () => {
  render(<LeadList {...usual} onStep={() => { throw new Error("no"); }} />);
  await write("Wants an offer");
  expect(await screen.findByText(/^Paige Nash was not saved/)).toBeTruthy();
  expect(note().value).toBe("Wants an offer");
});

test("taking back a note that never reached the server does not take back an older one", async () => {
  const { answers, onStep } = slowServer();
  render(<LeadList {...usual} onStep={onStep} />);
  await write("Wants an offer");
  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  await act(async () => answers[0].reject());
  expect(onStep).toHaveBeenCalledTimes(1);
});

test("a note that was lost while people wrote the next one is said in words", async () => {
  const { answers, onStep } = slowServer();
  render(<LeadList {...usual} onStep={onStep} />);
  await write("First");
  await write("Second");
  await act(async () => answers[0].reject());
  expect(await screen.findByText(/“First”/)).toBeTruthy();
});

test("a row says where the lead came from, what comes next and that it is late", () => {
  const other: Lead = { ...lead, id: "owen", name: "Owen Adams", reasons: [{ text: "Opened the offer", points: 10 }], source: "Website form", next: { text: "Send the offer", date: "2026-12-21" }, value: 500 };
  render(<LeadList {...usual} leads={[lead, other]} onStep={vi.fn()} />);
  expect(screen.getByRole("button", { name: /Owen Adams.*Came from Website form.*Next step: Send the offer 2 days late.*€500/ })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("2 leads worth €500, the highest score first");
});

test("without leads it shows gray shapes", () => {
  render(<LeadList today="2026-12-23" onStep={vi.fn()} />);
  expect(screen.getByText("Loading the leads")).toBeTruthy();
});
