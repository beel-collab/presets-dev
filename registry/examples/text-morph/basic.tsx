"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { TextMorph } from "@/components/presets/text-morph";

const states = {
  draft: { title: "Draft", note: "Only your team can see it", button: "Publish" },
  publishing: { title: "Publishing", note: "This takes a moment", button: "Publishing" },
  published: { title: "Published", note: "Everybody can see it", button: "Unpublish" },
};

export default function TextMorphBasic() {
  const [state, setState] = useState<keyof typeof states>("publishing");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Stands in for your server.
  function publish() {
    timer.current = setTimeout(() => setState("published"), 1400);
  }
  useEffect(() => {
    publish();
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <Card className="w-full max-w-md p-5">
      <p className="text-sm text-muted-foreground">Release notes for version 4.2</p>
      <p role="status" className="mt-1 text-4xl font-semibold tracking-tight">
        <TextMorph>{states[state].title}</TextMorph>
      </p>
      <div className="mt-8 flex items-center justify-between gap-4 text-sm">
        <TextMorph className="text-muted-foreground">{states[state].note}</TextMorph>
        <Button
          variant={state === "draft" ? "default" : "secondary"}
          disabled={state === "publishing"}
          focusableWhenDisabled
          onClick={() => {
            setState(state === "draft" ? "publishing" : "draft");
            if (state === "draft") publish();
          }}
        >
          <TextMorph>{states[state].button}</TextMorph>
        </Button>
      </div>
    </Card>
  );
}
