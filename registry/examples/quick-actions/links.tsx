"use client";

import { QuickActions } from "@/components/presets/quick-actions";
import { photos } from "@/registry/examples/cover-flow/photos";

const actions = [
  { label: "Call us", icon: <Icon path="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />, href: "#call" },
  { label: "Book a demo", icon: <Icon path="M5 5h14v15H5zM5 10h14M9 3v4M15 3v4" />, href: "#visit" },
  { label: "Write to us", icon: <Icon path="M4 5h16v12H9l-5 4z" />, href: "#write" },
];

export default function QuickActionsLinks() {
  return (
    <figure className="relative h-96 w-full max-w-xl overflow-hidden rounded-2xl border">
      <img src={photos.lake(1152, 768)} alt="A turquoise lake between dark trees and steep mountains" className="size-full object-cover" />
      <QuickActions
        className="absolute"
        label="Talk to us"
        icon={<Icon path="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.4A8 8 0 1 1 20 11.5Z" />}
        actions={actions}
      />
    </figure>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
