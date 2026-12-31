"use client";

import { EnrichColumn } from "@/components/presets/enrich-column";
import { lookUp, rows, values } from "./sample";

export default function EnrichColumnFilled() {
  return <EnrichColumn className="max-w-4xl" label="Companies from last week" columns={["Company", "Website", "People"]} rows={rows} title="Built with" defaultPrompt="Which framework and database does this company use?" defaultValues={values} onFill={lookUp} />;
}
