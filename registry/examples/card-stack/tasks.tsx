"use client";

import { Avatar } from "@/components/presets/avatar";
import { CardStack } from "@/components/presets/card-stack";

const tasks = [
  { id: "1", text: "Move the export to the new API by Friday", who: "Lena Hoff", from: "“The old API goes away on Monday, so the export has to move by Friday.”" },
  { id: "2", text: "Ask two more customers to test the beta", who: "Owen Adams", from: "“One tester is not enough, Owen, can you find two more?”" },
  { id: "3", text: "Run the import for Lumen Labs again", who: "Sam Ortiz", from: "“Lumen Labs is still waiting for that import. Sam, can you run it again?”" },
  { id: "4", text: "Move the design review to the 14th", who: "Paige Nash", from: "“The 12th is too early for the new screens. The 14th works for everybody.”" },
];

export default function CardStackTasks() {
  return (
    <CardStack
      label="Tasks found in the meeting"
      items={tasks}
      getKey={({ id }) => id}
      getName={({ text }) => text}
      keepLabel="Add"
      skipLabel="Leave out"
      end={(kept) => (
        <p>
          <span className="block text-lg font-semibold tracking-tight">All done</span>
          <span className="text-muted-foreground">{kept.length === 1 ? "1 task goes" : `${kept.length} tasks go`} to the plan.</span>
        </p>
      )}
    >
      {({ text, who, from }) => (
        <article className="flex h-60 flex-col p-5">
          <p className="text-muted-foreground">Found in Monday&apos;s meeting</p>
          <h3 className="mt-2 text-xl leading-snug font-semibold tracking-tight text-balance">{text}</h3>
          <p className="mt-2 line-clamp-2 text-pretty text-muted-foreground">{from}</p>
          <p className="mt-auto flex items-center gap-2">
            <Avatar name={who} size="sm" />
            {who}
          </p>
        </article>
      )}
    </CardStack>
  );
}
