"use client";

import { FileUpload, type Upload } from "@/components/presets/file-upload";

// This one fails the first time, to show what people see then. Replace it with your own upload.
const failed = new Set<string>();
const upload: Upload = async (file, { signal, onProgress }) => {
  for (let share = 0; share < 1; share += 0.1) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    signal.throwIfAborted();
    onProgress(share);
    if (share > 0.5 && !failed.has(file.name)) {
      failed.add(file.name);
      throw new Error("Connection lost.");
    }
  }
  return `files/${encodeURIComponent(file.name)}`;
};

export default function FileUploadSaved() {
  return (
    <FileUpload
      className="max-w-md"
      upload={upload}
      wholePage={false}
      hint="Up to 10 files"
      maxFiles={10}
      defaultFiles={[
        { name: "Security report 2026.pdf", size: 482_133, result: "files/81" },
        { name: "Screenshots of every page before the redesign, light and dark, all sizes.zip", size: 48_230_144, result: "files/82" },
      ]}
    />
  );
}
