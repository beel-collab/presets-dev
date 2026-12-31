import { type CSSProperties, useId } from "react";
import { Avatar } from "@/components/presets/avatar";
import { cn } from "@/lib/utils";

const colors = { brand: "bg-chosen/60", gray: "bg-muted", orange: "bg-orange-soft/45" };

export interface Testimonial {
  /** Without quotation marks. */
  quote: string;
  name: string;
  /** What the person does and where, such as "Support Lead, Oakline". */
  role: string;
  /** The address of a square picture. Without it, the first letters of the name show. */
  photo?: string;
  /** A picture of their place or their work. It fills one side of the card. */
  picture?: { src: string; alt: string };
}

export interface TestimonialsProps {
  /** Real quotes, used with permission. The first one is shown larger, and across the whole width when it has a picture. */
  testimonials: Testimonial[];
  title: string;
  /** The ground of the first quote. "brand" is a soft shade of your --primary. */
  color?: keyof typeof colors;
}

export function Testimonials({ testimonials, title, color = "brand" }: TestimonialsProps) {
  const heading = useId();
  if (testimonials.length === 0) return null;
  const wide = Boolean(testimonials[0].picture);

  return (
    <section aria-labelledby={heading} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 id={heading} className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
          {title}
        </h2>

        <ul
          // The first quote is as high as all the others together.
          style={{ "--others": Math.max(testimonials.length - 1, 1) } as CSSProperties}
          className={cn("mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:gap-6", testimonials.length > 1 && (wide ? "@3xl:grid-cols-2" : "@3xl:grid-cols-[3fr_2fr]"))}
        >
          {testimonials.map(({ quote, name, role, photo, picture }, index) => {
            const isFirst = index === 0;
            return (
              <li
                key={name}
                className={cn(
                  "@container/quote overflow-hidden rounded-3xl",
                  isFirst ? colors[color] : "bg-muted",
                  // One card that is left over in the last row takes the whole row.
                  wide ? (isFirst || (index === testimonials.length - 1 && index % 2 === 1)) && "@3xl:col-span-full" : isFirst && "@3xl:row-[span_var(--others)]",
                )}
              >
                <figure className={cn("flex h-full flex-col-reverse", picture && (isFirst ? "@2xl/quote:flex-row" : "@sm/quote:flex-row"))}>
                  <div className={cn("flex min-w-0 flex-1 flex-col justify-between gap-8 p-7", !isFirst && picture && "p-6", isFirst && "@3xl:p-10", isFirst && picture && "@2xl/quote:min-h-105")}>
                    <blockquote className={cn("text-balance", isFirst ? "text-2xl leading-9 font-medium tracking-tight @3xl:text-3xl @3xl:leading-[1.35]" : "text-lg leading-7")}>
                      {/* The first mark hangs outside, so all lines start at the same place. */}
                      <p className="-indent-[0.45em]">“{quote}”</p>
                    </blockquote>
                    <figcaption className="flex items-center gap-3 text-sm">
                      {(photo || !picture) && <Avatar name={name} src={photo} aria-hidden="true" size={isFirst ? "lg" : "default"} />}
                      <span>
                        <span className={cn("block font-semibold", isFirst && picture && "text-base")}>{name}</span>
                        <span className="block text-muted-foreground">{role}</span>
                      </span>
                    </figcaption>
                  </div>
                  {picture && (
                    <div className={cn("relative aspect-3/2 shrink-0", isFirst ? "@2xl/quote:aspect-auto @2xl/quote:w-1/2" : "@sm/quote:aspect-auto @sm/quote:w-2/5")}>
                      <img src={picture.src} alt={picture.alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
                    </div>
                  )}
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
