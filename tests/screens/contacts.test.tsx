import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Contacts } from "@/components/presets/contacts";
import type { Contact } from "@/components/presets/contacts-state";
import { Toaster } from "@/components/presets/toast";

const person = (id: string, name: string, part: Partial<Contact> = {}): Contact => ({ id, name, job: "", company: "", email: "", phone: "", place: "", owner: "Kit Moss", deals: [], history: [], ...part });
const usual = { today: "2026-03-11", colleagues: ["Kit Moss"], user: { name: "Kit Moss", email: "kit@own.example" }, workspaces: [], pages: [], current: "/customers" };
const note = async (text: string) => {
  await userEvent.type(screen.getByRole("textbox", { name: /^Write something about/ }), text);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
};

test("saves the note people wrote, in the name of who is signed in", async () => {
  const onSave = vi.fn().mockResolvedValue(undefined);
  const ada = person("ada", "Ada Parker");
  render(<Contacts {...usual} contacts={[ada]} onSave={onSave} />);
  await note("Opens at nine");
  await vi.waitFor(() => expect(onSave).toHaveBeenCalledOnce());
  const { before, after } = onSave.mock.calls[0][0];
  expect(before).toEqual([ada]);
  expect(after[0].history[0]).toMatchObject({ kind: "note", text: "Opens at nine", by: "Kit Moss", date: "2026-03-11" });
});

test("says when a note was not saved, and can send the same note again", async () => {
  const onSave = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(
    <>
      <Contacts {...usual} contacts={[person("ada", "Ada Parker")]} onSave={onSave} />
      <Toaster />
    </>,
  );
  await note("Opens at nine");
  expect((await screen.findAllByText(/^Not saved: Saved a note/)).length).toBeGreaterThan(0);
  expect(screen.queryByText("Opens at nine")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Try again", hidden: true }));
  expect(await screen.findByText("Opens at nine")).toBeTruthy();
});

test("Undo in the message brings a deleted person back", async () => {
  render(
    <>
      <Contacts {...usual} contacts={[person("ada", "Ada Parker"), person("ben", "Ben Irwin")]} onSave={vi.fn().mockResolvedValue(undefined)} />
      <Toaster />
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: "More" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Delete Ada" }));
  expect(screen.queryByRole("article", { name: "Ada Parker" })).toBeNull();
  await userEvent.click(await screen.findByRole("button", { name: "Undo", hidden: true }));
  expect(await screen.findByRole("article", { name: "Ada Parker" })).toBeTruthy();
});

test("saves that two people are not the same, and asks again when that failed", async () => {
  const onKeepBoth = vi.fn(() => Promise.reject(new Error("no")));
  const twins = [person("ada", "Ada Parker", { email: "ada@parker.example" }), person("ada-2", "A. Parker", { email: "ada@parker.example" })];
  render(
    <>
      <Contacts {...usual} contacts={twins} onSave={vi.fn()} onKeepBoth={onKeepBoth} />
      <Toaster />
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: /may be here twice/ }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Keep both" }));
  expect(onKeepBoth).toHaveBeenCalledExactlyOnceWith(["ada", "ada-2"]);
  expect((await screen.findAllByText(/^Not saved: Ada Parker and A. Parker/)).length).toBeGreaterThan(0);
  expect(await screen.findByRole("button", { name: /may be here twice/, hidden: true })).toBeTruthy();
});

test("without contacts it is loading, never made-up people", () => {
  const { rerender } = render(<Contacts {...usual} onSave={vi.fn()} />);
  expect(screen.queryByRole("article")).toBeNull();
  rerender(<Contacts {...usual} contacts={[person("ada", "Ada Parker")]} onSave={vi.fn()} />);
  expect(screen.getByRole("article", { name: "Ada Parker" })).toBeTruthy();
});
