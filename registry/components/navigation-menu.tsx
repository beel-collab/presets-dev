"use client";

import { NavigationMenu as BaseMenu } from "@base-ui/react/navigation-menu";
import { type PointerEvent, type ReactNode, useEffect, useId, useRef } from "react";
import { Badge } from "@/components/presets/badge";
import { cn } from "@/lib/utils";

export interface NavigationLink {
  label: string;
  href: string;
  /** One short line about the page. */
  description?: string;
  /** A small drawing on a 24 by 24 grid. */
  icon?: ReactNode;
}

export interface NavigationFeature {
  label: string;
  href: string;
  description?: string;
  /** One word above the title, such as "New". */
  badge?: string;
  /** A picture or drawing. It is as wide as the card. Give it an alt text only when it says something the words do not. */
  picture: ReactNode;
}

export interface NavigationItem {
  label: string;
  /** The page it goes to. Leave it out when it opens a panel. */
  href?: string;
  /** What the panel shows, in columns. */
  groups?: { label?: string; links: NavigationLink[] }[];
  /** The one special thing in the panel. */
  feature?: NavigationFeature;
}

export interface NavigationMenuProps extends Omit<BaseMenu.Root.Props<string>, "className" | "children" | "orientation" | "render" | "value" | "defaultValue" | "onValueChange" | "actionsRef"> {
  items: NavigationItem[];
  /** The address of this page, as in the links. It is marked, and so is the menu it is in. */
  current?: string;
  /** Where the panel stands under its menu. It always stays inside the window. */
  align?: "start" | "center" | "end";
  className?: string;
}

/** True when the page people are on is somewhere in this item. */
export const isInside = ({ href, groups, feature }: NavigationItem, current?: string) =>
  current !== undefined && (href === current || feature?.href === current || Boolean(groups?.some(({ links }) => links.some((link) => link.href === current))));

const ease = "ease-[cubic-bezier(0.16,1,0.3,1)]";

const top = [
  "relative flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] cursor-pointer items-center gap-1 rounded-(--radius-button) px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-ring transition-colors select-none hover:text-foreground focus-visible:outline-2",
  "data-popup-open:bg-accent data-popup-open:text-foreground",
  // While the pointer is on its way down to the panel, the menus it passes stay closed.
  "in-data-aiming:not-data-popup-open:pointer-events-none",
];
const here = "text-foreground after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-primary";

// Without JavaScript the panels open with CSS alone, so every link can still be reached.
const withoutScript = `@layer base {
[data-slot=navigation-menu] ul { flex-wrap: wrap }
[data-slot=navigation-menu-item] { position: relative }
[data-slot=navigation-menu-item]:is(:hover, :focus-within) > [data-slot=navigation-menu-panel] {
  display: block !important; position: absolute; top: 100%; left: 0; z-index: 50; border-radius: 1rem; background: var(--popover); box-shadow: 0 0 0 1px var(--border), 0 12px 32px rgb(0 0 0 / 0.12)
}
@media (max-width: 47.99rem) {
  [data-slot=navigation-menu] { position: relative }
  [data-slot=navigation-menu-item] { position: static }
  [data-slot=navigation-menu-panel] { width: 100% !important; max-width: none !important }
  [data-slot=navigation-menu-panel] > div { flex-direction: column !important }
  [data-slot=navigation-menu-panel] > div > div { grid-template-columns: 1fr !important }
  [data-slot=navigation-menu-feature] { width: 100% !important }
}
}`;

