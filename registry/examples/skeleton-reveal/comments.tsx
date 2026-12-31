"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { SkeletonPiece, SkeletonReveal } from "@/components/presets/skeleton-reveal";

const comments = [
  { name: "Lena Hoff", when: "10 min", text: "The second page is much clearer now." },
  { name: "Owen Adams", when: "1 h", text: "Can we move the price table up? People who called this week all asked about it first, and two of them never found it at the bottom of the page." },
  { name: "Paige Nash", when: "3 h", text: "I checked the numbers for May. They are right." },
];

export default function SkeletonRevealComments() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="grid w-full max-w-md justify-items-center gap-5">
      <SkeletonReveal loading={loading} label="Loading comments" className="grid gap-6">
        {/* Nobody knows how long a comment is before it is here. The box grows or shrinks to fit. */}
        {comments.map(({ name, when, text }) => (
          <div key={name} className="flex gap-3 text-sm">
            <SkeletonPiece shape="size-9 rounded-full" className="shrink-0">
              <Avatar name={name} className="size-9" />
            </SkeletonPiece>
            <div className="min-w-0 flex-1">
              <SkeletonPiece lines={1} shape="w-28">
                <span className="font-medium">{name}</span> <span className="text-muted-foreground">{when}</span>
              </SkeletonPiece>
              <SkeletonPiece lines={2} className="mt-0.5">
                <p>{text}</p>
              </SkeletonPiece>
            </div>
          </div>
        ))}
      </SkeletonReveal>
      <Button variant="secondary" size="sm" onClick={() => setLoading(!loading)}>
        {loading ? "Show the comments" : "Load again"}
      </Button>
    </div>
  );
}
