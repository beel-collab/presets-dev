import { TraceViewer } from "@/components/presets/trace-viewer";
import { slow } from "./sample";

export default function TraceViewerSlow() {
  return <TraceViewer name="Sunday report" spans={slow} />;
}
