import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { CreditCardStack } from "@/components/presets/credit-card-stack";
import Pay from "@/registry/examples/credit-card-stack/pay";
import { cards } from "@/registry/examples/credit-card-stack/sample";

const card = (name: string) => screen.getByRole("radio", { name: new RegExp(name) });
const place = (name: string) => card(name).style.zIndex;

test("the last card is in front, and a pressed one takes its place", () => {
  const change = vi.fn();
  render(<CreditCardStack cards={cards} onValueChange={change} />);
  expect(place("Everyday")).toBe("3");
  fireEvent.click(card("Shared"));
  expect(change).toHaveBeenCalledWith("shared");
  expect(["Travel", "Team", "Everyday", "Shared"].map(place)).toEqual(["0", "1", "2", "3"]);
  expect(card("Shared").getAttribute("aria-checked")).toBe("true");
});

test("a card that is gone gives its place to the last one, and no cards show nothing", () => {
  const { rerender, container } = render(<CreditCardStack cards={cards} value="old" />);
  expect(place("Everyday")).toBe("3");
  rerender(<CreditCardStack cards={[]} />);
  expect(container.innerHTML).toBe("");
});

test("the button in the example says which card pays", () => {
  render(<Pay />);
  fireEvent.click(card("Everyday"));
  expect(screen.getByRole("button", { name: /4417/ })).toBeTruthy();
});
