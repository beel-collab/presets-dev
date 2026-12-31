"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/presets/accordion";
import { Badge } from "@/components/presets/badge";
import { moneyWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import type { OrderItem } from "@/components/presets/checkout-sums";
import { NumberField } from "@/components/presets/number-field";
import { ColorChoice, SizeChoice } from "@/components/presets/product-page-choice";
import { Gallery } from "@/components/presets/product-page-gallery";
import { isColorSoldOut, isSoldOut, leftOf, type Measures, salePercent, type ShopDelivery, type ShopProduct, toOrderItem } from "@/components/presets/product-page-shop";
import { SizeGuide } from "@/components/presets/product-page-sizes";
import { RatingDisplay } from "@/components/presets/rating";
import { Skeleton, SkeletonText } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** How many of it are in the cart now, or how many are left when there are not enough. */
export type AddAnswer = { inCart: number } | { left: number };

export interface ProductPageProps {
  /** Leave it out while you load. */
  product?: ShopProduct;
  delivery: ShopDelivery;
  /** For the size guide. Without it, there is no size guide. */
  measures?: Measures;
  /** The color it starts with, such as the one people pressed in the list. */
  defaultColor?: string;
  /** Puts it in the cart, and gives back how many of it are in there now. When there are not enough, it gives back how many are left. Throw an error when it did not work. */
  onAdd: (item: OrderItem) => Promise<AddAnswer>;
  /** Where people go to pay. */
  checkoutHref: string;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

/** Everything about one product. */
export function ProductPage({ product, ...props }: ProductPageProps) {
  // Another product starts fresh.
  return product ? <Details key={product.id} product={product} {...props} /> : <Loading />;
}

function Details({ product, delivery, measures, defaultColor, onAdd, checkoutHref, currency = "USD", locale = "en-US", loading }: ProductPageProps & { product: ShopProduct }) {
  const [colorId, setColorId] = useState(() => (product.colors.find(({ id }) => id === defaultColor) ?? product.colors.find(({ id }) => !isColorSoldOut(product, id)) ?? product.colors[0]).id);
  const [chosen, setChosen] = useState<string>();
  const [count, setCount] = useState(1);
  /** What the line under the sizes says: nothing chosen yet, or the size is not there in the new color. */
  const [hint, setHint] = useState<"missing" | { gone: string }>();
  const [status, setStatus] = useState<"idle" | "adding" | "done">("idle");
  const [problem, setProblem] = useState("");
  const [added, setAdded] = useState<{ item: OrderItem; inCart: number }>();
  const [isButtonAway, setIsButtonAway] = useState(false);
  const sizes = useRef<HTMLDivElement>(null);
  const buy = useRef<HTMLDivElement>(null);

  const money = moneyWriter(locale, currency);
  const list = new Intl.ListFormat(locale, { type: "conjunction" });
  const color = product.colors.find(({ id }) => id === colorId) ?? product.colors[0];
  const hasSizes = product.sizes.length > 1;
  const size = hasSizes ? chosen : product.sizes[0];
  const left = size === undefined ? undefined : leftOf(product, color.id, size);
  const amount = Math.max(Math.min(count, left ?? count), 1);
  const percent = salePercent(product);
  const isGone = isColorSoldOut(product, color.id);
  const allGone = isSoldOut(product);

  useEffect(() => {
    const element = buy.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setIsButtonAway(!entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [loading]);

  // The check on the button is only a moment. What was added stays below it.
  useEffect(() => {
    if (status !== "done") return;
    const timer = setTimeout(() => setStatus("idle"), 1800);
    return () => clearTimeout(timer);
  }, [status]);

  function changeColor(next: string) {
    setColorId(next);
    setProblem("");
    if (chosen && leftOf(product, next, chosen) === 0) {
      setChosen(undefined);
      setHint(isColorSoldOut(product, next) ? undefined : { gone: chosen });
    } else if (hint !== "missing") setHint(undefined);
  }

  function askForSize() {
    setHint("missing");
    const box = sizes.current;
    const isSmooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    box?.querySelector<HTMLElement>("[role=radio]:not([data-disabled])")?.focus({ preventScroll: true });
    box?.scrollIntoView({ block: isButtonAway ? "center" : "nearest", behavior: isSmooth ? "smooth" : "instant" });
  }

  async function add() {
    if (status === "adding" || isGone) return;
    if (size === undefined) return askForSize();
    setStatus("adding");
    setProblem("");
    const item = toOrderItem(product, color, size, amount);
    try {
      const answer = await onAdd(item);
      if ("inCart" in answer) {
        setAdded({ item, inCart: answer.inCart });
        setStatus("done");
        setCount(1);
        return;
      }
      setProblem(answer.left > 0 ? `Nothing was added. We only have ${answer.left} more of these.` : "Nothing was added. All that we have are in your cart.");
    } catch {
      setProblem("It was not added. Check your connection and try again.");
    }
    setStatus("idle");
    if (isButtonAway) buy.current?.scrollIntoView({ block: "center" });
  }

  if (loading) return <Loading />;

  const isInCart = added !== undefined && size !== undefined && added.item.id === toOrderItem(product, color, size, 1).id;
  const goneSizes = product.sizes.filter((one) => leftOf(product, color.id, one) === 0);
  const message = isGone
    ? allGone
      ? "Sold out in every color and size."
      : `${color.name} is sold out in every size.`
    : hint === "missing" && !size
      ? "Choose a size first."
      : hint && hint !== "missing" && !size
        ? `${hint.gone} is sold out in ${color.name}. Choose another size.`
        : left !== undefined && left <= 3
          ? `Only ${left} left in ${size}.`
          : goneSizes.length
            ? `${list.format(goneSizes)} ${goneSizes.length > 1 ? "are" : "is"} sold out in ${color.name}.`
            : "";

  const label = isGone ? "Sold out" : status === "done" ? "Added" : "Add to cart";
  const button = (className?: string) => (
    <Button size="lg" onClick={add} loading={status === "adding"} disabled={isGone} focusableWhenDisabled className={cn("min-w-0 flex-1", className)}>
      {status === "done" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" pathLength="1" strokeDasharray="1" className="transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
        </svg>
      )}
      {label}
    </Button>
  );
  const price = (
    <>
      {percent > 0 && <span className="sr-only">Now </span>}
      {money(product.price)}
    </>
  );

  return (
    <div data-slot="product-page" className="@container w-full max-w-5xl">
      <div className="grid gap-x-12 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <Gallery key={color.id} name={product.name} photos={color.photos} />

        <div className="flex min-w-0 flex-col gap-6 self-start @3xl:sticky @3xl:top-[calc(var(--header-height,0px)+1.5rem)]">
          <div>
            <p className="text-sm text-muted-foreground">{product.kind}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance wrap-anywhere">{product.name}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm">
              {product.reviews > 0 && (
                <>
                  <RatingDisplay value={product.rating} locale={locale} />
                  <span aria-hidden="true" className="font-medium tabular-nums">{new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(product.rating)}</span>
                </>
              )}
              <span className="text-muted-foreground">
                {product.reviews > 0 ? new Intl.NumberFormat(locale).format(product.reviews) : "No"} {product.reviews === 1 ? "review" : "reviews"}
                {product.reviews === 0 && " yet"}
              </span>
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-2xl font-semibold tracking-tight tabular-nums">
              <span>{price}</span>
              {percent > 0 && (
                <>
                  <s className="text-base font-normal tracking-normal text-muted-foreground">
                    <span className="sr-only">Before </span>
                    {money(product.was ?? 0)}
                  </s>
                  <Badge variant="orange" className="tracking-normal">
                    {percent}% off
                  </Badge>
                </>
              )}
            </p>
            <p className="mt-4 text-pretty text-muted-foreground">{product.about}</p>
          </div>

          {product.colors.length > 1 && <ColorChoice product={product} value={color.id} onValueChange={changeColor} />}

          {hasSizes ? (
            <SizeChoice
              ref={sizes}
              product={product}
              color={color.id}
              value={size}
              onValueChange={(next) => {
                setChosen(next);
                setHint(undefined);
                setProblem("");
              }}
              message={message}
              isWrong={hint === "missing" && !size && !isGone}
              guide={measures && <SizeGuide sizes={product.sizes} measures={measures} size={size} fit={product.fit} locale={locale} />}
            />
          ) : (
            <p role="status" className="text-sm text-muted-foreground empty:hidden">
              {message}
            </p>
          )}

          <div ref={buy}>
            <div className="flex gap-3">
              {!isGone && (
                <NumberField
                  aria-label="How many"
                  value={amount}
                  min={1}
                  max={left ?? 99}
                  onValueChange={(next) => {
                    setCount(next ?? 1);
                    setProblem("");
                  }}
                  locale={locale}
                  className="w-32 shrink-0 *:h-11"
                />
              )}
              {button()}
            </div>
            <p role="alert" className="mt-2.5 text-sm text-pretty text-destructive empty:hidden">
              {problem}
            </p>
            <Added added={added} checkoutHref={checkoutHref} money={money} />
            {allGone && <p className="mt-2.5 text-sm text-pretty text-muted-foreground">We do not know yet when it comes back.</p>}
          </div>

          <ul className="flex flex-col gap-3 text-sm">
            <Good icon="M3 6h11v10H3zM14 9h4l3 4v3h-7M7 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4M17 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4" title={`At your door ${delivery.days}`}>
              {delivery.price}
            </Good>
            <Good icon="M4 9h11a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4" title={delivery.returnTitle}>
              {delivery.returnDays}
            </Good>
          </ul>

          <Accordion className="border-t text-sm">
            <AccordionItem>
              <AccordionTrigger as="h2">Delivery and returns</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-2">
                <p>
                  Delivery takes {delivery.days} and costs {delivery.price}.
                </p>
                {delivery.pickUp && <p>{delivery.pickUp}</p>}
                <p>{delivery.returns}</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem>
              <AccordionTrigger as="h2">Material and care</AccordionTrigger>
              <AccordionContent>
                <ul className="flex list-disc flex-col gap-1.5 pl-4">
                  {product.material.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* On a phone, the button follows when the first one is out of sight. */}
      <div
        inert={!isButtonAway}
        className={cn(
          "sticky bottom-0 z-10 -mx-4 mt-4 flex items-center gap-3 border-t bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none @3xl:hidden",
          !isButtonAway && "translate-y-full opacity-0",
        )}
      >
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-medium">{isInCart ? `${added.inCart} in your cart` : product.name}</p>
          {isInCart ? (
            <a href={checkoutHref} className="rounded-sm underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2">
              Check out
            </a>
          ) : (
            <p className="truncate text-muted-foreground tabular-nums">{[money(product.price * amount), hasSizes ? (size ?? "no size yet") : color.name].join(", ")}</p>
          )}
        </div>
        {button("max-w-44")}
      </div>
    </div>
  );
}

/** The answer: what went into the cart, and the way to pay. */
function Added({ added, checkoutHref, money }: { added?: { item: OrderItem; inCart: number }; checkoutHref: string; money: (amount: number) => string }) {
  return (
    <div className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", added ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
      <div className="min-h-0 overflow-hidden">
        <div role="status">
          {added && (
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-green-soft p-3 text-sm text-green-ink">
              {added.item.src && <img src={added.item.src} alt="" className="aspect-4/5 w-12 shrink-0 rounded-md object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">In your cart</p>
                <p className="text-pretty">
                  {added.inCart} × {added.item.detail}, {money(added.item.price * added.inCart)}
                </p>
              </div>
              <a href={checkoutHref} className={cn(buttonVariants({ variant: "secondary" }), "bg-background text-foreground")}>
                Check out
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Good({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={icon} />
      </svg>
      <p>
        <span className="block font-medium">{title}</span>
        <span className="text-muted-foreground">{children}</span>
      </p>
    </li>
  );
}

function Loading() {
  return (
    <div className="@container w-full max-w-5xl">
      <p role="status" className="sr-only">
        Loading the product
      </p>
      <div aria-hidden="true" className="grid gap-x-12 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="grid content-start gap-3 @3xl:grid-cols-3">
          {["one", "two", "three", "four"].map((key, index) => (
            <Skeleton key={key} className={cn("aspect-4/5 h-auto rounded-xl", index > 0 ? "@max-3xl:hidden" : "@3xl:col-span-full")} />
          ))}
        </div>
        <div className="flex flex-col gap-6">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-7 w-24" />
          <SkeletonText lines={2} />
          <Skeleton className="h-18 w-3/5" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      </div>
    </div>
  );
}
