import { TitleReveal } from "@/components/presets/title-reveal";

const parts = [
  { title: "We are our own first customer", text: "Every change runs on our own account for a day. If something breaks, it breaks for us, and we fix it before you get it." },
  { title: "Small changes, many times a day", text: "A small change is easy to read and easy to take back. On a usual day we go live about twenty times." },
  { title: "A person answers every support email", text: "An agent collects the logs first. Then someone from the team reads your question, and writes back the same day." },
];

export default function TitleRevealPage() {
  return (
    <div tabIndex={0} role="region" aria-label="How we work" className="h-96 w-full max-w-lg overflow-y-auto rounded-2xl border border-transparent bg-card shadow-(--shadow-box) outline-ring focus-visible:outline-2">
      {parts.map(({ title, text }) => (
        <section key={title} className="flex min-h-80 flex-col justify-center px-5 py-10 sm:px-10">
          <TitleReveal as="h3" by="lines" className="text-3xl font-semibold tracking-tight">
            {title}
          </TitleReveal>
          <p className="mt-3 text-pretty text-muted-foreground">{text}</p>
        </section>
      ))}
    </div>
  );
}
