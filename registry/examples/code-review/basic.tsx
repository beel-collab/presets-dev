"use client";

import { CodeReview } from "@/components/presets/code-review";
import { change, files, threads, viewer } from "./sample";

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 700));

export default function CodeReviewBasic() {
  return <CodeReview change={change} files={files} threads={threads} viewer={viewer} onSend={save} onUpdate={save} />;
}
