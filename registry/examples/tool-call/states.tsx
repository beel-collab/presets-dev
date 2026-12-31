import { ToolCall } from "@/components/presets/tool-call";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export default function ToolCallStates() {
  return (
    <div className="grid w-full max-w-md">
      <ToolCall
        icon={<AppLogo app="github" />}
        label="Found 3 open pull requests"
        detail="presets/web"
        result="Two of them wait for your review."
        startedAt={0}
        endedAt={840}
        defaultOpen
        input={{ repository: "presets/web", state: "open", mine: false }}
        output={[
          { number: 482, title: "Look up the tax rate once" },
          { number: 479, title: "Keep people signed in" },
          { number: 471, title: "Remove 14 unused packages" },
        ]}
      />
      <ToolCall
        icon={<AppLogo app="notion" />}
        status="failed"
        label="Could not update the release notes"
        startedAt={0}
        endedAt={3200}
        input={{ page: "Release 4.12" }}
        error="You can read this page, but not change it."
      />
      <ToolCall icon={<AppLogo app="figma" />} status="running" label="Reading the new checkout design" />
      <ToolCall icon={<AppLogo app="slack" />} status="asking" label="Wants to write a message" detail="#releases" />
      <ToolCall icon={<AppLogo app="vercel" />} status="waiting" label="Put the preview online" />
    </div>
  );
}
