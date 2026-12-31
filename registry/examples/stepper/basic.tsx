"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Stepper } from "@/components/presets/stepper";
import { Textarea } from "@/components/presets/textarea";

const pages = [
  {
    step: "Code",
    title: "Where is your code?",
    choices: [
      { title: "GitHub", description: "presets/checkout" },
      { title: "My computer", description: "Upload a folder" },
    ],
  },
  {
    step: "Region",
    title: "Where should it run?",
    choices: [
      { title: "Frankfurt", description: "For people in Europe", aside: "12 ms away" },
      { title: "Virginia", description: "For people in North America", aside: "94 ms away" },
      { title: "São Paulo", description: "For people in South America", aside: "198 ms away" },
      { title: "Tokyo", description: "For people in Asia", aside: "236 ms away" },
    ],
  },
  { step: "About", title: "What is this project for?" },
  {
    step: "Size",
    title: "How big should it be?",
    choices: [
      { title: "Small", description: "1 core, 1 GB of memory", aside: "Free" },
      { title: "Medium", description: "2 cores, 4 GB of memory", aside: "$20 a month" },
    ],
  },
];

export default function StepperBasic() {
  const [current, setCurrent] = useState(1);
  const [answers, setAnswers] = useState(["GitHub", "Frankfurt", "", "Small"]);
  const heading = useRef<HTMLHeadingElement>(null);
  const page = pages[current];
  const answer = (value: string) => setAnswers(answers.with(current, value));

  function go(to: number) {
    setCurrent(to);
    heading.current?.focus();
  }

  return (
    <div className="w-full max-w-3xl rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4 sm:p-6">
      <Stepper
        // People see their answer under a step once they have given it.
        steps={pages.map(({ step }, index) => ({ title: step, description: index < current ? answers[index] || "None" : undefined, optional: index === 2 }))}
        current={current}
        onStepSelect={go}
      />
      <div className="mt-8 border-t pt-6">
        <h3 ref={heading} id="stepper-title" tabIndex={-1} className="text-xl font-semibold tracking-tight outline-none">
          {page?.title ?? "Your project is ready"}
        </h3>
        <div className="mt-5 min-h-44">
          {!page && <p className="text-muted-foreground">It runs in {answers[1]}. We sent the address to lena@presets.example.</p>}
          {page?.choices && (
            <RadioCards key={current} aria-labelledby="stepper-title" value={answers[current]} onValueChange={answer} className="grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
              {page.choices.map((choice) => (
                <RadioCard key={choice.title} value={choice.title} {...choice} />
              ))}
            </RadioCards>
          )}
          {page && !page.choices && <Textarea aria-labelledby="stepper-title" placeholder="Your team sees this next to the name." className="min-h-32" value={answers[current]} onChange={(event) => answer(event.target.value)} />}
        </div>
      </div>
      <div className="mt-6 flex justify-between">
        <Button variant="secondary" disabled={current === 0} focusableWhenDisabled onClick={() => go(page ? current - 1 : 0)}>
          {page ? "Back" : "Start again"}
        </Button>
        {page && <Button onClick={() => go(current + 1)}>{current === 3 ? "Create project" : "Continue"}</Button>}
      </div>
    </div>
  );
}
