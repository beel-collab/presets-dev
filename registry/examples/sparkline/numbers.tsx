import { Sparkline } from "@/components/presets/sparkline";

export default function SparklineNumbers() {
  return (
    <dl className="grid w-full max-w-lg grid-cols-1 gap-8 sm:grid-cols-2">
      <div>
        <dt className="text-sm text-muted-foreground">Runs today</dt>
        <dd className="mt-1 flex items-end gap-4">
          <span className="text-3xl leading-none font-semibold tracking-tight">347</span>
          <Sparkline label="Runs by hour" variant="bars" last values={[12, 9, 14, 22, 31, 38, 44, 41, 36, 47, 53]} className="h-8 w-28" />
        </dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Answer time</dt>
        <dd className="mt-1 flex items-end gap-4">
          <span className="text-3xl leading-none font-semibold tracking-tight">214 ms</span>
          <Sparkline label="Answer time by hour, in milliseconds" extremes values={[208, 205, 201, 198, 202, 209, 216, 224, 228, 223, 219, 214]} className="h-8 w-28 text-chart-2" />
        </dd>
      </div>
    </dl>
  );
}
