"use client";

import { TextEditor } from "@/components/presets/text-editor";

const notes = `## Notes from the kickoff

The new site goes live on **Monday, 4 May**. Until then the old one stays.

- Owen checks the [code samples](https://presets.dev/docs)
- Lena writes the page about approvals
- ~~Record new videos~~ We have enough

> Please send the last texts by Friday, so there is time to read them.`;

export default function TextEditorBasic() {
  return <TextEditor views aria-label="Meeting notes" defaultValue={notes} placeholder="Write something" className="max-w-2xl" />;
}
