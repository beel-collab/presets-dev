import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PhoneInput } from "@/components/presets/phone-input";
import { flagOf } from "@/components/presets/phone-input-countries";

test("common countries come first, and each country is in the list once", async () => {
  render(<PhoneInput aria-label="Phone" commonCountries={["GB", "CA"]} />);
  fireEvent.click(screen.getByRole("combobox", { name: /^Country/ }));
  const names = (await screen.findAllByRole("option")).map((option) => option.textContent ?? "");
  expect(names[0]).toContain("United Kingdom");
  expect(names[1]).toContain("Canada");
  expect(names.filter((name) => name.includes("Canada")).length).toBe(1);
});

test("a flag comes from the two letters", () => {
  expect(flagOf("DE")).toBe("🇩🇪");
  expect(flagOf("Other")).toBe("Other");
});
