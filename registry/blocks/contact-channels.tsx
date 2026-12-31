import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

export interface ContactChannel {
  title: string;
  /** What this way is good for. */
  text: string;
  /** An inline svg. */
  icon: ReactNode;
  /** Where a press goes, such as "mailto:hello@example.com" or "tel:+4712345678". */
  href: string;
  /** The words of the link, such as the address or the number itself. */
  label: string;
  /** How long an answer takes, or when somebody is there. */
  note?: string;
}

export interface ContactChannelsProps {
  title: string;
  text?: ReactNode;
  /** Two to four ways, the one you like most first. */
  channels: ContactChannel[];
  id?: string;
}

/** The ways to reach you, side by side, with how long each one takes. */
export function ContactChannels({ title, text, channels, id = "contact" }: ContactChannelsProps) {
  const titleId = useId();
  return (
    <section id={id} aria-labelledby={titleId} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 id={titleId} className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
          {title}
        </h2>
        {text && <div className="mt-3 max-w-xl text-lg text-pretty text-muted-foreground">{text}</div>}
        <ul className={cn("mt-10 grid gap-4 @xl:grid-cols-2", channels.length % 2 === 1 && "@3xl:grid-cols-3", channels.length === 4 && "@5xl:grid-cols-4")}>
          {channels.map(({ title, text, icon, href, label, note }) => (
            <li key={title} className="group/channel relative flex flex-col rounded-xl bg-card p-6 text-card-foreground shadow-(--shadow-box) transition-colors has-[a:hover]:bg-accent motion-reduce:transition-none">
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-lg bg-muted [&>svg]:size-5">
                {icon}
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-1 mb-6 text-sm leading-6 text-pretty text-muted-foreground">{text}</p>
              {/* The link covers the whole card, and is still named by its own words. */}
              <a href={href} className="mt-auto w-fit font-medium wrap-anywhere underline decoration-current/35 underline-offset-4 outline-none group-hover/channel:decoration-current after:absolute after:inset-0 after:rounded-xl after:outline-ring focus-visible:after:outline-2 focus-visible:after:outline-offset-2">
                {label}
              </a>
              {note && <p className="mt-1.5 text-sm text-muted-foreground">{note}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
