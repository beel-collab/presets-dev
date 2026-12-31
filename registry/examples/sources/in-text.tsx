"use client";

import { SourceMark, Sources } from "@/components/presets/sources";

const sources = [
  { url: "https://presets.example/files/hosting-contract", title: "Contract with the hosting company", site: "Your files", text: "Either side can end the contract at the end of a month, with three months of notice." },
  { url: "https://presets.example/files/hosting-email", title: "Their email from 4 May", site: "Your files" },
];

export default function SourcesInText() {
  return (
    <p className="max-w-md text-sm leading-relaxed">
      <Sources sources={sources}>
        You can leave at the end of August if you write before the end of May
        <SourceMark number={1} />. They already agreed to keep the backups until December
        <SourceMark number={2} />.
      </Sources>
    </p>
  );
}
