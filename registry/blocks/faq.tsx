import { type ReactNode, useId } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/presets/accordion";
import { FaqSearch } from "@/components/presets/faq-search";
import { cn } from "@/lib/utils";

export interface FaqQuestion {
  question: string;
  /** The search looks into it when it is plain text. */
  answer: ReactNode;
  /** For the search layout: questions with the same topic stand together. */
  topic?: string;
}

export interface FaqProps {
  /** The most asked question first. Its answer is open at the start. */
  questions: FaqQuestion[];
  title?: string;
  /** Shown below the title. Says where people can ask something else. */
  children?: ReactNode;
  /** "side" has the title on the left, "columns" shows all answers in two columns, "search" has a search field and topics. */
  layout?: "side" | "columns" | "search";
  /** For links to this part of the page. */
  id?: string;
}

const heading = "text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]";

export function Faq({ questions, title = "Questions and answers", children, layout = "side", id = "faq" }: FaqProps) {
  const titleId = useId();
  const top = (
    <div className={cn(layout === "search" && "text-center")}>
      <h2 id={titleId} className={heading}>
        {title}
      </h2>
      {children && <div className={cn("mt-4 max-w-xl text-lg text-pretty text-muted-foreground", layout === "search" && "mx-auto")}>{children}</div>}
    </div>
  );

  return (
    <section id={id} aria-labelledby={titleId} data-layout={layout} className="@container w-full px-4 py-16 @3xl:py-20">
      {layout === "side" && (
        <div className="mx-auto grid max-w-6xl items-start gap-8 @3xl:grid-cols-[2fr_3fr] @3xl:gap-16">
          {top}
          <Accordion defaultValue={[questions[0]?.question]} className="space-y-3 divide-y-0">
            {questions.map((item) => (
              <AccordionItem key={item.question} value={item.question} className="rounded-2xl border px-5 transition-colors data-open:border-transparent data-open:bg-muted motion-reduce:transition-none @3xl:px-6">
                <AccordionTrigger className="py-5 text-base text-balance @3xl:text-lg">{item.question}</AccordionTrigger>
                <AccordionContent className="-mt-1 max-w-prose pb-6 text-base leading-7">{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
      {layout === "columns" && (
        <div className="mx-auto max-w-6xl">
          {top}
          {/* Each pair of questions starts on the same line, so people can read across. */}
          <ul className="mt-12 grid gap-x-16 border-t @3xl:grid-cols-2">
            {questions.map(({ question, answer }) => (
              <li key={question} className="border-b py-7">
                <h3 className="text-lg font-semibold tracking-tight text-balance">{question}</h3>
                <div className="mt-2 max-w-prose leading-7 text-pretty text-muted-foreground">{answer}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {layout === "search" && (
        <div className="mx-auto max-w-3xl">
          {top}
          <FaqSearch questions={questions} />
        </div>
      )}
    </section>
  );
}
