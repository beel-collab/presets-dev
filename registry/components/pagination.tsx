import type { ComponentProps, CSSProperties, MouseEvent, ReactNode } from "react";
import { buttonVariants } from "@/components/presets/button-variants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

export interface PaginationProps extends Omit<ComponentProps<"div">, "children"> {
  /** The page people are on. The first one is 1. */
  page: number;
  /** How many rows there are on all pages. */
  total: number;
  /** How many rows are on one page. */
  pageSize?: number;
  onPageChange?: (page: number) => void;
  /** The address of a page. Makes real links, which open in a new tab and work before JavaScript has loaded. */
  href?: (page: number) => string;
  /** Lets people choose how many rows to see. `page` is the page that then has the row they were looking at. */
  onPageSizeChange?: (pageSize: number, page: number) => void;
  pageSizes?: number[];
  /** Names the buttons for screen readers. Change it when a page has two of these. */
  label?: string;
  locale?: string;
}

/** Always the same number of places, so nothing next to it moves. */
function getPlaces(page: number, count: number): (number | "gap-start" | "gap-end")[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  if (page < 5) return [1, 2, 3, 4, 5, "gap-end", count];
  if (page > count - 4) return [1, "gap-start", count - 4, count - 3, count - 2, count - 1, count];
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", count];
}

export function Pagination({
  page: wantedPage,
  total,
  pageSize = 20,
  onPageChange,
  href,
  onPageSizeChange,
  pageSizes = [10, 20, 50, 100],
  label = "Pages",
  locale = "en-US",
  className,
  ...props
}: PaginationProps) {
  const count = Math.max(Math.ceil(total / pageSize), 1);
  const page = Math.min(Math.max(wantedPage, 1), count);
  const first = (page - 1) * pageSize + 1;
  const write = new Intl.NumberFormat(locale).format;
  const places = getPlaces(page, count);
  const at = (place: number) => ({ translate: `calc(var(--step) * ${place})` });

  /** Works as a link or a button, and stays focusable at the first and last page so keyboard focus is not lost. */
  function goTo(target: number) {
    const isOff = target < 1 || target > count;
    const onClick =
      onPageChange && !isOff
        ? (event: MouseEvent) => {
            // Lets the browser open a new tab.
            if (href && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
            event.preventDefault();
            if (target !== page) onPageChange(target);
          }
        : undefined;
    return { isOff, onClick, href: isOff ? undefined : href?.(target), isLink: Boolean(href) };
  }

  const previous = (className: string) => (
    <Control {...goTo(page - 1)} label="Previous page" rel="prev" className={className}>
      <Icon path="m15 6-6 6 6 6" />
    </Control>
  );
  const next = (className: string) => (
    <Control {...goTo(page + 1)} label="Next page" rel="next" className={className}>
      <Icon path="m9 6 6 6-6 6" />
    </Control>
  );

  // The size in use is always in the list.
  const sizes = pageSizes.includes(pageSize) ? pageSizes : [...pageSizes, pageSize].sort((a, b) => a - b);

  return (
    <div data-slot="pagination" className={cn("@container w-full text-sm", className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p role="status" className="mr-auto text-muted-foreground tabular-nums">
          {total === 0 ? "Nothing to show" : `${write(first)} to ${write(Math.min(first + pageSize - 1, total))} of ${write(total)}`}
        </p>
        {onPageSizeChange && total > 0 && (
          <Select
            value={pageSize}
            onValueChange={(size) => size && onPageSizeChange(size, Math.ceil(first / size))}
            items={sizes.map((size) => ({ value: size, label: `${write(size)} rows` }))}
          >
            <SelectTrigger aria-label="Rows per page" className="h-8 w-auto pr-2 text-sm">
              <SelectValue className="tabular-nums" />
            </SelectTrigger>
            <SelectContent className="min-w-28">
              {sizes.map((size) => (
                <SelectItem key={size} value={size}>
                  {write(size)} rows
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {count > 1 && (
          <nav aria-label={label} className="w-full @lg:w-auto">
            <div className="hidden items-center gap-1 @lg:flex">
              {previous("size-8")}
              <ul
                className="relative h-8 w-[calc(var(--step)*var(--places))] tabular-nums"
                style={{ "--step": `max(2.25rem, ${write(count).length}ch + 1rem)`, "--places": places.length } as CSSProperties}
              >
                {/* The mark slides to the new page. In the middle it stays, and the numbers slide under it. */}
                <li
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-(--step) px-0.5 transition-[translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                  style={at(places.indexOf(page))}
                >
                  <span className="block size-full rounded-full bg-secondary" />
                </li>
                {places.map((place, index) => (
                  <li
                    key={place}
                    className="absolute inset-y-0 left-0 w-(--step) px-0.5 transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                    style={at(index)}
                  >
                    {typeof place === "number" ? (
                      <Control
                        {...goTo(place)}
                        label={`Page ${write(place)}`}
                        isCurrent={place === page}
                        className={cn("h-8 w-full px-0", place === page ? "font-semibold hover:bg-transparent" : "font-normal text-muted-foreground")}
                      >
                        {write(place)}
                      </Control>
                    ) : (
                      <span aria-hidden="true" className="grid h-8 place-items-center text-muted-foreground">
                        …
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {next("size-8")}
            </div>
            <div className="flex items-center justify-between @lg:hidden">
              <span className="flex">
                <Control {...goTo(page === 1 ? 0 : 1)} label="First page" className="size-11">
                  <Icon path="m17 6-6 6 6 6M7 6v12" />
                </Control>
                {previous("size-11")}
              </span>
              <span className="whitespace-nowrap tabular-nums">
                <span className="sr-only @xs:not-sr-only">Page </span>
                {write(page)} of {write(count)}
              </span>
              <span className="flex">
                {next("size-11")}
                <Control {...goTo(page === count ? count + 1 : count)} label="Last page" className="size-11">
                  <Icon path="m7 6 6 6-6 6M17 6v12" />
                </Control>
              </span>
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}

interface ControlProps {
  label: string;
  isOff: boolean;
  isLink: boolean;
  isCurrent?: boolean;
  href?: string;
  rel?: string;
  onClick?: (event: MouseEvent) => void;
  className?: string;
  children: ReactNode;
}

function Control({ label, isOff, isLink, isCurrent, href, rel, onClick, className, children }: ControlProps) {
  const shared = {
    "aria-label": label,
    "aria-disabled": isOff || undefined,
    "aria-current": isCurrent ? ("page" as const) : undefined,
    onClick,
    className: cn(
      buttonVariants({ variant: "ghost", size: "icon" }),
      "rounded-full",
      "aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:active:scale-100",
      className,
    ),
  };
  if (!isLink) return <button type="button" {...shared}>{children}</button>;
  return isOff ? (
    <a role="link" tabIndex={0} {...shared}>
      {children}
    </a>
  ) : (
    <a href={href} rel={rel} {...shared}>
      {children}
    </a>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
