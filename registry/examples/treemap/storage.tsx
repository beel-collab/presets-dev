import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { Treemap } from "@/components/presets/treemap";

const storage = [
  {
    label: "Videos",
    parts: [
      { label: "Product demos", value: 148 },
      { label: "Customer calls", parts: [{ label: "January", value: 31 }, { label: "February", value: 27 }, { label: "March", value: 38 }] },
      { label: "Event talks", value: 52 },
      { label: "Drafts", value: 19 },
    ],
  },
  {
    label: "Photos",
    parts: [
      { label: "Shop", value: 86 },
      { label: "Team", value: 41 },
      { label: "Press", value: 24 },
      { label: "Old logos", value: 7 },
    ],
  },
  { label: "Backups", parts: [{ label: "Daily", value: 58 }, { label: "Weekly", value: 44 }] },
  { label: "Design files", value: 73 },
  { label: "Documents", parts: [{ label: "Contracts", value: 14 }, { label: "Slides", value: 11 }, { label: "Reports", value: 6 }] },
  { label: "Mail", value: 22 },
];

export default function TreemapStorage() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Storage</CardTitle>
        <CardDescription>Press a folder to look inside.</CardDescription>
      </CardHeader>
      <CardContent>
        <Treemap label="Storage by folder" wholeName="All files" data={storage} format={{ style: "unit", unit: "gigabyte" }} className="h-96" />
      </CardContent>
    </Card>
  );
}
