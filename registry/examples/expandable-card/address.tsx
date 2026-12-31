import { ExpandableCard } from "@/components/presets/expandable-card";

// Sample notes. Each `href` is the page of the note, for people who open it in a new tab.
const notes = [
  { href: "#shared-drafts", title: "Drafts can be shared", note: "18 December", text: ["Everyone in a project now sees a draft as soon as you share it. Before, they had to wait until it was finished.", "Comments on a draft stay when you publish it. People who only have the link can read, but not comment."] },
  { href: "#faster-search", title: "Search finds words in files", note: "11 December", text: ["Search now also looks inside PDF files and scans. It shows the page where the word is.", "Files that were added before December are read one after another. That takes until the end of the month."] },
];

export default function ExpandableCardAddress() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {notes.map(({ href, title, note, text }) => (
        <ExpandableCard key={href} href={href} title={title} note={note}>
          {text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </ExpandableCard>
      ))}
    </div>
  );
}
