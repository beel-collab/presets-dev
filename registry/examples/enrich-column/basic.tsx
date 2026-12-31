"use client";

import { EnrichColumn } from "@/components/presets/enrich-column";
import { lookUp, rows } from "./sample";

export default function EnrichColumnBasic() {
  return <EnrichColumn className="max-w-4xl" label="Companies" columns={["Company", "Website", "People"]} rows={rows} title="Built with" defaultPrompt="Which framework and database does this company use? Say where you found it." onFill={lookUp} />;
}
