import { DrawingPad } from "@/components/presets/drawing-pad";
import { sketch } from "./sample";

export default function DrawingPadBasic() {
  return (
    <div className="w-full max-w-2xl">
      <h3 className="font-semibold">What should the page look like?</h3>
      <p className="mt-0.5 mb-4 text-sm text-muted-foreground">A small sketch says more than a long ticket.</p>
      <DrawingPad defaultValue={sketch} />
    </div>
  );
}
