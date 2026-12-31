"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Field } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import { type ChangeEvent, type ClipboardEvent, type ComponentProps, type FocusEvent, type KeyboardEvent, type Ref, Fragment, useLayoutEffect, useRef, useState } from "react";
import { flagOf, type PhoneCountry, phoneCountries } from "@/components/presets/phone-input-countries";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface PhoneInputProps
  extends Omit<BaseInput.Props, "className" | "value" | "defaultValue" | "onValueChange" | "render" | "type"> {
  className?: string;
  /** The international number, such as "+12125550134". Empty text when there is none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The country at first, when there is no number yet. */
  defaultCountry?: string;
  countries?: PhoneCountry[];
  /** The countries most of your people are from, such as ["US", "CA"]. They come first in the list. */
  commonCountries?: string[];
}

/** What people typed: only digits, or a plus and digits while the country is not known. */
interface Entry {
  country: PhoneCountry;
  digits: string;
}

export function PhoneInput({
  className,
  value,
  defaultValue = "",
  onValueChange,
  defaultCountry = "US",
  countries = phoneCountries,
  commonCountries = [],
  required,
  disabled,
  placeholder,
  ref,
  ...props
}: PhoneInputProps) {
  const read = (number: string) => readNumber(number, countries.find(({ code }) => code === defaultCountry) ?? countries[0], countries);
  const [entry, setEntry] = useState<Entry>(() => read(value ?? defaultValue));
  const input = useFormReset<HTMLElement>(ref, () => setEntry(read(value ?? defaultValue)));
  const [caret, setCaret] = useState<{ at: number }>();
  const [picked, setPicked] = useState(false);
  const box = useRef<HTMLInputElement>(null);

  // A new value from outside wins over what was typed.
  const now = value === undefined || value === toInternational(entry) ? entry : readNumber(value, entry.country, countries);
  const { country, digits } = now;
  const isOpen = digits.startsWith("+");
  const text = isOpen ? digits : group(country, digits);
  const number = toInternational(now);

  useLayoutEffect(() => {
    if (caret && box.current === document.activeElement) box.current?.setSelectionRange(caret.at, caret.at);
  }, [caret]);

  function save(next: Entry, digitsBefore: number) {
    if (next.country.code !== country.code) setPicked(true);
    setEntry(next);
    setCaret({ at: placeAfter(next.digits.startsWith("+") ? next.digits : group(next.country, next.digits), digitsBefore) });
    const changed = toInternational(next);
    if (changed !== number) onValueChange?.(changed);
  }

  function accept(typed: string, at: number) {
    const before = typed.slice(0, at).replace(/\D/g, "").length;
    const all = typed.replace(/\D/g, "");
    if (!typed.trimStart().startsWith("+")) {
      return save({ country, digits: all.slice(0, 15 - country.dial.length + (country.trunk?.length ?? 0)) }, before);
    }
    const next = readNumber(`+${all.slice(0, 15)}`, country, countries);
    save(next, next.digits.startsWith("+") ? before : Math.max(before - (all.length - next.digits.length), 0));
  }

  function change(event: ChangeEvent<HTMLInputElement>) {
    const { inputType = "" } = event.nativeEvent as InputEvent;
    let typed = event.currentTarget.value;
    let at = event.currentTarget.selectionStart ?? typed.length;
    // Brackets and spaces are not part of the number. Deleting one removes the digit next to it.
    if (inputType.startsWith("deleteContent") && typed.length === text.length - 1 && /[^\d+]/.test(text[at])) {
      if (inputType === "deleteContentBackward") {
        const digit = typed.slice(0, at).search(/\d\D*$/);
        if (digit >= 0) [typed, at] = [typed.slice(0, digit) + typed.slice(digit + 1), digit];
      } else {
        typed = typed.slice(0, at) + typed.slice(at).replace(/\d/, "");
      }
    }
    accept(typed, at);
  }

  function paste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    if (event.currentTarget.readOnly) return;
    const exit = country.dial === "1" ? /^\D*011(?=\D*[1-9])/ : /^\D*00(?=\D*[1-9])/;
    const pasted = event.clipboardData.getData("text").replace(exit, "+").replace(/\(0\)/, "");
    const international = pasted.match(/\+[\d\s()./-]+/)?.[0];
    if (international) return accept(international, international.length);
    const { selectionStart, selectionEnd } = event.currentTarget;
    const before = text.slice(0, selectionStart ?? 0) + pasted.replace(/\D/g, "");
    accept(before + text.slice(selectionEnd ?? 0), before.length);
  }

  const [fewest, most] = isOpen ? [8, 15] : country.digits.map((count) => count + country.dial.length);

  return (
    <div
      data-slot="phone-input"
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "relative flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full items-center rounded-md border border-input bg-background transition-colors has-disabled:opacity-50",
        "outline-ring not-data-disabled:hover:border-ring/30 has-[[data-slot=phone-number]:focus-visible]:outline-2 has-[[data-slot=phone-number]:focus-visible]:-outline-offset-1",
        "has-aria-invalid:border-destructive has-aria-invalid:outline-destructive",
        className,
      )}
    >
      {/* A field of its own, so the label and the errors around it belong to the number and not to the country. */}
      <Field.Root disabled={disabled} className="h-full">
        <CountryPicker
          country={country}
          unknown={isOpen}
          countries={countries}
          common={commonCountries}
          moves={picked}
          onPick={(next) => {
            const national = isOpen ? "" : digits;
            setPicked(true);
            save({ country: next, digits: national }, national.length);
          }}
          box={box}
        />
      </Field.Root>
      <BaseInput
        ref={input}
        {...props}
        disabled={disabled}
        value={number}
        onValueChange={(next) => save(readNumber(next, country, countries), 15)}
        render={(input) => (
          <NumberBox
            {...input}
            shown={text}
            box={box}
            required={required}
            pattern={`\\+[0-9]{${fewest},${most}}`}
            placeholder={placeholder ?? country.formats[country.formats.length - 1].replace(/#/g, "0")}
            onType={change}
            onPaste={paste}
          />
        )}
      />
      <span role="status" className="sr-only">
        {picked && !isOpen ? `${country.name}, +${country.dial}` : ""}
      </span>
    </div>
  );
}

