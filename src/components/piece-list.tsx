"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { SearchField } from "@/components/presets/search-field";

export interface Group {
  title: string;
  items: { name: string; title: string; words: string }[];
}

/** All pieces by group, with a search. */
export function PieceList({ groups }: { groups: Group[] }) {
  const [search, setSearch] = useState("");
  const wanted = useDeferredValue(search).toLowerCase().trim();
  const found = groups.map(({ title, items }) => ({ title, items: items.filter(({ words }) => words.includes(wanted)) })).filter(({ items }) => items.length > 0);
  return (
    <>
      <SearchField aria-label="Search the pieces" placeholder="Search" value={search} onValueChange={setSearch} className="mt-6 max-w-sm" />
      {found.map(({ title, items }) => (
        <section key={title} className="mt-10">
          <h2 className="mb-3 text-lg font-semibold">{title}</h2>
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <li key={item.name}>
                <Link href={`/${item.name}`} className="block truncate rounded-sm py-1.5 text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2">
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {found.length === 0 && <p className="mt-10 text-muted-foreground">Nothing with these words.</p>}
    </>
  );
}
