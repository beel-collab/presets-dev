"use client";

import { TreeView } from "@/components/presets/tree-view";

const files = [
  {
    id: "brand",
    name: "Brand",
    children: [
      { id: "logo", name: "Logo.svg" },
      { id: "colors", name: "Colors.pdf" },
      {
        id: "photos",
        name: "Photos",
        children: [
          { id: "team", name: "Team in Lisbon.jpg" },
          { id: "office", name: "Office.jpg" },
        ],
      },
    ],
  },
  {
    id: "launch",
    name: "Spring launch",
    children: [
      { id: "plan", name: "Plan.docx" },
      { id: "budget", name: "Budget.xlsx" },
    ],
  },
  { id: "archive", name: "Archive", children: [] },
  { id: "notes", name: "Meeting notes.md" },
];

export default function TreeViewBasic() {
  return (
    <div className="w-full max-w-xs">
      <TreeView
        label="Files"
        items={files}
        defaultExpanded={["brand", "photos"]}
        defaultSelected="team"
        onRename={() => {
          // Save the new name here. Throw an error to bring the old name back.
        }}
        className="min-h-80"
      />
    </div>
  );
}
