import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Ticket, TicketFields, TicketMain, TicketStub } from "@/components/presets/ticket";
import Basic from "@/registry/examples/ticket/basic";
import Coupon from "@/registry/examples/ticket/coupon";
import Train from "@/registry/examples/ticket/train";

test("each value belongs to its label", () => {
  render(
    <Ticket aria-label="Concert">
      <TicketMain>
        <TicketFields fields={[{ label: "Row", value: "C" }, { label: "Seat", value: "12" }]} />
      </TicketMain>
      <TicketStub>Code</TicketStub>
    </Ticket>,
  );
  expect(screen.getByRole("article", { name: "Concert" })).toBeTruthy();
  expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual(["C", "12"]);
  expect(screen.queryByText("Used")).toBeNull();
});

test("a used stub says so in words", () => {
  render(<Coupon />);
  fireEvent.click(screen.getByRole("button", { name: "Use it now" }));
  expect(screen.getByText("Used")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Take it back" }));
  expect(screen.queryByText("Used")).toBeNull();
});

test("the other examples render", () => {
  render(<><Basic /><Train /></>);
  expect(screen.getAllByRole("img", { name: /^Code for/ })).toHaveLength(2);
});
