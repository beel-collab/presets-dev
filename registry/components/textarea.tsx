import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <BaseField.Control
      data-slot="textarea"
      className={cn(
        // Grows with the text, and people only pull it larger where the browser cannot do that. 16px text on phones stops iOS from zooming in.
        "field-sizing-content supports-[field-sizing:content]:resize-none min-h-24 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-base transition-colors sm:text-sm",
        "outline-ring placeholder:text-muted-foreground hover:enabled:border-ring/30 focus-visible:outline-2 focus-visible:-outline-offset-1",
        "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:outline-destructive",
        className,
      )}
      render={<textarea />}
      {...(props as BaseField.Control.Props)}
    />
  );
}
