import { Markdown } from "@/components/presets/markdown";
import { Message } from "@/components/presets/message";
import { Reasoning } from "@/components/presets/reasoning";

const answer = "Release it on Tuesday. The migration needs two quiet hours, and the sale starts on Wednesday.";

export default function ReasoningInMessage() {
  return (
    <Message from="ai" text={answer} className="max-w-xl">
      <Reasoning seconds={84} text="The sale runs from Wednesday to Friday, so nothing should change then. The migration takes about two hours. That leaves Monday and Tuesday, and on Monday Owen is away, who wrote it." />
      <Markdown text={answer} className="mt-1" />
    </Message>
  );
}
