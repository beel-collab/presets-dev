"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { FileUpload, type Upload } from "@/components/presets/file-upload";
import { photos } from "@/registry/examples/cover-flow/photos";

const megabyte = 1024 * 1024;
const files = [
  { name: "launch-cover.jpg", size: 1.8 * megabyte, result: "files/31", preview: photos.dune(80, 80) },
  new File([new Uint8Array(3.6 * megabyte)], "product-demo.mp4", { type: "video/mp4" }),
  new File([new Uint8Array(0.4 * megabyte)], "press-release.pdf", { type: "application/pdf" }),
];

// Stands in for your server. The press release fails once, so you can try again.
const failed = new Set<string>();
const upload: Upload = async (file, { signal, onProgress }) => {
  const isVideo = file.name.endsWith(".mp4");
  for (let share = isVideo ? 0.4 : 0.1; share < 1; share += isVideo ? 0.01 : 0.1) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    signal.throwIfAborted();
    if (file.name === "press-release.pdf" && !failed.has(file.name)) {
      failed.add(file.name);
      throw new Error("Connection lost.");
    }
    onProgress(share);
  }
  return `files/${encodeURIComponent(file.name)}`;
};

export default function FileUploadBasic() {
  const [sent, setSent] = useState("");

  return (
    <Form
      className="flex w-full max-w-md flex-col gap-5"
      onFormSubmit={(values) => {
        const count = String(values.files).split(" ").filter(Boolean).length;
        setSent(`Sent with ${count} ${count === 1 ? "file" : "files"}.`);
      }}
    >
      <Field name="files">
        <FieldLabel>Files for the launch page</FieldLabel>
        <FileUpload upload={upload} accept="image/*,video/*,.pdf" maxSize={10 * megabyte} maxFiles={6} defaultFiles={files} />
        <FieldError />
      </Field>
      <Button type="submit" className="self-start">
        Send for review
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {sent}
      </p>
    </Form>
  );
}