interface NumberBoxProps extends ComponentProps<"input"> {
  shown: string;
  box: Ref<HTMLInputElement>;
  onType: (event: ChangeEvent<HTMLInputElement>) => void;
}

/** Two inputs: people type in the first, and the second one holds the international number for the form and its checks. */
function NumberBox({ shown, box, ref, name, value, required, pattern, onChange, onType, onBlur, onKeyDown, onPaste, className, ...props }: NumberBoxProps) {
  const hidden = useRef<HTMLInputElement>(null);
  const visible = useRef<HTMLInputElement>(null);
  /** Base UI reads the value from the event, so it gets the international number. */
  const forHidden = <Event extends FocusEvent | KeyboardEvent>(event: Event) => ({ ...event, currentTarget: hidden.current ?? event.currentTarget }) as Event;

  return (
    <>
      <input
        {...props}
        ref={(element) => {
          visible.current = element;
          return setRef(box, element);
        }}
        data-slot="phone-number"
        type="tel"
        autoComplete={props.autoComplete ?? "tel"}
        aria-required={required}
        value={shown}
        onChange={onType}
        onPaste={onPaste}
        onBlur={(event) => onBlur?.(forHidden(event) as FocusEvent<HTMLInputElement>)}
        onKeyDown={(event) => onKeyDown?.(forHidden(event) as KeyboardEvent<HTMLInputElement>)}
        // 16px text on phones stops iOS from zooming in when the input is focused.
        className={cn("h-full w-full min-w-0 bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm", className)}
      />
      <input
        ref={(element) => {
          hidden.current = element;
          return setRef(ref, element);
        }}
        name={name}
        value={value}
        required={required}
        pattern={pattern}
        disabled={props.disabled}
        onChange={onChange}
        onFocus={() => visible.current?.focus()}
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
    </>
  );
}

function setRef<Element>(ref: Ref<Element> | undefined, element: Element | null) {
  if (typeof ref === "function") return ref(element);
  if (ref) ref.current = element;
}

interface CountryPickerProps {
  country: PhoneCountry;
  /** The number starts with a country code that is not in the list. */
  unknown: boolean;
  countries: PhoneCountry[];
  common: string[];
  moves: boolean;
  onPick: (country: PhoneCountry) => void;
  box: React.RefObject<HTMLInputElement | null>;
}

