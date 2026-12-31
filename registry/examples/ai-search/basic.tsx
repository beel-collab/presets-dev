"use client";

import { AiSearch } from "@/components/presets/ai-search";
import { firstSearch, searchWithAnswer } from "./sample";

export default function AiSearchBasic() {
  return <AiSearch search={searchWithAnswer} defaultSearch={firstSearch} suggestions={firstSearch.more} />;
}
