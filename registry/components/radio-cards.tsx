"use client";

import { Checkbox } from "@base-ui/react/checkbox";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { Field } from "@base-ui/react/field";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

const group = "group/cards grid w-full gap-3";

const card = [
  "group relative flex min-w-0 cursor-pointer gap-3 rounded-lg border border-input bg-card p-4 text-left text-sm text-card-foreground transition-[background-color,border-color,scale] select-none",
  "outline-ring hover:not-data-disabled:bg-accent data-checked:bg-accent focus-visible:outline-2 focus-visible:outline-offset-3 active:not-data-disabled:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
  "data-disabled:cursor-not-allowed data-disabled:opacity-50 group-data-invalid/cards:border-destructive",
];

const outline = "pointer-events-none absolute -inset-px z-10 rounded-[inherit] border-2 border-primary opacity-0 group-data-checked:opacity-100";

/** One selected card at a time. The outline glides from the last card to the new one. */
export function RadioCards<Value extends string = string>({
  value: controlled,
  defaultValue,
  onValueChange,
  className,
  ref,
  ...props
}: WithClassName<RadioGroup.Props<Value>>) {
  const [value, setInner, root] = useFormValue<Value | undefined, HTMLDivElement>(controlled, defaultValue, ref);
  const last = useRef<Element>(null);

  useLayoutEffect(() => {
    const next = root.current?.querySelector("[data-checked] > [data-outline]") ?? null;
    const from = last.current?.isConnected && last.current !== next ? last.current.getBoundingClientRect() : null;
    last.current?.getAnimations().forEach((animation) => animation instanceof CSSTransition || animation.cancel());
    last.current = next;
    if (!next || !from?.width || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = next.getBoundingClientRect();
    const start =
      from.width === to.width && from.height === to.height
        ? { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }
        : { inset: `${from.top - to.top - 1}px ${to.right - from.right - 1}px ${to.bottom - from.bottom - 1}px ${from.left - to.left - 1}px` };
    next.animate([start, "inset" in start ? { inset: "-1px" } : { transform: "none" }], { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }, [root, value]);

  return (
    <RadioGroup<Value>
      ref={root}
      data-slot="radio-cards"
      value={value ?? (null as unknown as Value)}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.isCanceled) setInner(next);
      }}
      className={cn(group, className)}
      {...props}
    />
  );
}

interface CardText {
  title: ReactNode;
  description?: ReactNode;
  /** Shows on the right, such as a price. */
  aside?: ReactNode;
  /** Shows above the title. The card then stands upright, for cards side by side. */
  icon?: ReactNode;
}

export interface RadioCardProps extends Omit<WithClassName<Radio.Root.Props<string>>, "title" | "children">, CardText {}

export function RadioCard({ title, description, aside, icon, className, ...props }: RadioCardProps) {
  const id = useId();
  return (
    // A field of its own, so an outer Field labels the group and each card is named by its title.
    <Field.Root className="contents">
      <Radio.Root
        data-slot="radio-card"
        aria-labelledby={`${id}title`}
        aria-describedby={[description && `${id}more`, aside && `${id}aside`].filter(Boolean).join(" ") || undefined}
        className={cn(card, icon && "flex-col", className)}
        {...props}
      >
        <CardContent id={id} title={title} description={description} aside={aside} icon={icon}>
          <span className="grid size-4.5 shrink-0 place-items-center rounded-full border border-muted-foreground/70 bg-background transition-colors group-data-checked:border-primary group-data-checked:bg-primary">
            <span className="size-2 scale-0 rounded-full bg-primary-foreground transition-[scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-checked:scale-100 motion-reduce:transition-none" />
          </span>
        </CardContent>
        <span data-outline="" className={outline} />
      </Radio.Root>
    </Field.Root>
  );
}

/** Cards people can choose several of. It takes its name from the Field around it. */
export function CheckboxCards({ value: controlled, defaultValue = [], onValueChange, className, ref, ...props }: WithClassName<CheckboxGroup.Props>) {
  const [value, setValue, root] = useFormValue(controlled, defaultValue, ref);
  return (
    <CheckboxGroup
      ref={root}
      data-slot="checkbox-cards"
      value={value}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.isCanceled) setValue(next);
      }}
      className={cn(group, className)}
      {...props}
    />
  );
}

export interface CheckboxCardProps extends Omit<WithClassName<Checkbox.Root.Props>, "title" | "children">, CardText {}

export function CheckboxCard({ title, description, aside, icon, className, ...props }: CheckboxCardProps) {
  const id = useId();
  return (
    <Field.Item className="contents">
      <Checkbox.Root
        data-slot="checkbox-card"
        aria-labelledby={`${id}title`}
        aria-describedby={[description && `${id}more`, aside && `${id}aside`].filter(Boolean).join(" ") || undefined}
        className={cn(card, icon && "flex-col", className)}
        {...props}
      >
        <CardContent id={id} title={title} description={description} aside={aside} icon={icon}>
          <span className="grid size-4.5 shrink-0 place-items-center rounded-[5px] border border-muted-foreground/70 bg-background text-primary-foreground transition-colors group-data-checked:border-primary group-data-checked:bg-primary">
            <svg className="size-3.5 opacity-0 group-data-checked:opacity-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
        </CardContent>
        <span className={cn(outline, "transition-opacity motion-reduce:transition-none")} />
      </Checkbox.Root>
    </Field.Item>
  );
}

/** `children` is the circle or the box. */
function CardContent({ id, title, description, aside, icon, children }: CardText & { id: string; children: ReactNode }) {
  const price = aside && (
    <span id={`${id}aside`} className={cn("shrink-0 leading-5 font-medium tabular-nums", icon && "mt-1")}>
      {aside}
    </span>
  );
  const text = (
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="flex items-start justify-between gap-3">
        <span id={`${id}title`} className="min-w-0 leading-5 font-medium wrap-break-word">
          {title}
        </span>
        {!icon && price}
      </span>
      {description && (
        <span id={`${id}more`} className="text-xs text-pretty text-muted-foreground">
          {description}
        </span>
      )}
      {icon && price}
    </span>
  );
  if (icon) {
    return (
      <>
        <span className="flex w-full items-start justify-between gap-3 text-muted-foreground group-data-checked:text-foreground [&_svg:not([class*='size-'])]:size-5">
          {icon}
          {children}
        </span>
        {text}
      </>
    );
  }
  return (
    <>
      <span className="flex h-5 items-center">{children}</span>
      {text}
    </>
  );
}
