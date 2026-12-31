"use client";

import { type ComponentType, createElement, lazy, Suspense } from "react";

const examples = new Map<string, ComponentType>();

/** Loads the code of one example only when it is shown. */
function find(file: string) {
  const known = examples.get(file);
  if (known) return known;
  const name = file.replace(/^examples\//, "").replace(/\.tsx$/, "");
  const Piece = lazy<ComponentType>(() => import(`@/registry/examples/${name}.tsx`));
  examples.set(file, Piece);
  return Piece;
}

/** An example, by its path inside registry. */
export function Example({ file }: { file: string }) {
  return <Suspense>{createElement(find(file))}</Suspense>;
}
