"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { MoneyInput } from "@/components/presets/money-input";
import { NumberField } from "@/components/presets/number-field";
import { nameOf } from "@/components/presets/products-list";
import { ProductsPictures } from "@/components/presets/products-pictures";
import { currency, findChanges, fitVariants, locale, type Product, type ProductOption } from "@/components/presets/products-stock";
import { ProductsVariants } from "@/components/presets/products-variants";
import { Switch } from "@/components/presets/switch";
import { TagInput } from "@/components/presets/tag-input";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

export interface ProductsEditorProps {
  /** As it is saved. Missing while it is new. */
  saved?: Product;
  /** With the changes that are not saved yet. */
  product: Product;
  isSaving: boolean;
  onEdit: (part: Partial<Product> | ((now: Product) => Partial<Product>)) => void;
  onSave: () => void;
  onDiscard: () => void;
  onCopy: () => void;
  onDelete: () => void;
  onClose: () => void;
  upload: (file: File) => Promise<string>;
}

/** One product. Changes wait here until people save them, also when they look at another product first. */
export function ProductsEditor({ saved, product, isSaving, onEdit, onSave, onDiscard, onCopy, onDelete, onClose, upload }: ProductsEditorProps) {
  const [tries, setTries] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const changes = findChanges(saved, product);
  const isChanged = changes.length > 0;
  const problems = { name: !product.name.trim(), price: product.price === null };

  useEffect(() => {
    if (tries > 0) panel.current?.querySelector<HTMLElement>("input[aria-invalid=true]")?.focus();
  }, [tries]);

  function save() {
    if (!isChanged) return;
    if (problems.name || problems.price) return setTries(tries + 1);
    setTries(0);
    onSave();
    // The button goes away, so the keyboard continues at the title.
    panel.current?.querySelector<HTMLElement>("[data-title]")?.focus();
  }

  function setOptions(options: ProductOption[]) {
    onEdit((now) => ({ options, variants: fitVariants(options, now.variants) }));
  }

  // A new product starts with its name. Later the stock is what people come for.
  const basics = (
    <div className={cn("flex flex-col gap-5", saved && "border-t pt-6")}>
      <Field invalid={tries > 0 && problems.name}>
        <FieldLabel>Name</FieldLabel>
        <Input data-name value={product.name} onValueChange={(name) => onEdit({ name })} />
        <FieldError match={tries > 0 && problems.name}>Enter a name.</FieldError>
      </Field>
      <Field invalid={tries > 0 && problems.price}>
        <FieldLabel>Price</FieldLabel>
        <MoneyInput currency={currency} locale={locale} value={product.price} onValueChange={(price) => onEdit({ price })} />
        <FieldError match={tries > 0 && problems.price}>Enter a price.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Text</FieldLabel>
        <Textarea value={product.about} onChange={(event) => onEdit({ about: event.target.value })} placeholder="What people should know about it" className="min-h-20" />
      </Field>
    </div>
  );

  return (
    <div
      ref={panel}
      className="@container/editor flex min-h-full w-full flex-col"
      onKeyDown={(event) => {
        if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "s") return;
        event.preventDefault();
        // A field that is being typed in keeps its number when it loses the focus.
        if (event.target instanceof HTMLElement) event.target.blur();
        // It waits for the blur, so the number is in it too.
        setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-save]")?.click());
      }}
    >
      <div className="sticky top-(--top) z-20 flex h-16 items-center gap-1 border-b bg-background px-2 @3xl/products:top-0 @3xl/products:pr-3 @3xl/products:pl-4">
        <Button variant="ghost" size="icon" aria-label="Back to all products" onClick={onClose} className="size-10 @3xl/products:hidden">
          <Icon path="m14 6-6 6 6 6" />
        </Button>
        <div className="min-w-0 flex-1">
          <h2 data-title tabIndex={-1} className="truncate text-base font-semibold outline-none">
            {nameOf(product)}
          </h2>
          <p role="status" className="truncate text-xs text-muted-foreground">
            {!saved ? "Not in the list yet" : isChanged ? `Changed: ${changes.join(", ").toLowerCase()}` : isSaving ? "Saving" : product.isShown ? "In the shop" : "Hidden from the shop"}
          </p>
        </div>
        {isChanged && (
          <>
            <Button variant="ghost" size="sm" onClick={onDiscard}>
              Discard
            </Button>
            <Button data-save size="sm" onClick={save}>
              Save
            </Button>
          </>
        )}
        {saved && (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More actions" className={cn(isChanged && "@max-sm/editor:hidden")} />}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="5" cy="12" r="1.75" />
                <circle cx="12" cy="12" r="1.75" />
                <circle cx="19" cy="12" r="1.75" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onCopy}>Make a copy</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                Delete product
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="@max-3xl/products:hidden">
          <Icon path="M18 6 6 18M6 6l12 12" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-7 p-4">
        {!saved && basics}
        <ProductsPictures name={nameOf(product)} photos={product.photos} onChange={(change) => onEdit((now) => ({ photos: change(now.photos) }))} upload={upload} />

        <ProductsVariants product={product} onChange={onEdit} />

        <Field className="flex-row items-center gap-3">
          <FieldLabel className="mr-auto leading-5">Low stock at</FieldLabel>
          <NumberField className="w-32" min={0} max={9999} step="any" locale={locale} format={{ maximumFractionDigits: 0 }} value={product.lowAt} onValueChange={(lowAt) => onEdit({ lowAt: Math.round(lowAt ?? 0) })} />
          <span aria-hidden="true" className="text-sm">or fewer</span>
        </Field>

        {saved && basics}

        <div className="flex flex-col gap-4 border-t pt-6">
          <h3 className="text-base font-semibold">Options</h3>
          {product.options.map((option, index) => (
            <div key={index} className="grid gap-2 @sm/editor:grid-cols-[7rem_minmax(0,1fr)]">
              <Input
                aria-label={`Option ${index + 1}`}
                value={option.name}
                placeholder="Such as Size"
                onValueChange={(name) => onEdit((now) => ({ options: now.options.with(index, { ...now.options[index], name }) }))}
              />
              <TagInput
                aria-label={`Values of ${option.name || `option ${index + 1}`}`}
                placeholder={option.values.length ? undefined : "Such as Small, Large"}
                value={option.values}
                onValueChange={(values) => setOptions(product.options.with(index, { ...option, values }))}
              />
            </div>
          ))}
          {product.options.length < 2 && (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 self-start px-2 text-muted-foreground"
              onClick={() => {
                onEdit((now) => ({ options: [...now.options, { name: "", values: [] }] }));
                const index = product.options.length + 1;
                requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>(`[aria-label="Option ${index}"]`)?.focus());
              }}
            >
              <Icon path="M12 5v14M5 12h14" />
              Add an option
            </Button>
          )}
        </div>

        <Field className="flex-row items-start justify-between gap-4 border-t pt-6">
          <div className="space-y-1.5">
            <FieldLabel>Show in the shop</FieldLabel>
            <FieldDescription>When it is off, only you can see it.</FieldDescription>
          </div>
          <Switch checked={product.isShown} onCheckedChange={(isShown) => onEdit({ isShown })} />
        </Field>
      </div>

    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
