import { LineChart } from "@/components/presets/line-chart";

// The months that have not happened yet have no number, so the line stops in September.
const signUps = [
  { label: "Jan", value: 120, previous: 90 },
  { label: "Feb", value: 145, previous: 95 },
  { label: "Mar", value: 160, previous: 110 },
  { label: "Apr", value: 158, previous: 130 },
  { label: "May", value: 190, previous: 128 },
  { label: "Jun", value: 214, previous: 140 },
  { label: "Jul", value: 205, previous: 155 },
  { label: "Aug", value: 236, previous: 150 },
  { label: "Sep", value: 251, previous: 171 },
  { label: "Oct", value: null, previous: 180 },
  { label: "Nov", value: null, previous: 176 },
  { label: "Dec", value: null, previous: 192 },
];

export default function LineChartUnfinished() {
  return <LineChart label="Sign-ups by month" data={signUps} names={{ value: "This year", previous: "Last year" }} />;
}
