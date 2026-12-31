import { TextReveal } from "@/components/presets/text-reveal";
import { Replay } from "./replay";

export default function TextRevealBlur() {
  return (
    <Replay>
      <h2 className="text-4xl font-semibold tracking-tight text-balance">
        <TextReveal effect="blur">See what your agents did while you slept</TextReveal>
      </h2>
    </Replay>
  );
}
