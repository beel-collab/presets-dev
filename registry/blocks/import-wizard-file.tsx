"use client";

import { type ReactNode, useEffect, useEffectEvent, useState } from "react";
import { FileUpload } from "@/components/presets/file-upload";
import { type CsvRow, decodeText, readCsv, writeCsv } from "@/components/presets/import-wizard-csv";
import type { ImportField } from "@/components/presets/import-wizard-fields";

export function saveFile(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export interface ImportedFile {
  name: string;
  size: number;
  rows: CsvRow[];
}

interface ImportFileProps {
  file?: ImportedFile;
  fields: ImportField[];
  /** What is in it, such as "customers", for the names of the files. */
  name: string;
  sampleFile?: string;
  onFile: (file: ImportedFile) => void;
}

/** Takes a file, or rows that were copied from a spreadsheet. */
export function ImportFile({ file, fields, name: many, sampleFile, onFile }: ImportFileProps) {
  const [problem, setProblem] = useState("");

  function take(name: string, size: number, text: string) {
    const rows = readCsv(text);
    if (rows.length < 2) throw new Error("There are no rows in this file.");
    onFile({ name, size, rows });
  }

  const paste = useEffectEvent((event: ClipboardEvent) => {
    const text = event.clipboardData?.getData("text/plain") ?? "";
    if (event.defaultPrevented || !text.trim().includes("\n") || (event.target as Element).closest?.("input, textarea, [contenteditable]")) return;
    event.preventDefault();
    try {
      take("Pasted rows", text.length, text);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "These rows cannot be read.");
    }
  });
  useEffect(() => {
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, []);

  return (
    <>
      <FileUpload
        maxFiles={1}
        maxSize={20_000_000}
        accept=".csv,.tsv,.txt"
        hint="CSV, up to 20 MB. You can also paste rows from a spreadsheet."
        defaultFiles={file && [{ name: file.name, size: file.size, result: "read" }]}
        upload={async (chosen) => {
          setProblem("");
          take(chosen.name, chosen.size, decodeText(new Uint8Array(await chosen.arrayBuffer())));
          return "read";
        }}
      />
      {problem && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {problem}
        </p>
      )}
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <TextButton onClick={() => saveFile(`${many}-template.csv`, writeCsv([fields.map(({ label }) => label)]))}>Download a template</TextButton>
        {sampleFile && <TextButton onClick={() => take(`${many}.csv`, sampleFile.length, sampleFile)}>Try a sample file</TextButton>}
      </p>
    </>
  );
}

export function TextButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative cursor-pointer rounded-sm text-left underline decoration-foreground/30 underline-offset-4 outline-ring after:absolute after:-inset-1.5 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}
