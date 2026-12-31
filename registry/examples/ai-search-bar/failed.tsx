"use client";

import { useState } from "react";
import { AiSearchBar } from "@/components/presets/ai-search-bar";
import { findPages } from "./sample";

export default function AiSearchBarFailed() {
  const [query, setQuery] = useState("rate limit");
  return <AiSearchBar defaultValue={query} onSearch={setQuery} results={findPages(query)} failed names={{ label: "Search the docs" }} className="max-w-lg" />;
}
