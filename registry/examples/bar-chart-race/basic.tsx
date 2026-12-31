import { BarChartRace } from "@/components/presets/bar-chart-race";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { projects, years } from "./sample";

export default function BarChartRaceBasic() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle className="text-balance">How TypeScript and Python passed JavaScript</CardTitle>
        <CardDescription className="text-balance">Projects on our platform by language, in thousands</CardDescription>
      </CardHeader>
      <BarChartRace label="Projects by language, in thousands" data={projects} moments={years} autoPlay />
    </Card>
  );
}
