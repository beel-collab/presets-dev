"use client";

import { useRef, useState } from "react";
import { AiSearchBar, type AiSearchBarResult } from "@/components/presets/ai-search-bar";
import { findAnswer, findPages } from "./sample";

interface Search {
  results?: AiSearchBarResult[];
  answer?: string;
  sources?: string[];
  writing?: boolean;
}

const first = "webhook arrives twice";
const wait = (time: number) => new Promise((done) => setTimeout(done, time));

export default function AiSearchBarBasic() {
  const [search, setSearch] = useState<Search>({ results: findPages(first), answer: findAnswer(first)?.text, sources: findAnswer(first)?.sources });
  const newest = useRef("");

  // Stands in for your server. The pages come first, and the answer follows word by word.
  async function run(query: string) {
    newest.current = query;
    setSearch({});
    await wait(250);
    if (newest.current !== query) return;
    const results = findPages(query);
    const answer = findAnswer(query);
    setSearch({ results, writing: Boolean(answer) });
    if (!answer) return;
    await wait(700);
    for (let end = 0; end < answer.text.length; end += 6) {
      if (newest.current !== query) return;
      setSearch({ results, sources: answer.sources, answer: answer.text.slice(0, end), writing: true });
      await wait(30);
    }
    if (newest.current === query) setSearch({ results, sources: answer.sources, answer: answer.text });
  }

  return <AiSearchBar defaultValue={first} onSearch={run} {...search} className="max-w-2xl" />;
}
