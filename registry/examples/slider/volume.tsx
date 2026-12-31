import { Slider } from "@/components/presets/slider";

export default function SliderVolume() {
  return (
    <div className="flex w-full max-w-xs items-center gap-3 text-muted-foreground">
      <Speaker />
      <Slider aria-label="Volume" defaultValue={0.6} max={1} step={0.01} largeStep={0.1} format={{ style: "percent" }} />
      <Speaker loud />
    </div>
  );
}

function Speaker({ loud = false }: { loud?: boolean }) {
  return (
    <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6.5 9H3v6h3.5l4.5 4Z" />
      {loud && <path d="M15 9a4.2 4.2 0 0 1 0 6M18 6a8.5 8.5 0 0 1 0 12" />}
    </svg>
  );
}
