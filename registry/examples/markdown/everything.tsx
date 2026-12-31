import { Markdown } from "@/components/presets/markdown";

const text = `# Moving to the new office

We move on **Friday 14 March**. Most of it is *already packed*, and the ~~old printer~~ stays behind.

## Before Friday

- [x] Label your boxes
- [x] Back up the shared drive
- [ ] Hand in your old key
- [ ] Take your plants home

## On the day

1. Doors open at 8:00. Come in from the yard.
2. Find your desk on the floor plan.
   - Design and research sit by the window.
   - Support has the quiet room.
3. Plug in, then run this once:

   \`\`\`bash
   sudo office-setup --floor 3
   \`\`\`

---

> **Something missing?** Write to [the front desk](mailto:desk@example.com), or call \`204\`.`;

export default function MarkdownEverything() {
  return <Markdown text={text} className="w-full max-w-xl" />;
}
