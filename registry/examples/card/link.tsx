import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";

export default function CardLink() {
  return (
    <Card className="group relative w-full max-w-sm gap-4 transition-shadow hover:shadow-(--shadow-popup)">
      <span className="grid size-11 place-items-center rounded-lg bg-chosen text-chosen-ink">
        <svg viewBox="0 0 24 24" className="size-5.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 7v13M12 7c-1.5-1.8-4-2.5-8-2.5v13c4 0 6.5.7 8 2.5 1.5-1.8 4-2.5 8-2.5v-13c-4 0-6.5.7-8 2.5" />
        </svg>
      </span>
      <CardHeader>
        <CardTitle as="h4">
          <a
            href="https://react.dev/learn"
            className="outline-ring after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2"
          >
            Learn React
          </a>
        </CardTitle>
        <CardDescription>The whole card can be clicked, with one real link inside.</CardDescription>
      </CardHeader>
    </Card>
  );
}
