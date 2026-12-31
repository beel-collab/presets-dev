import type { CSSProperties, ReactNode } from "react";

export interface LogoCompany {
  name: string;
  /** The path of a 24 × 24 filled icon, shown before the name. */
  mark?: string;
  /** Shown instead of the mark and the name, such as an <img> with the name as alt text. */
  logo?: ReactNode;
}

export interface LogosProps {
  /** Real customers who agreed to be shown, or the tools your app works with. */
  companies: LogoCompany[];
  /** The small line above the logos. */
  title: string;
}

export function Logos({ companies, title }: LogosProps) {
  if (companies.length === 0) return null;

  return (
    <section aria-labelledby="logos-title" className="@container w-full px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <h2 id="logos-title" className="text-center text-base font-normal text-muted-foreground">
          {title}
        </h2>
        <ul
          style={{ "--columns": Math.min(companies.length, 6) } as CSSProperties}
          className="mt-8 grid grid-cols-[auto_auto] justify-center gap-x-10 gap-y-8 @lg:flex @lg:flex-wrap @lg:gap-x-0 @3xl:mt-10"
        >
          {companies.map((company) => (
            <li
              key={company.name}
              className="flex h-10 min-w-0 items-center gap-2.5 text-xl font-bold tracking-tight @lg:w-1/3 @lg:justify-center @lg:px-4 @3xl:w-[calc(100%/var(--columns))] [&>img]:max-h-full [&>img]:max-w-full [&>svg]:max-h-full [&>svg]:max-w-full"
            >
              {company.logo ?? (
                <>
                  {company.mark && (
                    <svg className="size-6 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d={company.mark} />
                    </svg>
                  )}
                  {company.name}
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
