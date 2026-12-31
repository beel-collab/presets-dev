"use client";

import { DocumentReader } from "@/components/presets/document-reader";
import { Invoice, sums, title, values } from "./sample";

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function DocumentReaderBasic() {
  return (
    <DocumentReader title={title} values={values} sums={sums} onSave={save}>
      <Invoice />
    </DocumentReader>
  );
}
