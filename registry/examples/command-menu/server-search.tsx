"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { CommandMenu, type CommandItem } from "@/components/presets/command-menu";

// Sample content. Your server has the real documents.
const documents = ["Checkout plan", "Checkout research, round two", "Hiring plan", "Holiday calendar", "How we write", "Launch plan for spring"];

export default function CommandMenuServerSearch() {
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<{ search: string; items: CommandItem[] }>({ search: "", items: [] });
  const [chosen, setChosen] = useState("");

  useEffect(() => {
    if (!search) return;
    // Waits until people stop typing. Replace the search below with a request to your server.
    const timer = setTimeout(() => {
      const titles = documents.filter((title) => title.toLowerCase().includes(search.toLowerCase()));
      setFound({ search, items: titles.map((title) => ({ id: title, title, onSelect: () => setChosen(title) })) });
    }, 600);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="flex flex-col items-center gap-4">
      <CommandMenu
        hotkey={false}
        trigger={<Button variant="secondary">Find a document</Button>}
        placeholder="Find a document"
        groups={[
          { items: [{ id: "new", title: "New document", keywords: "create write", onSelect: () => setChosen("New document") }] },
          { title: "Documents", searched: true, items: search ? found.items : [] },
        ]}
        onSearchChange={(next) => setSearch(next.trim())}
        loading={search !== "" && found.search !== search}
      />
      <p role="status" className="h-5 text-sm text-muted-foreground">
        {chosen}
      </p>
    </div>
  );
}
