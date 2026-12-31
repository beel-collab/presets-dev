import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { checkPassword } from "@/components/presets/password-strength-check";
import { suggestPassword } from "@/components/presets/password-strength-suggest";
import Compare from "@/registry/examples/password-strength/compare";
import CreateAccount from "@/registry/examples/password-strength/create-account";

const done = (password: string, avoid?: string[]) => checkPassword(password, avoid).checks.map((check) => check.done);

test("every suggestion is five words, strong, and ticks off the whole list", () => {
  const ideas = Array.from({ length: 200 }, suggestPassword);
  expect(new Set(ideas).size).toBe(200);
  for (const idea of ideas) {
    expect(idea).toMatch(/^[a-z]+(-[a-z]+){4}$/);
    expect(checkPassword(idea, ["lena@presets.example"]).level).toBe(3);
    expect(done(idea, ["lena@presets.example"])).not.toContain(false);
  }
});

test("the list starts empty and names what is missing", () => {
  expect(done("")).toEqual([false, false, false]);
  expect(done("a")).toEqual([false, false, false]);
  expect(done("password1234")).toEqual([true, false, false]);
  // The line about the name is only there when there is a name to avoid.
  expect(done("lena.hoff.lena", ["lena.hoff@presets.example"])).toEqual([true, false, true, false]);
  expect(done("xK9#vQ2!pL")).toEqual([false, true, true]);
});

test("a suggestion goes into the field, and the focus stays with the buttons", () => {
  render(<CreateAccount />);
  const field = screen.getByLabelText<HTMLInputElement>("New password");
  expect(field.value).toBe("lena2024");
  fireEvent.click(screen.getByRole("button", { name: "Suggest one" }));
  const first = screen.getByRole("group", { name: "Suggested password" }).querySelector("p")!.textContent;
  expect(document.activeElement?.textContent).toBe("Use this one");
  fireEvent.click(screen.getByRole("button", { name: "Another one" }));
  const second = screen.getByRole("group", { name: "Suggested password" }).querySelector("p")!.textContent;
  expect(second).not.toBe(first);
  // Looking at suggestions changes nothing yet.
  expect(field.value).toBe("lena2024");
  fireEvent.click(screen.getByRole("button", { name: "Use this one" }));
  expect(field.value).toBe(second);
  expect(screen.getByText("Strong")).toBeTruthy();
  expect(screen.getAllByText("Done:")).toHaveLength(4);
});

test("without the new props it is the bar and one tip", () => {
  render(<Compare />);
  expect(screen.queryByRole("list", { name: "What makes a password strong" })).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
});
