"use client";

import { Avatar } from "@/components/presets/avatar";
import { Field, FieldLabel } from "@/components/presets/field";
import { MentionInput, type MentionItem, type MentionLists } from "@/components/presets/mention-input";

const everybody: MentionItem[] = [
  "Lena Hoff",
  "Owen Adams",
  "Paige Nash",
  "Sam Ortiz",
  "Jonas Lindqvist",
  "Megan Parker",
  "Theo Laurent",
  "Ada Mason",
  "José García",
  "Nora Hughes",
  "Clara Lind",
  "Leo Martens",
  "Helena Costa",
].map((name) => ({ id: name.toLowerCase().replace(" ", "."), name }));

// Replace this with a request to your server:
//   const response = await fetch(`/api/people?q=${encodeURIComponent(text)}`, { signal });
//   if (!response.ok) throw new Error("The people did not load.");
//   return response.json();
async function findPeople(text: string, signal: AbortSignal) {
  await new Promise((done) => setTimeout(done, 600));
  signal.throwIfAborted();
  const plain = (words: string) => words.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return everybody.filter(({ name }) => ` ${plain(name)}`.includes(` ${plain(text)}`));
}

const lists: MentionLists = {
  "@": {
    label: "People",
    // The ones you write to most, before anything is typed.
    items: everybody.slice(0, 3),
    search: findPeople,
    icon: ({ name }) => <Avatar name={name} size="sm" />,
  },
};

export default function MentionInputServer() {
  return (
    <Field name="update" className="max-w-md">
      <FieldLabel>Project update</FieldLabel>
      <MentionInput lists={lists} placeholder="Type @ and a name, such as “jo”" />
    </Field>
  );
}
