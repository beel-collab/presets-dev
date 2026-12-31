"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { EmptyPicture } from "@/components/presets/empty-picture";
import { EmptyState } from "@/components/presets/empty-state";
import { SearchField } from "@/components/presets/search-field";

const notes = ["Release notes 4.12", "Plan for the new checkout", "Questions for Lena Hoff", "How we review code"];

export default function EmptyPictureSearch() {
  const [words, setWords] = useState("invoice");
  const field = useRef<HTMLInputElement>(null);
  const found = notes.filter((note) => note.toLowerCase().includes(words.trim().toLowerCase()));

  return (
    <div className="w-full max-w-md rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <SearchField ref={field} aria-label="Search notes" value={words} onValueChange={setWords} />
      {found.length > 0 ? (
        <ul className="mt-2 divide-y text-sm">
          {found.map((note) => (
            <li key={note} className="px-2 py-3">
              {note}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          kind="no-results"
          className="pt-8 pb-6"
          art={<EmptyPicture kind="no-results" text={words} />}
          title={`No notes with “${words}”`}
          description="Check the spelling, or look at all your notes."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setWords("");
                field.current?.focus();
              }}
            >
              Show all notes
            </Button>
          }
        />
      )}
    </div>
  );
}
