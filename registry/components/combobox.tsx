"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { createContext, type ReactNode, use, useRef } from "react";
import {
  BusyIcon,
  OptionAction,
  OptionActionItem,
  OptionMessage,
  type OptionSearch,
  type OptionSearchProps,
  useOptionSearch,
} from "@/components/presets/option-search";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export type ComboboxProps<Value, Item = Value> = BaseCombobox.Root.Props<Value, false, Item> & OptionSearchProps<Value>;

/** Typing highlights the first match, so Enter picks it. */
export function Combobox<Value, Item = Value>({ autoHighlight = true, search, minLetters, onCreate, ...props }: ComboboxProps<Value, Item>) {
  if (!search && !onCreate) return <PlainCombobox autoHighlight={autoHighlight} {...props} />;
  return (
    <SearchCombobox
      autoHighlight={autoHighlight}
      search={search}
      minLetters={minLetters}
      onCreate={onCreate}
      // With search or onCreate the items are a plain list of values.
      {...(props as BaseCombobox.Root.Props<Value>)}
    />
  );
}

function PlainCombobox<Value, Item>({ value: controlled, defaultValue = null, onValueChange, inputRef, ...props }: BaseCombobox.Root.Props<Value, false, Item>) {
  const [value, setValue, input] = useFormValue<Value | null, HTMLInputElement>(controlled, defaultValue, inputRef);
  return (
    <BaseCombobox.Root<Value, false, Item>
      inputRef={input}
      value={value}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.isCanceled) setValue(next);
      }}
      {...props}
    />
  );
}

/** Set when the combobox asks a server or creates options. */
const SearchContext = createContext<OptionSearch | null>(null);

function SearchCombobox<Value>({
  search,
  minLetters,
  onCreate,
  items,
  value: controlled,
  defaultValue = null,
  onValueChange,
  onInputValueChange,
  onOpenChange,
  onOpenChangeComplete,
  itemToStringLabel,
  itemToStringValue,
  isItemEqualToValue,
  filter,
  actionsRef,
  inputRef,
  children,
  ...props
}: ComboboxProps<Value>) {
  const [value, setInner, input] = useFormValue<Value | null, HTMLInputElement>(controlled, defaultValue, inputRef);
  const ownActions = useRef<BaseCombobox.Root.Actions>(null);
  const actions = actionsRef ?? ownActions;
  const pressed = useRef<{ value: Value | null; details: BaseCombobox.Root.ChangeEventDetails }>(null);
  const { contains } = BaseCombobox.useFilter({ multiple: true });

  const getLabel = (item: Value) => (item instanceof OptionAction ? item.label : (itemToStringLabel?.(item) ?? String(read(item, "label"))));
  const getValue = (item: Value) => (item instanceof OptionAction ? item.value : (itemToStringValue?.(item) ?? read(item, "value")));

  const { list, ...options } = useOptionSearch<Value>({
    search,
    minLetters,
    onCreate,
    items: (items as readonly Value[] | undefined) ?? [],
    chosen: value === null ? [] : [value],
    getLabel,
    getValue,
    onCreated(item, { untouched }) {
      // People who typed on or chose something else no longer wait for it.
      if (!pressed.current || !untouched || pressed.current.value !== value) return;
      onValueChange?.(item, pressed.current.details);
      setInner(item);
      actions.current?.close();
    },
  });

  return (
    <SearchContext value={options}>
      <BaseCombobox.Root<Value>
        inputRef={input}
        items={list}
        filter={search ? null : (item, query, toLabel) => item instanceof OptionAction || (filter ?? contains)(item, query, toLabel)}
        value={value}
        onValueChange={(next, details) => {
          if (next instanceof OptionAction) {
            details.cancel();
            pressed.current = { value, details };
            options.run(next);
            return;
          }
          onValueChange?.(next, details);
          if (!details.isCanceled) setInner(next);
        }}
        onInputValueChange={(text, details) => {
          onInputValueChange?.(text, details);
          if (details.reason === "input-change") options.type(text);
          else if (details.reason === "clear-press") options.reset();
        }}
        onOpenChange={(open, details) => {
          if (!open && options.holdOpen(details.reason)) return details.cancel();
          onOpenChange?.(open, details);
          if (open && details.reason !== "input-change") options.start();
        }}
        onOpenChangeComplete={(open) => {
          onOpenChangeComplete?.(open);
          if (!open) options.reset();
        }}
        itemToStringLabel={getLabel}
        itemToStringValue={(item) => String(getValue(item))}
        // The server sends new objects each time, so they are compared by their value.
        isItemEqualToValue={(a, b) => (isItemEqualToValue && !(a instanceof OptionAction) ? isItemEqualToValue(a, b) : getValue(a) === getValue(b))}
        actionsRef={actions}
        {...props}
      >
        {children}
      </BaseCombobox.Root>
    </SearchContext>
  );
}

