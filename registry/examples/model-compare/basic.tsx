"use client";

import { ModelCompare } from "@/components/presets/model-compare";
import { answerQuestion, firstRound, revealModels, sampleHistory, sampleQuestions } from "./sample";

export default function ModelCompareBasic() {
  return <ModelCompare questions={sampleQuestions} defaultRound={firstRound} history={sampleHistory} answer={answerQuestion} reveal={revealModels} />;
}
