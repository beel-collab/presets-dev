import type { ComponentType } from "react";

export interface StepFieldsProps<Answers> {
  answers: Answers;
  set: (change: Partial<Answers>) => void;
}

export interface FormStep<Answers> {
  /** The short name at the top. */
  title: string;
  /** The question over the fields. */
  heading: string;
  Fields: ComponentType<StepFieldsProps<Answers>>;
  /** Whether everything that is needed is there and still works. Answers can be from weeks ago. An answer in one step can ask for more in another. */
  isDone: (answers: Answers, today?: string) => boolean;
  /** A few words under the name of the step, once it is done. */
  summary: (answers: Answers) => string;
  /** The lines in the review. Leave a line out with false. */
  lines: (answers: Answers) => (false | { name: keyof Answers & string; label: string; value: string })[];
}
