import type { ReactNode } from "react";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterProps {
  /** Your name, here and in the last line. Without a logo it shows in words. */
  company?: string;
  /** Your logo, such as an img with the company name as alt text. Shown instead of the name. */
  logo?: ReactNode;
  /** Where the logo goes. From another page that is "/". */
  homeHref?: string;
  /** One short sentence about what you do. */
  text?: string;
  /** Two to four groups of links. */
  columns?: { title: string; links: FooterLink[] }[];
  /** Small links in the last line, such as privacy and terms. */
  legal?: FooterLink[];
  /** Your other places. icon is a 24 × 24 svg. */
  social?: (FooterLink & { icon: ReactNode })[];
  /** Who owns the content, and since when, such as "© 2026 Yard Bikes". */
  copyright?: string;
  /** Shown below the text, such as a form for your newsletter. In a row it stands above the last line. */
  children?: ReactNode;
  /** "columns" has groups of links, "row" is one low line for small sites, "large" starts with your sentence in large words. */
  layout?: "columns" | "row" | "large";
}

const link = "rounded-sm underline-offset-4 outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2";

export function Footer({
  company,
  logo,
  homeHref = "/",
  text,
  columns = [],
  legal = [],
  social = [],
  copyright = company && `© ${company}`,
  children,
  layout = "columns",
}: FooterProps) {
  const mark = (logo ?? company) && (
    <a href={homeHref} className={`${link} inline-flex max-w-full items-center gap-2 text-xl font-semibold tracking-tight`}>
      {logo ?? company}
    </a>
  );
  const groups = columns.length > 0 && (
    <nav aria-label="Footer" className={`grid content-start gap-x-4 gap-y-10 @lg:gap-x-6 ${columns.length === 3 ? "grid-cols-3" : "grid-cols-2"} @lg:grid-flow-col @lg:auto-cols-fr @lg:grid-cols-none`}>
      {columns.map((column) => (
        <div key={column.title}>
          <p className="text-sm font-semibold">{column.title}</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {column.links.map((item) => (
              <li key={item.label}>
                <a href={item.href} className={`${link} inline-block py-1 hover:text-foreground`}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
  const small = legal.length > 0 && (
    <ul className="flex flex-wrap gap-x-5">
      {legal.map((item) => (
        <li key={item.label}>
          <a href={item.href} className={`${link} inline-block py-1 hover:text-foreground`}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
  const places = social.length > 0 && (
    <ul className="-mx-2 flex @3xl:ms-auto">
      {social.map((item) => (
        <li key={item.label}>
          <a
            href={item.href}
            aria-label={item.label}
            title={item.label}
            className="grid size-9 place-items-center rounded-full outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 [&>svg]:size-5"
          >
            {item.icon}
          </a>
        </li>
      ))}
    </ul>
  );
  const last = (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
      {copyright && <p>{copyright}</p>}
      {small}
      {places}
    </div>
  );

  if (layout === "row") {
    return (
      <footer data-layout="row" className="@container w-full px-4 pt-10 pb-8">
        <div className="mx-auto max-w-6xl border-t pt-8">
          <div className="flex flex-col gap-x-10 gap-y-6 @3xl:flex-row @3xl:items-center @3xl:justify-between">
            {mark}
            {columns.length > 0 && <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-7 gap-y-1 text-sm font-medium">
                {columns
                  .flatMap(({ links }) => links)
                  .map((item) => (
                    <li key={item.label}>
                      <a href={item.href} className={`${link} inline-block py-1.5`}>
                        {item.label}
                      </a>
                    </li>
                  ))}
              </ul>
            </nav>}
          </div>
          {children && <div className="mt-6">{children}</div>}
          <div className="mt-6">{last}</div>
        </div>
      </footer>
    );
  }

  if (layout === "large") {
    return (
      <footer data-layout="large" className="@container w-full bg-muted px-4 pt-14 pb-8 @3xl:pt-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @3xl:items-end @3xl:gap-16">
            {text && <p className="max-w-xl text-4xl leading-[1.1] font-semibold tracking-tight text-balance @3xl:text-5xl">{text}</p>}
            {children && <div>{children}</div>}
          </div>
          <div className="mt-14 grid gap-10 border-t pt-10 @3xl:mt-20 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
            <div>{mark}</div>
            {groups}
          </div>
          <div className="mt-14">{last}</div>
        </div>
      </footer>
    );
  }

  return (
    <footer data-layout="columns" className="@container w-full px-4 pt-12 pb-8">
      <div className="mx-auto max-w-6xl border-t pt-12">
        <div className="grid gap-12 @3xl:grid-cols-[2fr_3fr] @3xl:gap-10 @5xl:gap-20">
          <div>
            {mark}
            {text && <p className="mt-2 max-w-xs text-sm text-pretty text-muted-foreground">{text}</p>}
            {children && <div className="mt-8 max-w-sm">{children}</div>}
          </div>
          {groups}
        </div>
        <div className="mt-14">{last}</div>
      </div>
    </footer>
  );
}
