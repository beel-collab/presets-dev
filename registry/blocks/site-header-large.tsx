import { buttonVariants } from "@/components/presets/button-variants";
import type { ReactNode } from "react";
import { NavigationMenu, type NavigationItem } from "@/components/presets/navigation-menu";
import { NavigationMenuPhone } from "@/components/presets/navigation-menu-phone";
import { cn } from "@/lib/utils";

// Without JavaScript the button for the phone menu can do nothing, so phones get the wide menu on a line of its own.
const withoutScript = `
[data-slot=site-header-large] [data-row] { flex-wrap: wrap; height: auto; padding-block: 0.75rem }
[data-slot=site-header-large] [data-slot=navigation-menu] { display: block }
[data-slot=site-header-large] [data-slot=navigation-menu-phone] { display: none }
@media (max-width: 47.99rem) { [data-slot=site-header-large] [data-slot=navigation-menu] { order: 1; width: 100% } }
`;

// This page has a light shape, as in the phone menu. An open menu is darker, so the two do not look the same. A dot would look like a sign for news.
const here = "[&_[aria-current]:not([data-popup-open])]:bg-muted [&_[aria-current]]:text-foreground [&_[aria-current]]:after:hidden [&_[data-popup-open]]:bg-secondary";

export interface SiteHeaderLargeProps {
  /** Your logo, such as an img with the name as alt text. */
  logo?: ReactNode;
  /** Your name in words, when you have no logo. */
  company?: string;
  /** Where the logo goes. */
  homeHref?: string;
  /** The menus and links, for the wide header and for the phone. */
  menus: NavigationItem[];
  /** A quiet link before the button. */
  signIn?: { label: string; href: string };
  /** The one button. */
  action?: { label: string; href: string };
  /** The address of this page, written as in the links, so it can be marked. */
  current?: string;
  className?: string;
}

export function SiteHeaderLarge({ logo, company, homeHref = "/", menus, signIn, action, current, className }: SiteHeaderLargeProps) {
  const home = (
    <a href={homeHref} className="flex w-fit items-center gap-2 rounded-sm text-lg font-semibold tracking-tight outline-ring focus-visible:outline-2 focus-visible:outline-offset-4">
      {logo ?? company}
    </a>
  );
  return (
    <header data-slot="site-header-large" className={cn("@container sticky top-0 z-40 w-full bg-background/90 backdrop-blur-md", className)}>
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: withoutScript }} />
      </noscript>
      <a href="#main" className={cn(buttonVariants(), "absolute top-3 left-4 z-10 not-focus:sr-only")}>
        Skip to the content
      </a>
      <div data-row="" className="mx-auto flex h-16 max-w-7xl items-center gap-2 pr-2 pl-4 @3xl:gap-6 @3xl:px-6">
        {home}
        <NavigationMenu items={menus} current={current} className={cn("@max-3xl:hidden", here)} />
        <div className="ml-auto flex items-center gap-1 @3xl:gap-2">
          {signIn && (
            <a href={signIn.href} className={cn(buttonVariants({ variant: "ghost" }), "@max-3xl:hidden")}>
              {signIn.label}
            </a>
          )}
          {action && (
            <a href={action.href} className={buttonVariants()}>
              {action.label}
            </a>
          )}
          <NavigationMenuPhone
            items={menus}
            current={current}
            className="@3xl:hidden"
            brand={home}
            actions={
              <>
                {signIn && (
                  <a href={signIn.href} className={buttonVariants({ variant: "secondary" })}>
                    {signIn.label}
                  </a>
                )}
                {action && (
                  <a href={action.href} className={buttonVariants()}>
                    {action.label}
                  </a>
                )}
              </>
            }
          />
        </div>
      </div>
    </header>
  );
}
