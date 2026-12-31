import { EmptyPicture, type EmptyPictureKind } from "@/components/presets/empty-picture";
import { EmptyState } from "@/components/presets/empty-state";

const states: { kind: EmptyPictureKind; inside: string; title: string; text: string }[] = [
  { kind: "loading", inside: "", title: "Loading your issues", text: "This takes a few seconds the first time." },
  { kind: "error", inside: "Issues", title: "Your issues did not load", text: "The server gave no answer. Nothing is lost." },
  { kind: "no-results", inside: "login timeout", title: "No issues match “login timeout”", text: "Try other words, or look in closed issues." },
  { kind: "offline", inside: "Release notes 4.12", title: "You are offline", text: "Your changes are safe on this device." },
  { kind: "all-done", inside: "Look up the tax rate once", title: "No reviews are waiting", text: "New pull requests show up here." },
  { kind: "not-found", inside: "presets.dev/docs/instal", title: "This page does not exist", text: "It was moved, or the link has a typo." },
];

export default function EmptyPictureBasic() {
  return (
    <div className="@container w-full max-w-3xl">
      <div className="grid gap-4 @lg:grid-cols-2">
        {states.map(({ kind, inside, title, text }) => (
          <EmptyState key={kind} className="rounded-2xl bg-card py-8 shadow-(--shadow-box)" art={<EmptyPicture kind={kind} text={inside || undefined} />} title={title} description={text} />
        ))}
      </div>
    </div>
  );
}
