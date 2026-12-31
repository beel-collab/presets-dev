"use client";

import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { FileUpload, type Upload } from "@/components/presets/file-upload";

// Replace with your own upload.
const upload: Upload = async (file, { signal, onProgress }) => {
  for (let share = 0; share < 1; share += 0.2) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    signal.throwIfAborted();
    onProgress(share);
  }
  return file.name.replaceAll(" ", "-");
};

export default function FileUploadSingle() {
  return (
    <Field name="contacts" className="max-w-sm">
      <FieldLabel>Import contacts</FieldLabel>
      <FileUpload upload={upload} accept=".csv" maxFiles={1} wholePage={false} />
      <FieldError />
    </Field>
  );
}
