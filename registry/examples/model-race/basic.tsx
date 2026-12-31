"use client";

import { ModelRace } from "@/components/presets/model-race";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { answerQuestion } from "./sample";

const icon = <PresetsLogo className="size-4 shrink-0" />;

export default function ModelRaceBasic() {
  return (
    <ModelRace
      className="max-w-5xl"
      defaultQuestion="Why did our builds get slower since last week?"
      answer={answerQuestion}
      models={[
        { id: "small", name: "Presets Small", detail: "For short answers", icon },
        { id: "medium", name: "Presets Medium", detail: "For daily work", icon },
        { id: "large", name: "Presets Large", detail: "For hard problems", icon },
      ]}
    />
  );
}
