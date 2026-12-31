import { Button } from "@/components/presets/button";

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

export default function ButtonIcons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <Icon path="M12 5v14M5 12h14" />
        New project
      </Button>
      <Button variant="secondary">
        <Icon path="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
        Share
      </Button>
      <Button size="icon" variant="secondary" aria-label="Add a comment">
        <Icon path="M20 12a7.5 7.5 0 0 1-11 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12Z" />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Add to favorites">
        <Icon path="m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.1-5.5L4 9.7 9.6 9 12 4Z" />
      </Button>
    </div>
  );
}
