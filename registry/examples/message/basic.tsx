"use client";

import { useEffect, useState } from "react";
import { Message } from "@/components/presets/message";

const answers = [
  "Move the review to Thursday. Paige and Owen are both free from 10:00 to 11:30, and the numbers arrive on Wednesday night.",
  "Thursday at 10:00 works for all three of you.\n\n- **Paige** is free until noon.\n- **Owen** has a call at 11:30, so keep it under an hour.\n- The March numbers arrive on Wednesday night.\n\nTuesday is worse: Owen is on a train until 15:00.",
];
const another = "Take Thursday from 10:00 to 11:00. It is the only hour this week when **all of you are free** and the numbers are ready.";

export default function MessageBasic() {
  const [question, setQuestion] = useState("When can we do the budget review? Paige and Owen need to be there.");
  const [versions, setVersions] = useState(answers);
  const [current, setCurrent] = useState(2);
  // How much of the newest answer has arrived. Undefined means all of it.
  const [arrived, setArrived] = useState<number>();
  const full = versions[current - 1];

  // A fake stream. Replace it with the text your server sends.
  useEffect(() => {
    if (arrived === undefined) return;
    const timer = setTimeout(() => setArrived(arrived > full.length ? undefined : arrived + 3), arrived ? 24 : 1200);
    return () => clearTimeout(timer);
  }, [arrived, full]);

  function answerAgain() {
    setVersions([...versions, another]);
    setCurrent(versions.length + 1);
    setArrived(0);
  }

  return (
    <div className="flex min-h-96 w-full max-w-xl flex-col gap-6">
      <Message
        from="person"
        text={question}
        files={[{ name: "Budget 2027.xlsx", size: 84_200 }]}
        onEdit={(text) => {
          setQuestion(text);
          answerAgain();
        }}
      />
      <Message
        from="ai"
        text={arrived === undefined ? full : full.slice(0, arrived)}
        status={arrived === undefined ? "done" : arrived === 0 ? "thinking" : "streaming"}
        versions={{ current, count: versions.length, onChange: setCurrent }}
        onRetry={answerAgain}
      />
    </div>
  );
}
