"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Markdown } from "@/components/presets/markdown";
import { Reasoning } from "@/components/presets/reasoning";

const thoughts = `**Looking at when it began**

The checkout took 0.4 seconds until Monday at 14:00. Since then it takes 1.2 seconds. Version 4.1 went live at 13:58.

**Reading what changed in 4.1**

Three changes touch the checkout. Two only change texts. The third loads the price of each item on its own.

**Checking the numbers**

A cart has 8 items on average, and one price takes 0.1 seconds. That is 0.8 seconds more, which is exactly the difference.`;

const answer = "Version 4.1 made the checkout slow. It asks for the price of **each item on its own**, so a cart with 8 items waits 8 times. Load all prices in one request, and it is back at 0.4 seconds.";

export default function ReasoningBasic() {
  const [run, setRun] = useState(0);
  const [thought, setThought] = useState(thoughts.length);
  const [said, setSaid] = useState(answer.length);
  const working = thought < thoughts.length;
  const answering = !working && said < answer.length;

  // A fake stream. Replace it with the text your server sends.
  useEffect(() => {
    if (!working && !answering) return;
    const timer = setTimeout(() => (working ? setThought(thought + 3) : setSaid(said + 3)), 24);
    return () => clearTimeout(timer);
  }, [working, answering, thought, said]);

  return (
    <div className="flex min-h-[29rem] w-full max-w-xl flex-col items-start gap-6">
      <div className="flex w-full flex-1 flex-col gap-5">
        <Reasoning
          key={run}
          text={thoughts.slice(0, thought)}
          working={working}
          // The finished one starts open here, so you can see it.
          seconds={run ? undefined : 12}
          defaultOpen={run ? undefined : true}
        />
        {!working && <Markdown text={answer.slice(0, said)} streaming={answering} />}
      </div>
      <Button
        variant="secondary"
        size="sm"
        disabled={working || answering}
        focusableWhenDisabled
        onClick={() => {
          setRun(run + 1);
          setThought(0);
          setSaid(0);
        }}
      >
        Watch it think
      </Button>
    </div>
  );
}
