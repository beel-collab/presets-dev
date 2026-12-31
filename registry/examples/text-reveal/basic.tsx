import { TextReveal } from "@/components/presets/text-reveal";
import { Replay } from "./replay";

export default function TextRevealBasic() {
  return (
    <Replay>
      <div>
        <h2 className="text-4xl font-semibold tracking-tight text-balance">
          <TextReveal>Your support inbox, answered before lunch</TextReveal>
        </h2>
        <p className="mt-4 text-balance text-muted-foreground">
          <TextReveal by="line" delay={0.35}>
            Presets reads every message, writes a first answer in your own words, and leaves the hard ones for you.
          </TextReveal>
        </p>
      </div>
    </Replay>
  );
}
