import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

// The soft colors of the ground behind a picture, and of an icon.
const colors = {
  blue: { ground: "bg-blue-soft/50", tile: "bg-blue-soft text-blue-ink" },
  green: { ground: "bg-green-soft/50", tile: "bg-green-soft text-green-ink" },
  yellow: { ground: "bg-yellow-soft/50", tile: "bg-yellow-soft text-yellow-ink" },
  orange: { ground: "bg-orange-soft/50", tile: "bg-orange-soft text-orange-ink" },
  red: { ground: "bg-red-soft/50", tile: "bg-red-soft text-red-ink" },
  pink: { ground: "bg-pink-soft/50", tile: "bg-pink-soft text-pink-ink" },
  purple: { ground: "bg-purple-soft/50", tile: "bg-purple-soft text-purple-ink" },
  teal: { ground: "bg-teal-soft/50", tile: "bg-teal-soft text-teal-ink" },
};

export interface Feature {
  title: string;
  /** One short sentence. */
  description: ReactNode;
  /** An svg of 24 × 24, for one without a picture. */
  icon?: ReactNode;
  /** An img, or a picture of your app. It makes the feature large. */
  picture?: ReactNode;
  /** A soft color behind the icon or picture. Without it they are gray. */
  color?: keyof typeof colors;
}

export interface FeaturesProps {
  title: string;
  /** One or two sentences below the title. */
  text?: ReactNode;
  /** Those with a picture come first and are large. The others stand in rows below. */
  features: Feature[];
  /** For links to this part of the page. */
  id?: string;
}

export function Features({ title, text, features, id = "features" }: FeaturesProps) {
  const titleId = useId();
  const large = features.filter(({ picture }) => picture);
  const small = features.filter(({ picture }) => !picture);

  return (
    <section id={id} aria-labelledby={titleId} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-xl">
          <h2 id={titleId} className="text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
            {title}
          </h2>
          {text && <p className="mt-3 text-lg text-balance text-muted-foreground">{text}</p>}
        </div>

        {large.length > 0 && (
          <ul className="mt-10 grid gap-4 @2xl:grid-cols-2 @3xl:gap-6">
            {large.map(({ title, description, picture, color }) => (
              // An odd one at the end takes the whole row.
              <li key={title} className={cn("flex flex-col overflow-hidden rounded-3xl @2xl:last:odd:col-span-2", color ? colors[color].ground : "bg-muted")}>
                <div className="p-6 @3xl:p-9 @3xl:pb-6">
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mt-1.5 max-w-sm text-balance">{description}</p>
                </div>
                <div className="mt-auto h-66 px-6 pb-6 text-sm @3xl:h-69 @3xl:px-9 @3xl:pb-9 [&>img]:size-full [&>img]:rounded-2xl [&>img]:object-cover">{picture}</div>
              </li>
            ))}
          </ul>
        )}

        {small.length > 0 && (
          // Three, six and nine fill rows of three. Every other number stands in rows of four.
          <ul className={cn("mt-12 grid gap-x-4 gap-y-10 @lg:grid-cols-2 @3xl:gap-x-6", small.length % 3 === 0 ? "@2xl:grid-cols-3" : "@4xl:grid-cols-4")}>
            {small.map(({ title, description, icon, color }) => (
              <li key={title}>
                {icon && (
                  <span aria-hidden="true" className={cn("mb-4 grid size-11 place-items-center rounded-lg [&>svg]:size-5", color ? colors[color].tile : "bg-secondary text-secondary-foreground")}>
                    {icon}
                  </span>
                )}
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-pretty text-muted-foreground">{description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