/** Reads { value, label } the way Base UI does. Other items stand for themselves. */
function read(item: unknown, key: "value" | "label") {
  return item && typeof item === "object" && key in item ? (item as Record<string, unknown>)[key] : item;
}

export const ComboboxGroup = BaseCombobox.Group;
export const ComboboxCollection = BaseCombobox.Collection;

const iconButton =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:not-data-disabled:bg-accent hover:not-data-disabled:text-accent-foreground focus-visible:outline-2 data-disabled:cursor-not-allowed";

export function ComboboxInput({ className, onKeyDown, ...props }: WithClassName<BaseCombobox.Input.Props>) {
  const options = use(SearchContext);
  return (
    <BaseCombobox.InputGroup
      data-slot="combobox-input"
      className={cn(
        "flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full min-w-0 items-center rounded-md border border-input bg-background pr-1 transition-colors",
        "outline-ring not-data-disabled:hover:border-ring/30 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
        "has-aria-invalid:border-destructive has-aria-invalid:outline-destructive data-disabled:opacity-50",
        // The first letter would look out at the round corner of the list.
        "has-data-popup-open:[&~[data-slot=field-description]]:invisible",
        className,
      )}
    >
      <BaseCombobox.Input
        // 16px text on phones stops iOS from zooming in when the input is focused.
        className="h-full w-full min-w-0 bg-transparent pl-3 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm"
        onKeyDown={(event) => {
          onKeyDown?.(event);
          options?.onKeyDown(event);
        }}
        {...props}
      />
      <BaseCombobox.Clear aria-label="Clear" className={cn(iconButton, "data-disabled:hidden")}>
        <Icon path="M18 6 6 18M6 6l12 12" />
      </BaseCombobox.Clear>
      <BaseCombobox.Trigger aria-label="Show options" className={iconButton}>
        {options ? <BusyIcon busy={options.searching} path="m6 9 6 6 6-6" /> : <Icon path="m6 9 6 6 6-6" />}
      </BaseCombobox.Trigger>
    </BaseCombobox.InputGroup>
  );
}

export interface ComboboxContentProps extends Omit<WithClassName<BaseCombobox.Popup.Props>, "children"> {
  /** Returns the ComboboxItem for each option that matches. */
  children: BaseCombobox.List.Props["children"];
  /** Shown when nothing matches. */
  empty?: ReactNode;
  /** With `search`: shown before typing when there are no `items`. */
  hint?: ReactNode;
}

// At the end of the list the fade goes away. Browsers without scroll-driven animations show no fade.
const fadeStyles = `
@property --combobox-fade { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes combobox-fade { from { --combobox-fade: 2.75rem; } to { --combobox-fade: 0px; } }
@supports (animation-timeline: scroll()) {
  .presets-combobox-list {
    mask-image: linear-gradient(to top, transparent, #000 var(--combobox-fade));
    animation: combobox-fade linear both;
    animation-timeline: scroll(self);
    animation-range: calc(100% - 2.75rem) 100%;
  }
}`;

export function ComboboxContent({ className, children, empty = "No matches.", hint, ...props }: ComboboxContentProps) {
  const options = use(SearchContext);
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner sideOffset={4} className="z-50 outline-hidden">
        <BaseCombobox.Popup
          data-slot="combobox-content"
          className={cn(
            "w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden",
            "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        >
          {options ? (
            <OptionMessage options={options} hint={hint} empty={empty} />
          ) : (
            <BaseCombobox.Empty className="px-3 py-2.5 text-base text-muted-foreground empty:p-0 sm:text-sm">{empty}</BaseCombobox.Empty>
          )}
          <style href="presets-combobox" precedence="default">
            {fadeStyles}
          </style>
          {/* The last row that fits fades out, so people see that the list goes on. */}
          <BaseCombobox.List className="presets-combobox-list max-h-[min(19.25rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden data-empty:p-0">
            {options && typeof children === "function"
              ? (item, index) => (item instanceof OptionAction ? <OptionActionItem key={item.value} action={item} value={item} /> : children(item, index))
              : children}
          </BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}

export function ComboboxItem({ className, children, ...props }: WithClassName<BaseCombobox.Item.Props>) {
  return (
    <BaseCombobox.Item
      data-slot="combobox-item"
      className={cn(
        "flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-base pointer-coarse:min-h-11 outline-hidden select-none sm:text-sm",
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      <BaseCombobox.ItemIndicator className="shrink-0">
        <Icon path="M20 6 9 17l-5-5" />
      </BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );
}

export function ComboboxGroupLabel({ className, ...props }: WithClassName<BaseCombobox.GroupLabel.Props>) {
  return (
    <BaseCombobox.GroupLabel
      data-slot="combobox-group-label"
      className={cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
