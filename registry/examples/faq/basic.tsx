import { Faq } from "@/components/presets/faq";
import { questions } from "./sample";

export default function FaqBasic() {
  return (
    <Faq title="Before you start" questions={questions.slice(0, 5)}>
      Something else on your mind? Write to{" "}
      <a href="mailto:hello@presets.example" className="rounded-sm text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
        hello@presets.example
      </a>{" "}
      and Paige or Sam will answer within a day.
    </Faq>
  );
}
