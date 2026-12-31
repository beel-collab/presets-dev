"use client";

import { Avatar } from "@/components/presets/avatar";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@/components/presets/combobox";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";

interface Person {
  value: string;
  label: string;
  email: string;
}

const people: Person[] = [
  "Lena Hoff",
  "Owen Adams",
  "Paige Nash",
  "Sam Ortiz",
  "Jonas Weber",
  "Megan Parker",
  "Theo Laurent",
  "Ada Mason",
  "Ian Peters",
  "Nora Hughes",
  "Clara Lind",
  "Diego Ramos",
  "Leo Martens",
  "Helena Costa",
].map((name) => {
  const id = name.toLowerCase().replace(" ", ".");
  return { value: id, label: name, email: `${id}@example.com` };
});

// Replace this with a request to your server:
//   const response = await fetch(`/api/people?q=${encodeURIComponent(text)}`, { signal });
//   if (!response.ok) throw new Error("The people did not load.");
//   return response.json();
async function findPeople(text: string, signal: AbortSignal) {
  await new Promise((done) => setTimeout(done, 700));
  signal.throwIfAborted();
  // Matches the start of a first name, a last name or an email.
  return people.filter((person) => ` ${person.label} ${person.email}`.toLowerCase().includes(` ${text.toLowerCase()}`));
}

export default function ComboboxServer() {
  return (
    <Field name="owner" className="max-w-xs">
      <FieldLabel>Project owner</FieldLabel>
      <Combobox items={people.slice(0, 3)} search={findPeople} defaultValue={people[7]}>
        <ComboboxInput placeholder="Search by name or email" />
        <ComboboxContent empty="Nobody by that name or email.">
          {(person: Person) => (
            <ComboboxItem key={person.value} value={person}>
              <span className="flex min-w-0 items-center gap-2.5">
                <Avatar aria-hidden="true" name={person.label} size="sm" />
                <span className="grid min-w-0">
                  <span className="truncate">{person.label}</span>
                  <span className="truncate text-xs text-muted-foreground">{person.email}</span>
                </span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Only the owner can delete the project.</FieldDescription>
    </Field>
  );
}
