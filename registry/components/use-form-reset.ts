"use client";

import { type Ref, type RefObject, useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from "react";

/** Runs after the form of the element was reset. React also resets a form after its action. */
export function useFormReset<Node extends Element>(ref: Ref<Node> | undefined, onReset: () => void): RefObject<Node | null> {
  const element = useRef<Node>(null);
  useImperativeHandle(ref, () => element.current as Node, []);
  const run = useEffectEvent(onReset);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function listen(event: Event) {
      const node = element.current;
      // The form is not always around it: a field can also name its form.
      const field = node instanceof HTMLInputElement || node instanceof HTMLButtonElement ? node : node?.querySelector("input");
      const own = field?.form ?? node?.closest("form");
      if (!node || !own || own !== event.target) return;
      const boxes = node instanceof HTMLInputElement ? [node] : [...node.querySelectorAll<HTMLInputElement>("input[aria-hidden=true]")];
      const were = boxes.map((box) => box.checked);
      clearTimeout(timer);
      // The event comes first, and then the browser changes the hidden inputs.
      timer = setTimeout(() => {
        if (event.defaultPrevented) return;
        // React does not know about that change. Without it, the screen and the form would not say the same.
        boxes.forEach((box, index) => {
          if (box.checked !== were[index]) box.checked = were[index];
        });
        run();
      });
    }
    document.addEventListener("reset", listen);
    return () => {
      document.removeEventListener("reset", listen);
      clearTimeout(timer);
    };
  }, []);

  return element;
}

/** Holds a value that people change. After a form reset it is the default value again. */
export function useFormValue<Value, Node extends Element = HTMLElement>(controlled: Value | undefined, defaultValue: Value, ref?: Ref<Node>) {
  const [inner, setInner] = useState(defaultValue);
  const element = useFormReset(ref, () => setInner(() => defaultValue));
  return [controlled === undefined ? inner : controlled, (next: Value) => setInner(() => next), element] as const;
}
