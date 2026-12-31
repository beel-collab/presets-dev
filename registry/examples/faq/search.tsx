import { Faq } from "@/components/presets/faq";
import { questions } from "./sample";

export default function FaqWithSearch() {
  return (
    <Faq id="faq-search" layout="search" title="How can we help?" questions={questions}>
      Type a word, or look through the topics.
    </Faq>
  );
}
