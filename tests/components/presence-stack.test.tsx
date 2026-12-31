import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { PresenceStack, type PresentPerson } from "@/components/presets/presence-stack";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const [ada, ben, cleo]: PresentPerson[] = [{ name: "Ada Moss" }, { name: "Ben Lund" }, { name: "Cleo Voss" }];
const names = () => screen.queryAllByRole("listitem").map((one) => one.textContent);
const wait = (time: number) => act(() => vi.advanceTimersByTime(time));

function setup(people: PresentPerson[], max?: number) {
  const { rerender, container } = render(<PresenceStack people={people} max={max} />);
  return { text: () => container.querySelector("p")?.textContent, show: (next: PresentPerson[]) => rerender(<PresenceStack people={next} max={max} />) };
}

test("says who came and who left, and then how many are here", () => {
  const { text, show } = setup([ada, ben]);
  expect(text()).toBe("2 here");
  show([ada, ben, cleo]);
  expect(text()).toBe("Cleo Voss joined");
  wait(2600);
  expect(text()).toBe("3 here");
  show([ada, cleo]);
  expect(text()).toBe("Ben Lund left");
  expect(document.querySelectorAll("li")).toHaveLength(3);
  expect(names()).toHaveLength(2);
  wait(350);
  expect(document.querySelectorAll("li")).toHaveLength(2);
  show([]);
  wait(2600);
  expect(text()).toBe("Nobody is here");
});

test("somebody who comes back at once shows only once", () => {
  const { show } = setup([ada, ben]);
  show([ada]);
  wait(100);
  show([ada, ben]);
  expect(document.querySelectorAll("li")).toHaveLength(2);
  wait(400);
  expect(names()).toHaveLength(2);
});

test("being away is said, and is no news", () => {
  const { text, show } = setup([ada, ben]);
  show([ada, { ...ben, away: true }]);
  expect(text()).toBe("1 here, 1 away");
  expect(names()[1]).toMatch(/Away/);
});

test("names the people behind the number", () => {
  setup([ada, ben, cleo, { name: "Dag Holm" }], 2);
  expect(names().at(-1)).toMatch(/2 more: Cleo Voss, Dag Holm/);
});
