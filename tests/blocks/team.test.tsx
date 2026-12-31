import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Team } from "@/components/presets/team";

const people = [
  { name: "Owen Adams", role: "Platform", about: "Keeps the servers running.", email: "owen@presets.example" },
  { name: "Paige Nash", role: "Support", about: "Reads every question." },
];

test("cards: the first person is open, and pressing another one opens that", async () => {
  render(<Team title="People" people={people} />);
  const [owen, paige] = [screen.getByRole("button", { name: /Owen/ }), screen.getByRole("button", { name: /Paige/ })];
  expect(owen.getAttribute("aria-expanded")).toBe("true");
  await userEvent.click(paige);
  expect(paige.getAttribute("aria-expanded")).toBe("true");
  expect(owen.getAttribute("aria-expanded")).toBe("false");
});

test("gallery: the arrow keys go from person to person", async () => {
  render(<Team layout="gallery" title="People" people={people} />);
  expect(screen.getByRole("heading", { name: "Owen Adams" })).toBeTruthy();
  await userEvent.click(screen.getByRole("tab", { name: "Owen Adams" }));
  await userEvent.keyboard("{ArrowRight}{Enter}");
  expect(screen.getByRole("heading", { name: "Paige Nash" })).toBeTruthy();
  // The last person leaves when the fade is over.
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Owen Adams" })).toBeNull());
});

test("list: all words are in sight, with nothing to press", () => {
  render(<Team layout="list" title="People" people={people} />);
  expect(screen.getByText("Keeps the servers running.")).toBeTruthy();
  expect(screen.getByText("Reads every question.")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("link", { name: "owen@presets.example" })).toBeTruthy();
});
