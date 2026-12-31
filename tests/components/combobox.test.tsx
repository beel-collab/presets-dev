import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@/components/presets/combobox";

interface Person {
  value: string;
  label: string;
  email: string;
}
const lena = { value: "lena", label: "Lena Hoff", email: "lena.hoff@example.com" };
const owen = { value: "owen", label: "Owen Adams", email: "owen@example.com" };

test("Enter right after typing does not choose somebody from the old list", async () => {
  const change = vi.fn();
  render(
    <Combobox<Person> items={[lena, owen]} search={async (text) => [lena, owen].filter(({ label }) => label.toLowerCase().includes(text))} onValueChange={change}>
      <ComboboxInput aria-label="Owner" />
      <ComboboxContent>
          {(person: Person) => (
            <ComboboxItem key={person.value} value={person}>
              {person.label} {person.email}
            </ComboboxItem>
          )}
      </ComboboxContent>
    </Combobox>,
  );
  const input = screen.getByRole("combobox", { name: "Owner" });
  await userEvent.click(input);
  await userEvent.keyboard("ow{Enter}");
  expect(change).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.queryByRole("option", { name: /Lena/ })).toBeNull());
  await userEvent.keyboard("{Enter}");
  expect(change).toHaveBeenLastCalledWith(owen, expect.anything());
});
