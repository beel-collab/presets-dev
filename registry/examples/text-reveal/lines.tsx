import { TextReveal } from "@/components/presets/text-reveal";
import { Replay } from "./replay";

export default function TextRevealLines() {
  return (
    <Replay>
      <blockquote className="text-start text-2xl leading-snug font-medium tracking-tight text-pretty">
        <TextReveal by="line">
          We used to lose the first hour of every day to email. Now we open the list, read what is ready, and press send.{" "}
          <span className="text-muted-foreground">Paige Nash, head of support</span>
        </TextReveal>
      </blockquote>
    </Replay>
  );
}
