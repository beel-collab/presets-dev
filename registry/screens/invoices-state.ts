"use client";

import { useEffect, useRef, useState } from "react";
import type { Invoice } from "@/components/presets/invoices-sums";
import { toast } from "@/components/presets/toast";

export type SaveInvoice = (id: string, invoice?: Invoice) => Promise<unknown>;

/** The invoices. What people see never waits for the server, and a late answer never changes it. */
export function useInvoices(first: Invoice[], save: SaveInvoice) {
  const [invoices, setInvoices] = useState(first);
  const latest = useRef({ invoices, save });
  const timers = useRef(new Map<string, number>());
  const busy = useRef(new Set<string>());

  useEffect(() => {
    latest.current = { invoices, save };
  });

  /** Waits a moment, so typing a line is one call and not twenty. */
  function send(id: string) {
    clearTimeout(timers.current.get(id));
    timers.current.set(id, window.setTimeout(() => sendNow(id), 500));
  }

  async function sendNow(id: string) {
    // One call at a time for each invoice. So the newest version is always the last one to arrive.
    if (busy.current.has(id)) return send(id);
    timers.current.delete(id);
    busy.current.add(id);
    const invoice = latest.current.invoices.find((one) => one.id === id);
    try {
      await latest.current.save(id, invoice);
    } catch {
      // A newer version is on its way already.
      if (!timers.current.has(id)) {
        toast(invoice ? `The invoice for ${invoice.customer.name || "a new customer"} is not saved` : "The draft is not deleted yet", {
          description: "Your change stays on this page. Check your connection.",
          type: "error",
          action: { label: "Try again", onClick: () => send(id) },
        });
      }
    } finally {
      busy.current.delete(id);
    }
  }

  // Leaving the page sends what is still waiting.
  useEffect(() => {
    const waiting = timers.current;
    return () => {
      for (const [id, timer] of waiting) {
        clearTimeout(timer);
        const { invoices: all, save: saveLast } = latest.current;
        void (async () => saveLast(id, all.find((one) => one.id === id)))().catch(() => {});
      }
      waiting.clear();
    };
  }, []);

  return {
    invoices,
    add(invoice: Invoice) {
      setInvoices((all) => [...all, invoice]);
      send(invoice.id);
    },
    /** Changes only the part that is given, so undoing one thing keeps everything people did after it. */
    change(id: string, part: Partial<Invoice> | ((invoice: Invoice) => Partial<Invoice>)) {
      setInvoices((all) => all.map((one) => (one.id === id ? { ...one, ...(typeof part === "function" ? part(one) : part) } : one)));
      send(id);
    },
    remove(id: string) {
      setInvoices((all) => all.filter((one) => one.id !== id));
      send(id);
    },
  };
}
