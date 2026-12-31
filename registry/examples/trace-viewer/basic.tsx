import { TraceViewer } from "@/components/presets/trace-viewer";
import { spans } from "./sample";

export default function TraceViewerBasic() {
  return <TraceViewer name="POST /answer" note="today at 9:41 AM" spans={spans} />;
}