export function NavigationMenu({ items, current, align = "start", delay = 120, closeDelay = 200, className, ...props }: NavigationMenuProps) {
  const list = useRef<HTMLUListElement>(null);
  /** With the strip above it that covers the gap. */
  const panel = useRef<HTMLDivElement>(null);
  const actions = useRef<BaseMenu.Root.Actions>(null);
  /** Where the pointer was a moment ago. */
  const from = useRef({ x: 0, y: 0, time: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** It wanted to close while the pointer was still on its way. */
  const held = useRef(false);

  useEffect(() => {
    const menus = list.current;
    // A quick pointer is inside the next menu before that menu can step aside.
    const pass = (event: Event) => menus?.hasAttribute("data-aiming") && !(event.target as Element).matches("[data-popup-open]") && event.stopPropagation();
    menus?.addEventListener("mouseenter", pass, true);
    return () => {
      menus?.removeEventListener("mouseenter", pass, true);
      clearTimeout(timer.current);
    };
  }, []);

  const isAiming = () => list.current?.hasAttribute("data-aiming") ?? false;

  /** People go to the panel at an angle, across the next menu. That menu must not take over, and the panel has to wait. */
  function watchPointer({ clientX: x, clientY: y, timeStamp: time, pointerType, currentTarget, target }: PointerEvent) {
    // Moves inside the panel arrive here too.
    if (pointerType !== "mouse" || !currentTarget.contains(target as Node)) return;
    const { current: start } = from;
    const [across, down] = [Math.abs(x - start.x), y - start.y];
    if (time - start.time > 200) from.current = { x, y, time };
    if (!panel.current || down < 1.5 || down * 10 < across) return;
    list.current?.setAttribute("data-aiming", "");
    clearTimeout(timer.current);
    timer.current = setTimeout(stopAiming, 200);
  }

  function stopAiming() {
    list.current?.removeAttribute("data-aiming");
    if (!held.current) return;
    held.current = false;
    // The browser needs a moment to see what is under the pointer now.
    timer.current = setTimeout(() => {
      if (!panel.current?.matches(":hover") && !list.current?.querySelector("[data-slot=navigation-menu-trigger]:hover")) actions.current?.close();
    }, 60);
  }

  return (
    <BaseMenu.Root<string>
      data-slot="navigation-menu"
      aria-label="Main"
      delay={delay}
      closeDelay={closeDelay}
      actionsRef={actions}
      onValueChange={(next, { reason, cancel }) => {
        if (next !== null || reason !== "trigger-hover" || !isAiming()) return;
        held.current = true;
        cancel();
      }}
      onPointerEnter={({ clientX: x, clientY: y, timeStamp: time }) => {
        from.current = { x, y, time };
      }}
      onPointerOut={watchPointer}
      onPointerMove={watchPointer}
      className={cn("w-fit", className)}
      {...props}
    >
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: withoutScript }} />
      </noscript>
      <BaseMenu.List ref={list} className="flex items-center gap-0.5">
        {items.map((item) => {
          const inside = isInside(item, current);
          return (
            <BaseMenu.Item key={item.label} value={item.label} data-slot="navigation-menu-item">
              {item.groups || item.feature ? (
                <>
                  <BaseMenu.Trigger
                    data-slot="navigation-menu-trigger"
                    aria-current={inside || undefined}
                    onMouseEnter={(event) => {
                      if (isAiming() && !event.currentTarget.matches("[data-popup-open]")) event.preventBaseUIHandler();
                    }}
                    className={cn(top, inside && here)}
                  >
                    {item.label}
                    <BaseMenu.Icon className="-mr-1 transition-transform duration-200 data-popup-open:rotate-180 motion-reduce:transition-none">
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m7 10 5 5 5-5" />
                      </svg>
                    </BaseMenu.Icon>
                  </BaseMenu.Trigger>
                  <BaseMenu.Content
                    keepMounted
                    data-slot="navigation-menu-panel"
                    className={cn(
                      "max-h-(--available-height) w-max max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain p-3",
                      "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                      ease,
                      // The old one leaves quickly, so the two are never read on top of each other.
                      "data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0",
                      "data-ending-style:data-[activation-direction=left]:translate-x-16 data-ending-style:data-[activation-direction=right]:-translate-x-16",
                      "data-starting-style:data-[activation-direction=left]:-translate-x-16 data-starting-style:data-[activation-direction=right]:translate-x-16",
                    )}
                  >
                    <Panel item={item} current={current} />
                  </BaseMenu.Content>
                </>
              ) : (
                <BaseMenu.Link closeOnClick href={item.href} active={inside} data-slot="navigation-menu-trigger" className={cn(top, inside && here)}>
                  {item.label}
                </BaseMenu.Link>
              )}
            </BaseMenu.Item>
          );
        })}
      </BaseMenu.List>
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          ref={panel}
          align={align}
          // The header it hangs from usually stays in view while the page scrolls.
          positionMethod="fixed"
          sideOffset={10}
          collisionPadding={16}
          collisionAvoidance={{ side: "none", align: "shift" }}
          className={cn(
            "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[left,right] duration-350 data-instant:transition-none motion-reduce:transition-none",
            ease,
            // Covers the gap, so the pointer is never between the menu and the panel.
            "before:absolute before:inset-x-0 before:-top-2.5 before:h-2.5",
          )}
        >
          <BaseMenu.Popup
            data-slot="navigation-menu-popup"
            className={cn(
              "relative h-(--popup-height) w-(--popup-width) max-w-full origin-(--transform-origin) rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden",
              "transition-[opacity,scale,width,height] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
              ease,
            )}
          >
            <BaseMenu.Viewport className="relative size-full overflow-hidden rounded-[inherit]" />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

function Panel({ item: { groups = [], feature }, current }: { item: NavigationItem; current?: string }) {
  return (
    <div className="flex gap-3">
      {groups.length > 0 && (
        <div className="grid min-w-0 content-start gap-x-2" style={{ gridTemplateColumns: `repeat(${groups.length}, minmax(0, 16.5rem))` }}>
          {groups.map((group, index) => (
            <Group key={index} label={group.label}>
              {group.links.map((link) => (
                <li key={link.href}>
                  <BaseMenu.Link closeOnClick href={link.href} active={link.href === current} data-slot="navigation-menu-link" className={linkLook}>
                    <LinkWords {...link} />
                  </BaseMenu.Link>
                </li>
              ))}
            </Group>
          ))}
        </div>
      )}
      {feature && (
        <BaseMenu.Link closeOnClick href={feature.href} active={feature.href === current} data-slot="navigation-menu-feature" className={cn(featureLook, "w-64 shrink-0")}>
          <FeatureWords {...feature} />
        </BaseMenu.Link>
      )}
    </div>
  );
}

// The phone menu shows the same links, so it uses these too.
export const linkLook =
  "group/link flex items-start gap-3 rounded-lg p-2.5 outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=page]:bg-accent";
export const featureLook =
  "group/link flex flex-col overflow-hidden rounded-xl bg-muted outline-ring transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2";

export function Group({ label, className, children }: { label?: string; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      {label && (
        <p id={id} className="px-2.5 pt-1.5 pb-1.5 text-xs font-medium text-muted-foreground">
          {label}
        </p>
      )}
      <ul aria-labelledby={label && id}>{children}</ul>
    </div>
  );
}

export function LinkWords({ label, description, icon }: NavigationLink) {
  return (
    <>
      {icon && <span className="mt-0.5 shrink-0 text-muted-foreground transition-colors group-hover/link:text-foreground [&_svg]:size-5">{icon}</span>}
      <span className="min-w-0 text-sm">
        <span className="block font-semibold wrap-anywhere">{label}</span>
        {description && <span className="mt-0.5 block text-pretty text-muted-foreground">{description}</span>}
      </span>
    </>
  );
}

export function FeatureWords({ label, description, badge, picture }: NavigationFeature) {
  return (
    <>
      <span className="block min-h-0 overflow-hidden [&>img]:size-full [&>img]:object-cover [&>svg]:block [&>svg]:w-full">{picture}</span>
      <span className="block p-3.5 text-sm">
        {badge && (
          <Badge variant="blue" className="mb-2">
            {badge}
          </Badge>
        )}
        <span className="block font-semibold text-balance">{label}</span>
        {description && <span className="mt-0.5 block text-pretty text-muted-foreground">{description}</span>}
      </span>
    </>
  );
}