function CountryPicker({ country, unknown, countries, common, moves, onPick, box }: CountryPickerProps) {
  const chose = useRef(false);
  const first = common.flatMap((code) => countries.find((item) => item.code === code) ?? []);

  return (
    <Combobox.Root
      items={[...first, ...countries.filter((item) => !first.includes(item))]}
      value={unknown ? null : country}
      onOpenChange={(open) => {
        if (open) chose.current = false;
      }}
      onValueChange={(next) => {
        if (!next) return;
        chose.current = true;
        onPick(next);
      }}
      itemToStringLabel={({ name }) => name}
      filter={(item, query) => {
        const wanted = query.trim().toLowerCase();
        const dial = wanted.replace(/^\+/, "");
        return item.name.toLowerCase().includes(wanted) || item.code.toLowerCase() === wanted || (dial !== "" && item.dial.startsWith(dial));
      }}
      autoHighlight
    >
      <Combobox.Trigger
        aria-label={unknown ? "Country, unknown" : `Country, ${country.name} +${country.dial}`}
        className="flex h-full w-27 cursor-pointer items-center gap-1.5 rounded-l-[calc(var(--radius-md)-1px)] border-r px-3 text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 data-disabled:cursor-not-allowed data-disabled:hover:bg-transparent"
      >
        <span className="flex-1 overflow-hidden text-left whitespace-nowrap">
          <span
            key={unknown ? "" : country.code}
            className={cn(
              "flex items-center gap-1.5 transition-[translate,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              // The new country rolls in, so people see that their number changed it.
              moves && "starting:translate-y-full starting:opacity-0",
            )}
          >
            {unknown ? (
              <Icon path="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9s.5-6 3.5-9Z" />
            ) : (
              <>
                <Flag code={country.code} />
                <span className="tabular-nums">+{country.dial}</span>
              </>
            )}
          </span>
        </span>
        <Icon path="m6 9 6 6 6-6" className="size-3.5 text-muted-foreground" />
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={5} align="start" collisionPadding={8} className="z-50 outline-hidden">
          <Combobox.Popup
            aria-label="Countries"
            // After a choice, people go on with the number.
            finalFocus={() => (chose.current ? box.current : true)}
            className={cn(
              "w-72 max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-hidden",
              "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none",
            )}
          >
            <Combobox.Input
              aria-label="Search countries"
              placeholder="Search by name or code"
              className="h-9 w-full border-b bg-transparent px-3.5 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
            />
            <Combobox.Empty className="px-3 py-2.5 text-sm text-muted-foreground empty:p-0">
              Not in the list. Type the number with a plus instead.
            </Combobox.Empty>
            {/* While there is more below, the last row fades out. */}
            <style href="phone-input-list" precedence="default">
              {`@property --phone-input-edge { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes phone-input-edge { from, 90% { --phone-input-edge: 2.5rem } to { --phone-input-edge: 0px } }
[data-slot=phone-input-list] { mask-image: linear-gradient(#000 calc(100% - var(--phone-input-edge)), transparent); animation: phone-input-edge linear both; animation-timeline: scroll(self); }`}
            </style>
            <Combobox.List data-slot="phone-input-list" className="max-h-[min(17rem,calc(var(--available-height)-2.5rem))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-hidden data-empty:p-0">
              {(item: PhoneCountry) => (
                <Fragment key={item.code}>
                  <Combobox.Item
                    value={item}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-base pointer-coarse:min-h-11 outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground sm:text-sm"
                  >
                    <Flag code={item.code} />
                    <span className="min-w-0 flex-1 truncate">{item.name}</span>
                    <Combobox.ItemIndicator className="shrink-0">
                      <Icon path="M20 6 9 17l-5-5" />
                    </Combobox.ItemIndicator>
                    <span className="shrink-0 text-muted-foreground tabular-nums">+{item.dial}</span>
                  </Combobox.Item>
                  {item === first.at(-1) && <div aria-hidden="true" className="-mx-1 my-1 h-px bg-border last:hidden" />}
                </Fragment>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

/** Windows has no flags. It shows the two letters of the country in the same place. */
function Flag({ code }: { code: string }) {
  return (
    <span aria-hidden="true" className="w-6 shrink-0 text-center text-lg leading-none">
      {flagOf(code)}
    </span>
  );
}

/** Finds the country of an international number. Countries that share a code, such as +1, keep the one already chosen. */
function readNumber(value: string, current: PhoneCountry, countries: PhoneCountry[]): Entry {
  const digits = value.replace(/\D/g, "");
  if (!value.startsWith("+")) return { country: current, digits };
  const best = [current, ...countries.filter(({ main }) => main), ...countries];
  const country = best.filter(({ dial }) => digits.startsWith(dial)).sort((one, other) => other.dial.length - one.dial.length)[0];
  if (!country) return { country: current, digits: `+${digits}` };
  return { country, digits: withoutTrunk(country, digits.slice(country.dial.length)) };
}

function toInternational({ country, digits }: Entry) {
  if (digits.startsWith("+")) return digits.length > 1 ? digits : "";
  const national = withoutTrunk(country, digits);
  return national && `+${country.dial}${national}`;
}

function withoutTrunk({ trunk, digits: [, most] }: PhoneCountry, digits: string) {
  // A 0 in front is never part of the number. An 8 or a 1 can be, unless there is a digit too many.
  const hasTrunk = trunk && digits.startsWith(trunk) && (trunk.startsWith("0") || digits.length > most);
  return hasTrunk ? digits.slice(trunk.length) : digits;
}

function group(country: PhoneCountry, digits: string) {
  const national = withoutTrunk(country, digits);
  const count = (format: string) => format.split("#").length - 1;
  const format = country.formats.find((each) => count(each) >= national.length) ?? country.formats[country.formats.length - 1];
  let text = "";
  let used = 0;
  for (const character of format) {
    if (used === national.length) break;
    text += character === "#" ? national[used++] : character;
  }
  // A 0 in front stays next to its digits, as people write it: 0171 1234567, but 1 (212) 555-0134.
  const front = digits.slice(0, digits.length - national.length);
  return front + (text && front.length && front !== "0" ? " " : "") + text + national.slice(used);
}

/** The place in the text right after this many digits. */
function placeAfter(text: string, count: number) {
  let index = text.startsWith("+") ? 1 : 0;
  for (let seen = 0; seen < count && index < text.length; index += 1) if (/\d/.test(text[index])) seen += 1;
  return index;
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg className={cn("size-4 shrink-0", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
