import { ActivityHeatmap } from "@/components/presets/activity-heatmap";

// Minutes of training. Weeks start on Monday.
const minutes = {
  "2026-01-05": 30, "2026-01-07": 45, "2026-01-10": 60, "2026-01-14": 40, "2026-01-19": 35, "2026-01-21": 50, "2026-01-25": 90,
  "2026-02-02": 40, "2026-02-04": 45, "2026-02-08": 75, "2026-02-11": 50, "2026-02-13": 30, "2026-02-18": 55, "2026-02-22": 110,
  "2026-03-01": 95, "2026-03-04": 45, "2026-03-06": 40, "2026-03-11": 60, "2026-03-15": 120, "2026-03-18": 50, "2026-03-20": 35,
  "2026-03-25": 60, "2026-03-29": 130, "2026-04-01": 45, "2026-04-03": 40, "2026-04-08": 65, "2026-04-12": 150, "2026-04-15": 50,
};

export default function ActivityHeatmapHalfYear() {
  return <ActivityHeatmap label="Training by day" days={minutes} to="2026-04-16" weeks={16} weekStart={1} unit={{ one: "minute", other: "minutes" }} className="max-w-xs" />;
}
