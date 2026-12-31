import { TextShimmer } from "@/components/presets/text-shimmer";

export default function TextShimmerHeading() {
  return (
    <div className="max-w-md text-center">
      <h2 className="text-2xl font-medium tracking-tight text-balance">
        <TextShimmer duration={3}>Putting your weekly report together</TextShimmer>
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">This takes about a minute. You can leave this page.</p>
    </div>
  );
}
