"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Markdown } from "@/components/presets/markdown";
import { renderSource, type Source, SourceList, Sources } from "@/components/presets/sources";

/** Sample content. Replace it with what your search finds. */
const found: Source[] = [
  {
    url: "https://www.postgresql.org/docs/current/sql-createindex.html",
    title: "CREATE INDEX",
    site: "PostgreSQL docs",
    text: "PostgreSQL will build the index without taking any locks that prevent concurrent inserts, updates, or deletes on the table.",
  },
  {
    url: "https://presets.example/wiki/database-changes",
    title: "How we change the database",
    site: "Presets wiki",
    text: "Every change runs on staging first. Changes to the orders table go live before 8:00.",
  },
  {
    url: "https://www.postgresql.org/docs/current/sql-reindex.html",
    title: "REINDEX",
    site: "PostgreSQL docs",
    text: "REINDEX rebuilds an index using the data stored in the index's table, replacing the old copy of the index.",
  },
];

const answer =
  "Yes, you can add the index while the shop is open. With `CONCURRENTLY`, people can **still place orders** while it is built [1]. Try it on staging first, and run it before 8:00 [2].\n\nIf it stops halfway, rebuild it [1][3].";

export default function SourcesBasic() {
  const [length, setLength] = useState(answer.length);
  const streaming = length < answer.length;
  // The sources arrive one after the other, a little behind the text.
  const sources = streaming ? found.slice(0, Math.floor(length / 80)) : found;

  // A fake stream. Replace it with the text your server sends.
  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setLength(length + 3), 24);
    return () => clearTimeout(timer);
  }, [streaming, length]);

  return (
    <div className="flex min-h-72 w-full max-w-xl flex-col items-start justify-between gap-6">
      <div className="flex w-full flex-col gap-5">
        <Sources sources={sources}>
          <Markdown text={answer.slice(0, length)} streaming={streaming} renderSource={renderSource} />
          <SourceList loading={streaming} />
        </Sources>
      </div>
      <Button variant="secondary" size="sm" disabled={streaming} focusableWhenDisabled onClick={() => setLength(0)}>
        Watch it arrive
      </Button>
    </div>
  );
}
