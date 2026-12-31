import { ExpandableText } from "@/components/presets/expandable-text";

export default function ExpandableTextRelease() {
  return (
    <article className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <h3 className="font-semibold">Version 4.2</h3>
      <ExpandableText lines={6} moreLabel="Show all changes" lessLabel="Show fewer" about="version 4.2" className="mt-2 text-muted-foreground">
        <p>Checkout is one page now, and it remembers what people typed.</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-4">
          <li>The address stays filled in when people come back.</li>
          <li>Wrong card numbers show an error while typing.</li>
          <li>The total no longer jumps while the page loads.</li>
          <li>Receipts show the address of the order, not the newest one.</li>
          <li>
            Payments answer faster. The{" "}
            <a href="#payments" className="text-foreground underline underline-offset-4">
              payments page
            </a>{" "}
            explains how.
          </li>
          <li>Exports include the time zone.</li>
        </ul>
      </ExpandableText>
    </article>
  );
}
