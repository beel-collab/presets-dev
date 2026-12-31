"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { MentionInput, type MentionLists, type MentionValue } from "@/components/presets/mention-input";
import { MentionText } from "@/components/presets/mention-input-text";
import { trimMentions } from "@/components/presets/mention-input-value";

const people = [
  { id: "lena", name: "Lena Hoff", description: "Design" },
  { id: "owen", name: "Owen Adams", description: "Platform" },
  { id: "zoe", name: "Zoë Laurent", description: "Support" },
  { id: "sam", name: "Sam Ortiz", description: "Platform" },
  { id: "paige", name: "Paige Nash", description: "Product" },
  { id: "tomas", name: "Tomas Berg", description: "Mobile app" },
];
const issues = [
  { id: "i-2041", name: "2041", description: "The cart is empty after sign-in" },
  { id: "i-2049", name: "2049", description: "Search is slow on phones" },
  { id: "i-2052", name: "2052", description: "Wrong total on an invoice" },
];
const lists: MentionLists = {
  "@": { label: "People", items: people, icon: ({ name }) => <Avatar name={name} size="sm" /> },
  "#": { label: "Issues", items: issues },
};

const start: MentionValue = {
  text: "@Owen Adams the fix for #2041 goes live at 9.\nPlease look at the errors for an hour after that.",
  mentions: [
    { sign: "@", id: "owen", name: "Owen Adams", start: 0 },
    { sign: "#", id: "i-2041", name: "2041", start: 23 },
  ],
};

export default function MentionInputBasic() {
  const [note, setNote] = useState(start);
  const [isSaved, setIsSaved] = useState(false);

  if (isSaved) {
    return (
      <div className="w-full max-w-md rounded-xl bg-muted p-4 text-sm leading-6">
        <MentionText value={note} />
        <Button autoFocus variant="secondary" size="sm" className="mt-3" onClick={() => setIsSaved(false)}>
          Change note
        </Button>
      </div>
    );
  }
  return (
    <form
      className="flex w-full max-w-md flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        // Save the text and the mentions together: JSON.stringify(trimMentions(note)).
        setNote(trimMentions(note));
        setIsSaved(true);
      }}
    >
      <Field name="note">
        <FieldLabel>Note for the next person on call</FieldLabel>
        <MentionInput lists={lists} value={note} onValueChange={setNote} placeholder="What should they know?" />
        <FieldDescription>Type @ for a person or # for an issue.</FieldDescription>
      </Field>
      <Button type="submit" disabled={!note.text.trim()}>
        Save note
      </Button>
    </form>
  );
}
