import { Faq } from "@/components/presets/faq";
import { questions } from "./sample";

export default function FaqColumns() {
  return (
    <Faq id="faq-columns" layout="columns" title="What teams ask us first" questions={questions}>
      Six short answers. For everything else, write to hello@presets.example.
    </Faq>
  );
}
