import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import Basic from "@/registry/examples/table-of-contents/basic";
import Found from "@/registry/examples/table-of-contents/found";
import Phone from "@/registry/examples/table-of-contents/phone";

const current = () => screen.getAllByRole("link").find((link) => link.getAttribute("aria-current"))?.textContent;

test("a press makes the heading the current one, gives it the focus and puts it in the address", async () => {
  render(<Basic />);
  expect(current()).toBe("What an agent is");
  await userEvent.click(screen.getByRole("link", { name: "Is it ready?" }));
  expect(current()).toBe("Is it ready?");
  expect(document.activeElement?.id).toBe("side-is-it-ready");
  expect(location.hash).toBe("#side-is-it-ready");
});

test("the bar opens the list and closes after a choice", async () => {
  render(<Phone />);
  await userEvent.click(screen.getByRole("button", { name: /In this guide/ }));
  await userEvent.click(await screen.findByRole("link", { name: "Day one" }));
  await waitFor(() => expect(screen.queryByRole("link")).toBeNull());
  expect(screen.getByRole("button", { name: /Day one/ })).toBeTruthy();
});

test("it finds the headings of a text", async () => {
  render(<Found />);
  expect((await screen.findAllByRole("link")).map((link) => link.getAttribute("href"))).toEqual(["#rules-before", "#rules-alert", "#rules-after"]);
});
