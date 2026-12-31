"use client";

import { FileBrowser, type UploadFile } from "@/components/presets/file-browser";
import { files } from "./sample";

// Stands in for your server.
const save = () => new Promise((resolve) => setTimeout(resolve, 400));

// Stands in for your server.
const upload: UploadFile = (file, item, { signal, onProgress }) =>
  new Promise((resolve) => {
    let part = 0;
    const timer = setInterval(() => {
      part += 0.12;
      onProgress(Math.min(part, 1));
      if (part < 1) return;
      clearInterval(timer);
      resolve();
    }, 120);
    signal.addEventListener("abort", () => clearInterval(timer));
  });

export default function FileBrowserBasic() {
  return <FileBrowser files={files} onSave={save} onUpload={upload} />;
}
