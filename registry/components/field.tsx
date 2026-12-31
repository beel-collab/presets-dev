import { Field as BaseField } from "@base-ui/react/field";
import { Form as BaseForm } from "@base-ui/react/form";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

/** Use instead of <form>, so errors show in FieldError and not in a browser popup. */
export const Form = BaseForm;

export function Field({ className, ...props }: WithClassName<BaseField.Root.Props>) {
  return <BaseField.Root data-slot="field" className={cn("flex w-full flex-col items-start gap-2", className)} {...props} />;
}

/** One radio or checkbox inside a Field, with its own label and hint. */
export function FieldItem({ className, ...props }: WithClassName<BaseField.Item.Props>) {
  return <BaseField.Item data-slot="field-item" className={cn("flex items-start gap-3 **:data-[slot=field-label]:leading-4.5", className)} {...props} />;
}

export interface FieldLabelProps extends WithClassName<BaseField.Label.Props> {
  /** A quiet word after the label, such as "Required" or "Optional". */
  note?: ReactNode;
}

export function FieldLabel({ className, note, children, ...props }: FieldLabelProps) {
  return (
    <BaseField.Label
      data-slot="field-label"
      className={cn("text-sm leading-none font-medium data-disabled:opacity-50", className)}
      {...props}
    >
      {children}
      {note && <span className="ms-2 font-normal text-muted-foreground">{note}</span>}
    </BaseField.Label>
  );
}

export function FieldDescription({ className, ...props }: WithClassName<BaseField.Description.Props>) {
  return (
    <BaseField.Description
      data-slot="field-description"
      className={cn("text-xs leading-snug text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

export function FieldError({ className, ...props }: WithClassName<BaseField.Error.Props>) {
  return (
    <BaseField.Error
      data-slot="field-error"
      className={cn(
        "relative ps-5.5 text-xs leading-snug text-pretty text-destructive",
        // A small round mark. The empty text after the slash keeps it out of screen readers.
        "before:absolute before:start-0 before:top-px before:grid before:size-4 before:place-items-center before:rounded-full before:bg-destructive before:text-[0.6875rem] before:leading-none before:font-bold before:text-background before:content-['!'_/_'']",
        className,
      )}
      {...props}
    />
  );
}
