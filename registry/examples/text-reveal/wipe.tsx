import { TextReveal } from "@/components/presets/text-reveal";
import { Replay } from "./replay";

export default function TextRevealWipe() {
  return (
    <Replay>
      <p className="text-3xl leading-tight font-medium tracking-tight text-balance">
        <TextReveal effect="wipe">Every release has a story. This one starts with a bug that nobody could find for nine months.</TextReveal>
      </p>
    </Replay>
  );
}
