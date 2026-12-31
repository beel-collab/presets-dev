"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/components/presets/products-stock";
import { toast } from "@/components/presets/toast";

/** Your own server calls. Throw an error when one fails. */
export interface ProductServer {
  save: (products: Product[]) => Promise<unknown>;
  remove: (ids: string[]) => Promise<unknown>;
  /** Gives back the address of the picture. */
  upload: (file: File) => Promise<string>;
}

type Drafts = Record<string, Product>;

/** The products, and the changes that people did not save yet. */
export function useProducts(first: Product[], server: ProductServer) {
  const [products, setProducts] = useState(first);
  /** A draft stays when people open another product, so nothing they typed gets lost. */
  const [drafts, setDrafts] = useState<Drafts>({});
  const [saving, setSaving] = useState<string[]>([]);
  const latest = useRef({ products, server });
  const line = useRef(Promise.resolve());

  useEffect(() => {
    latest.current = { products, server };
  });

  /** Calls go out one after the other, so an older change can never arrive last. */
  function send(ids: string[], job: () => Promise<unknown>, failed: string) {
    setSaving((all) => [...all, ...ids]);
    line.current = line.current.then(async () => {
      try {
        await job();
      } catch {
        toast(failed, { description: "Your change stays on this page. Check your connection.", type: "error", action: { label: "Try again", onClick: () => send(ids, job, failed) } });
      }
      // The same product can be in the line twice, so only one entry goes.
      setSaving((all) => ids.reduce((rest, id) => (rest.includes(id) ? rest.toSpliced(rest.indexOf(id), 1) : rest), all));
    });
  }

  function saveNow(ids: string[], what: string) {
    // Always the newest version, not the one from when the button was pressed.
    const job = async () => {
      const list = latest.current.products.filter(({ id }) => ids.includes(id));
      if (list.length) await latest.current.server.save(list);
    };
    send(ids, job, `${what} not saved`);
  }

  function put(product: Product) {
    setProducts((all) => (all.some(({ id }) => id === product.id) ? all.map((one) => (one.id === product.id ? product : one)) : [product, ...all]));
    // The job reads the newest list, so it waits until React has put it there.
    setTimeout(() => saveNow([product.id], `“${product.name}” is`));
  }

  const dropDraft = (ids: string[]) => setDrafts((all) => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.includes(id))));

  return {
    products,
    drafts,
    saving,
    edit(id: string, part: Partial<Product> | ((now: Product) => Partial<Product>)) {
      // A photo can arrive long after the product was saved, so this looks up the newest version.
      const saved = latest.current.products.find((one) => one.id === id);
      setDrafts((all) => {
        const now = all[id] ?? saved;
        return now ? { ...all, [id]: { ...now, ...(typeof part === "function" ? part(now) : part) } } : all;
      });
    },
    /** Also for a new product, at the start of the list. */
    save(draft: Product) {
      put(draft);
      dropDraft([draft.id]);
    },
    discard: (id: string) => dropDraft([id]),
    restore: (draft: Product) => setDrafts((all) => ({ ...all, [draft.id]: draft })),
    /** Changes some parts of many products, also in drafts that are not saved yet. */
    changeMany(ids: string[], change: (product: Product) => Partial<Product>) {
      const apply = (product: Product) => (ids.includes(product.id) ? { ...product, ...change(product) } : product);
      setProducts((all) => all.map(apply));
      setDrafts((all) => Object.fromEntries(Object.entries(all).map(([id, draft]) => [id, apply(draft)])));
      setTimeout(() => saveNow(ids, ids.length === 1 ? "The product is" : `${ids.length} products are`));
    },
    remove(ids: string[]) {
      setProducts((all) => all.filter(({ id }) => !ids.includes(id)));
      dropDraft(ids);
      send(ids, () => latest.current.server.remove(ids), ids.length === 1 ? "The product is not deleted" : `${ids.length} products are not deleted`);
    },
    /** Puts deleted products back where they were. */
    bringBack(list: { product: Product; at: number; draft?: Product }[]) {
      setProducts((all) => list.reduce((now, { product, at }) => now.toSpliced(at, 0, product), all));
      setDrafts((all) => ({ ...all, ...Object.fromEntries(list.flatMap(({ product, draft }) => (draft ? [[product.id, draft]] : []))) }));
      setTimeout(() => saveNow(list.map(({ product }) => product.id), "The products are"));
    },
  };
}
