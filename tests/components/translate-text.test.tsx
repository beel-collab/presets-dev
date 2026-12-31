import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TranslateText } from "@/components/presets/translate-text";
import Basic from "@/registry/examples/translate-text/basic";
import Failed from "@/registry/examples/translate-text/failed";

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

test("goes to the translation and back, and asks the server only once", async () => {
  const translate = vi.fn(async () => "Good morning");
  render(<TranslateText text="Bom dia" from="pt" to="en" translate={translate} />);
  await press("Translate into English");
  const shown = await screen.findByText("Good morning");
  expect(shown.lang).toBe("en");
  await press("Show original");
  expect(screen.getByText("Bom dia").lang).toBe("pt");
  expect(document.activeElement?.textContent).toBe("Show translation");
  await press("Show translation");
  expect(screen.getByText("Good morning")).toBeTruthy();
  expect(translate).toHaveBeenCalledOnce();
});

test("another language that fails leaves the one people read", async () => {
  const translate = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue("صباح الخير");
  render(<TranslateText text="Bom dia" from="pt" to="en" translation="Good morning" languages={["ar"]} translate={translate} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Language" }));
  await userEvent.click(await screen.findByRole("option", { name: "Arabic" }));
  expect(await screen.findByText("Not translated into Arabic.")).toBeTruthy();
  expect(screen.getByText("Good morning")).toBeTruthy();
  await press("Try again");
  expect((await screen.findByText("صباح الخير")).dir).toBe("rtl");
});

test("another text does not keep the old translation", async () => {
  const { rerender } = render(<TranslateText text="Bom dia" from="pt" to="en" translate={async () => "Good morning"} />);
  await press("Translate into English");
  await screen.findByText("Good morning");
  rerender(<TranslateText text="Boa noite" from="pt" to="en" translate={async () => "Good night"} />);
  expect(screen.getByText("Boa noite")).toBeTruthy();
  expect(screen.queryByText("Good morning")).toBeNull();
});

test("the examples open", () => {
  render(<><Basic /><Failed /></>);
  expect(screen.getByText(/We cannot deploy since Friday/)).toBeTruthy();
});
