import type { Ref } from "react";
import type { TocItem } from "@/components/presets/table-of-contents";
import { photos } from "@/registry/examples/cover-flow/photos";

const parts: { title: string; level: 1 | 2; text: string[] }[] = [
  { title: "What an agent is", level: 1, text: ["A model that can use tools and works in steps. You give it a goal. It reads, tries something, looks at the result and goes on until the job is done or it has a question.", "You can start with one of ours. But making your own takes a week, and after that you know exactly what it may and may not do."] },
  { title: "The first week", level: 1, text: ["You need a project, one small job that comes back every day, and a test copy of your data. Nothing has to be perfect. Safe is enough."] },
  { title: "Day one", level: 2, text: ["Choose the job. A good one is boring and easy to check, such as sorting new bug reports. Write down in five sentences how you do it yourself, with one good and one bad result.", "Add only the tools it needs. For bug reports that is reading them and adding a label. It does not need to close anything."] },
  { title: "Days two to six", level: 2, text: ["Every day, let it work on twenty old reports and compare its labels with yours. Look at the wrong ones first and make the text clearer.", "On the second day it often gets better and then stops. That is normal. Most of the time, one sentence says two things at once. Split it, and try again."] },
  { title: "Is it ready?", level: 1, text: ["Take fifty reports it has never seen. If 45 labels are right, you can turn it on. If not, give it one or two more days.", "A ready agent also knows when to stop. It asks you when a report fits nowhere."] },
  { title: "Your first release", level: 1, text: ["Turn it on for one project only. Let it suggest labels, and press the button yourself for the first three days. Then let it do the easy ones alone.", "Set a limit for each day, in money and in runs. If something goes wrong at night, the limit stops it before you wake up."] },
  { title: "When something goes wrong", level: 1, text: ["Almost nothing breaks for good. Every run has a log, and every label can be taken back."] },
  { title: "It asks too much", level: 2, text: ["Its text has a gap. Answer the question in the text, not in the chat, and it will not come back."] },
  { title: "It changes too much", level: 2, text: ["The one case where you turn it off first. Take tools away, then start again."] },
];

const idOf = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "");
export const headings: TocItem[] = parts.map(({ title, level }) => ({ id: idOf(title), title, level }));

/** Two examples can stand on one page, so the ids get a word in front. */
export const withPrefix = (prefix: string) => headings.map((heading) => ({ ...heading, id: prefix + heading.id }));

export function Article({ prefix = "", ref }: { prefix?: string; ref?: Ref<HTMLElement> }) {
  return (
    <article ref={ref} className="leading-7 text-pretty">
      <h2 className="text-2xl leading-8 font-semibold text-balance sm:text-3xl sm:leading-10">Your first agent in one week</h2>
      <p className="mt-2 text-muted-foreground">Lena Hoff, 12 December</p>
      <img src={photos.forest(1200, 560)} alt="Sunlight that falls through mist between tall trees" width={600} height={280} className="mt-6 aspect-[15/7] w-full rounded-xl bg-muted object-cover" />
      {parts.map(({ title, level, text }) => {
        const Heading = level === 1 ? "h3" : "h4";
        return (
          <section key={title}>
            <Heading id={prefix + idOf(title)} className={level === 1 ? "mt-9 text-xl font-semibold outline-hidden" : "mt-6 font-semibold outline-hidden"}>
              {title}
            </Heading>
            {text.map((paragraph) => (
              <p key={paragraph} className="mt-3">
                {paragraph}
              </p>
            ))}
          </section>
        );
      })}
    </article>
  );
}
