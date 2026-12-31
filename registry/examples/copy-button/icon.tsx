import { CopyButton } from "@/components/presets/copy-button";

const message = `Hi Owen,

The new prices start on October 1. Your plan stays the same until it renews.

Lena`;

export default function CopyButtonIcon() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="flex items-center justify-between border-b py-1.5 ps-4 pe-1.5">
        <h3 className="text-sm font-semibold">Suggested reply</h3>
        <CopyButton value={message} aria-label="Copy the reply" />
      </div>
      <p className="p-4 text-sm leading-6 whitespace-pre-line text-muted-foreground">{message}</p>
    </div>
  );
}
