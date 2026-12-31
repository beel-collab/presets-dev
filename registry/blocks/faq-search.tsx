"use client";

import { type ReactNode, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/presets/accordion";
import { Button } from "@/components/presets/button";
import type { FaqQuestion } from "@/components/presets/faq";
import { SearchField } from "@/components/presets/search-field";

/** Without capitals and accents, so "resume" finds "Résumé". The length stays the same, which mark needs. */
const plain = (text: string) => [...text].map((letter) => letter.normalize("NFD")[0].toLowerCase()).join("");
const wordsOf = (search: string) => plain(search).split(/\s+/).filter(Boolean);

/** Paints the words people typed. */
function mark(text: ReactNode, words: string[]): ReactNode {
  if (typeof text !== "string" || !words.length) return text;
  const letters = [...text];
  const low = plain(text);
  const parts: ReactNode[] = [];
  let from = 0;
  while (from < letters.length) {
    const next = words.map((word) => ({ at: low.indexOf(word, from), size: word.length })).filter(({ at }) => at >= 0);
    if (!next.length) break;
    const { at, size } = next.reduce((best, one) => (one.at < best.at || (one.at === best.at && one.size > best.size) ? one : best));
    parts.push(letters.slice(from, at).join(""), <mark key={at} className="rounded-xs bg-yellow-soft text-yellow-ink">{letters.slice(at, at + size).join("")}</mark>);
    from = at + size;
  }
  return [...parts, letters.slice(from).join("")];
}

/** The questions of a Faq with a search field. Without a search they stand under their topics. */
export function FaqSearch({ questions }: { questions: FaqQuestion[] }) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string[]>([]);
  const words = wordsOf(search);

  const found = questions.filter(({ question, answer, topic = "" }) => {
    const text = plain(`${question} ${topic} ${typeof answer === "string" ? answer : ""}`);
    return words.every((word) => text.includes(word));
  });
  const topics = words.length ? [undefined] : [...new Set(questions.map(({ topic }) => topic))];

  function look(next: string) {
    setSearch(next);
    // The best answer is already open, so most people are done without a press.
    const nextWords = wordsOf(next);
    const first = nextWords.length ? questions.filter(({ question, answer }) => nextWords.every((word) => plain(`${question} ${typeof answer === "string" ? answer : ""}`).includes(word))).slice(0, 1) : [];
    setOpen(first.map(({ question }) => question));
  }

  return (
    <>
      <SearchField value={search} onValueChange={look} aria-label="Search the questions" placeholder="Type a word" className="mx-auto mt-8 max-w-xl [&_input]:h-11 [&_input]:text-base" />
      <p role="status" className={words.length ? "mt-3 text-center text-sm text-muted-foreground" : "sr-only"}>
        {words.length > 0 && (found.length === 1 ? "1 answer" : `${found.length || "No"} answers`)}
      </p>
      {found.length === 0 && (
        <div className="mt-6 text-center">
          <p className="text-lg font-medium wrap-anywhere">Nothing about “{search.trim()}”</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => look("")}>
            Show all questions
          </Button>
        </div>
      )}
      {topics.map((topic) => (
        <div key={topic ?? ""} className="mt-10 first-of-type:mt-8">
          {topic && <h3 className="text-sm font-medium text-muted-foreground">{topic}</h3>}
          <Accordion value={open} onValueChange={(next) => setOpen(next as string[])} multiple className={topic && "mt-2 border-t"}>
            {found
              .filter((one) => words.length > 0 || one.topic === topic)
              .map(({ question, answer }) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger as={topic ? "h4" : "h3"} className="py-4 text-base text-balance">
                    <span>{mark(question, words)}</span>
                  </AccordionTrigger>
                  <AccordionContent className="max-w-prose pb-4 text-base leading-7">{mark(answer, words)}</AccordionContent>
                </AccordionItem>
              ))}
          </Accordion>
        </div>
      ))}
    </>
  );
}
