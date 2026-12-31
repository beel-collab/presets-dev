import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Directory } from "@/components/presets/directory";
import type { Colleague } from "@/components/presets/directory-people";

const person = (id: string, name: string, part: Partial<Colleague> = {}): Colleague => ({
  id,
  name,
  title: "Tailor",
  team: "Making",
  place: "oslo",
  hours: ["09:00", "17:00"],
  email: `${id}@presets.example`,
  reach: "chat",
  knows: [],
  worksWith: [],
  ...part,
});
const usual = { company: "Own Boats", people: [person("ada", "Ada Berg"), person("ben", "Ben Vik")], places: [{ id: "oslo", name: "Oslo", country: "Norway", zone: "Europe/Oslo" }], now: "2027-03-17T10:40:00Z" };

test("opens a person and says who it is", async () => {
  const onPersonChange = vi.fn();
  render(<Directory {...usual} me="ada" onPersonChange={onPersonChange} />);
  await userEvent.click(screen.getByRole("button", { name: /^Ben Vik/ }));
  expect(onPersonChange).toHaveBeenCalledExactlyOnceWith("ben");
  expect(screen.getByRole("heading", { level: 1, name: "Ben Vik" })).toBeTruthy();
});

test("the chat button is only there with an address, and email takes its place", () => {
  const { rerender } = render(<Directory {...usual} defaultPerson="ben" />);
  expect(screen.queryByRole("link", { name: "Chat, Ben Vik" })).toBeNull();
  expect(screen.getByRole("link", { name: "Email, Ben Vik" }).getAttribute("href")).toBe("mailto:ben@presets.example");
  rerender(<Directory {...usual} defaultPerson="ben" chatHref={({ id }) => `https://chat.example/${id}`} />);
  expect(screen.getByRole("link", { name: "Chat, Ben Vik" }).getAttribute("href")).toBe("https://chat.example/ben");
});

test("without people it is loading, and an empty list says so", () => {
  const { rerender } = render(<Directory {...usual} people={undefined} />);
  expect(screen.getByText("Loading")).toBeTruthy();
  rerender(<Directory {...usual} people={[]} />);
  expect(screen.getByText("Nobody is here yet")).toBeTruthy();
});
