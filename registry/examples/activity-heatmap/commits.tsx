import { ActivityHeatmap } from "@/components/presets/activity-heatmap";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";

// Sample numbers for one year. Replace them with your own counts.
const last = Date.UTC(2026, 11, 23);
const days = Object.fromEntries(
  Array.from({ length: 380 }, (_, back) => {
    const date = new Date(last - back * 86_400_000);
    const weekend = date.getUTCDay() % 6 === 0;
    const noise = ((back * 7919 + 13) % 101) / 101;
    const season = 0.55 + 0.45 * Math.sin((back - 40) / 38);
    const away = back > 128 && back < 146;
    const count = away ? 0 : Math.floor(noise * noise * 16 * season * (weekend ? 0.25 : 1) + (weekend ? 0 : noise * 1.8));
    return [date.toISOString().slice(0, 10), count];
  }),
);

export default function ActivityHeatmapCommits() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Paige Nash</CardTitle>
        <CardDescription>Commits in all Presets projects</CardDescription>
      </CardHeader>
      <CardContent>
        <ActivityHeatmap label="Commits by day" days={days} to="2026-12-23" unit={{ one: "commit", other: "commits" }} />
      </CardContent>
    </Card>
  );
}
