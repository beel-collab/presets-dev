import { JourneyFlow } from "@/components/presets/journey-flow";
import { firstVisit } from "./sample";

export default function JourneyFlowChosen() {
  return <JourneyFlow title="The first steps of new people" journeys={firstVisit} goal="Live app" depth={4} most={3} defaultSelected={{ step: 2, screen: "New project" }} />;
}
