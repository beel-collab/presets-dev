import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export function Tabs({ className, ...props }: WithClassName<BaseTabs.Root.Props>) {
  return <BaseTabs.Root data-slot="tabs" className={cn("flex w-full flex-col gap-4", className)} {...props} />;
}

export interface TabsListProps extends WithClassName<BaseTabs.List.Props> {
  /** false leaves out the line that glides under the open tab, for tabs with a look of their own. */
  line?: boolean;
}

export function TabsList({ className, children, line = true, ...props }: TabsListProps) {
  return (
    <BaseTabs.List
      data-slot="tabs-list"
      className={cn("relative flex max-w-full gap-5 self-start overflow-x-auto", className)}
      {...props}
    >
      {children}
      {line && (
        <BaseTabs.Indicator
          renderBeforeHydration
          className="absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) rounded-full bg-foreground transition-[translate,width] duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        />
      )}
    </BaseTabs.List>
  );
}

export function TabsTrigger({ className, ...props }: WithClassName<BaseTabs.Tab.Props>) {
  return (
    <BaseTabs.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-(--radius-button) text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors select-none",
        "hover:not-data-disabled:text-foreground data-active:text-foreground",
        "outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: WithClassName<BaseTabs.Panel.Props>) {
  return (
    <BaseTabs.Panel
      data-slot="tabs-content"
      className={cn("rounded-md text-sm outline-ring focus-visible:outline-2 focus-visible:outline-offset-2", className)}
      {...props}
    />
  );
}
