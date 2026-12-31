import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { FeatureIntro } from "@/components/presets/feature-intro";
import { after, type Group, type Point } from "@/components/presets/feature-intro-days";

const group: Group = {
  title: "Book club",
  month: "May",
  people: [{ id: "a", name: "Mia Clark" }, { id: "b", name: "Leo Ward" }],
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((name, index) => ({ name, short: name.slice(0, 3), date: index + 3 })),
};
const none = [false, false, false, false, false];
const first: Point = { title: "First", text: "One", start: { can: { a: [true, false, false, false, false], b: none }, open: [], must: [] }, presses: [{ day: ["b", 0] }] };
const second: Point = { title: "Second", text: "Two", start: after(group, first), presses: [{ plan: true }] };

test("shows your own group, and people can change it", async () => {
  render(<FeatureIntro title="Find a day" group={group} points={[first, second]} />);
  expect(screen.getByText("Book club")).toBeTruthy();
  expect(screen.getByText("Monday suits everyone.")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Leo Ward can come on Monday" }));
  expect(screen.getByText("Monday suits 1 of 2. Leo cannot come.")).toBeTruthy();
});

test("a point shows what its presses do", async () => {
  render(<FeatureIntro title="Find a day" group={group} points={[first, second]} />);
  await userEvent.click(screen.getByRole("button", { name: "Second" }));
  expect(await screen.findByText("Planned for Monday, May 3. Everyone is invited.")).toBeTruthy();
});
