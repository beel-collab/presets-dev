import { GenerationStats } from "@/components/presets/generation-stats";
import { Message } from "@/components/presets/message";

export default function GenerationStatsBasic() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <Message from="person" text="Our build takes nine minutes. How do we make it faster?" />
      <Message
        from="ai"
        className="**:data-[slot=message-actions]:items-start"
        text={"**Keep the installed packages** from one build to the next. Installing them takes four of the nine minutes, and they rarely change.\n\nThen run the tests next to the build instead of after it. That saves two more minutes."}
        // In the same line as the copy button.
        actions={<GenerationStats className="flex-1 pe-2 pt-0.5 pointer-coarse:pt-1.5" defaultOpen startedAt={0} thinkingAt={420} firstAt={1910} endedAt={4260} read={4820} cached={4000} written={369} cost={0.0083} model="Presets Medium" />}
      />
      <Message from="person" text="Which one should I do first?" />
      <Message
        from="ai"
        text="The packages. It is one line in the build file, and it saves the most."
        actions={<GenerationStats className="flex-1" startedAt={0} firstAt={510} endedAt={920} read={5090} cached={4820} written={39} cost={0.0024} model="Presets Medium" />}
      />
    </div>
  );
}
