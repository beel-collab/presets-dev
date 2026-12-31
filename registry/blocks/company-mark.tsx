import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CompanyMarkProps {
  /** Your name. With a logo, only screen readers hear it. */
  name: string;
  /** Your logo, as an svg or an img. */
  logo?: ReactNode;
  /** The height of the logo. */
  className?: string;
}

/** Your logo at the top of an app. Without one, your name in words. */
export function CompanyMark({ name, logo, className }: CompanyMarkProps) {
  if (!logo) return <span className="truncate">{name}</span>;
  return (
    <>
      <span aria-hidden="true" className={cn("flex h-8 shrink-0 *:h-full *:w-auto", className)}>
        {logo}
      </span>
      <span className="sr-only">{name}</span>
    </>
  );
}
