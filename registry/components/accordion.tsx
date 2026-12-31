import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

/** Closed answers stay on the page, so the browser's search can find and open them. */
export function Accordion({ className, hiddenUntilFound = true, ...props }: WithClassName<BaseAccordion.Root.Props>) {
  return (
    <BaseAccordion.Root
      data-slot="accordion"
      hiddenUntilFound={hiddenUntilFound}
      className={cn("w-full divide-y", className)}
      {...props}
    />
  );
}

export function AccordionItem({ className, ...props }: WithClassName<BaseAccordion.Item.Props>) {
  return <BaseAccordion.Item data-slot="accordion-item" className={cn(className)} {...props} />;
}

export interface AccordionTriggerProps extends WithClassName<BaseAccordion.Trigger.Props> {
  /** The heading level that fits the page around the accordion. */
  as?: "h2" | "h3" | "h4";
}

export function AccordionTrigger({ as: Tag = "h3", className, children, ...props }: AccordionTriggerProps) {
  return (
    <BaseAccordion.Header render={<Tag />}>
      <BaseAccordion.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex w-full cursor-pointer items-center justify-between gap-4 rounded-sm py-4 text-left font-semibold",
          "underline-offset-4 outline-ring hover:not-data-disabled:underline focus-visible:outline-2",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
        <svg
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-panel-open:rotate-45 motion-reduce:transition-none"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export function AccordionContent({ className, children, ...props }: WithClassName<BaseAccordion.Panel.Props>) {
  return (
    <BaseAccordion.Panel
      data-slot="accordion-content"
      className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={cn("pr-6 pb-4 text-pretty text-muted-foreground", className)}>{children}</div>
    </BaseAccordion.Panel>
  );
}
