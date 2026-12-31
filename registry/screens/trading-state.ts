"use client";

import { useState } from "react";
import { type Account, type Answer, fill, type Order, type Side, type TradingServer, wait, withdraw } from "@/components/presets/trading-math";
import { toast } from "@/components/presets/toast";

/** One order on its way: people write it, check it, and send it. */
export interface Ticket {
  side: Side;
  shares: number | null;
  /** Off means the price of the moment. */
  hasLimit: boolean;
  limit: number | null;
  step: "write" | "check" | "sending" | "failed" | "done";
  /** The order as people saw it when they checked it. What they agree to is what goes out. */
  checked?: { order: Order; price: number };
  answer?: Answer;
}

/** The first price of their own is a little better than now, on a round number, so there is a line to drag. */
export const betterPrice = (price: number, side: Side) => Math.max(Math.round((price * (side === "buy" ? 0.99 : 1.01)) / 10) * 10, 1);

/** The account and one ticket for each company, so nothing typed gets lost when people look at another one. */
export function useTrading(first: Account, server: TradingServer, priceOf: (symbol: string) => number, startShares: number | null = null) {
  const [account, setAccount] = useState(first);
  const [tickets, setTickets] = useState<Record<string, Ticket>>({});
  const [canceling, setCanceling] = useState<string[]>([]);

  const start = (symbol: string, side: Side): Ticket => ({ side, shares: startShares, hasLimit: true, limit: betterPrice(priceOf(symbol), side), step: "write" });
  const change = (symbol: string, part: Partial<Ticket>) => setTickets((all) => ({ ...all, [symbol]: { ...(all[symbol] ?? start(symbol, "buy")), ...part } }));

  function take(order: Order, answer: Answer) {
    setAccount((now) => (answer.status === "filled" ? fill(now, order, answer.price) : wait(now, order)));
  }

  async function send(checked: { order: Order; price: number }) {
    const { symbol } = checked.order;
    change(symbol, { step: "sending", checked });
    try {
      const answer = await server.send(checked.order, checked.price);
      take(checked.order, answer);
      change(symbol, { step: "done", answer });
    } catch {
      // It may have arrived all the same. The same id goes out again, so it cannot happen twice.
      change(symbol, { step: "failed" });
    }
  }

  async function cancel(order: Order, onGone: () => void) {
    setCanceling((all) => [...all, order.id]);
    try {
      await server.cancel(order.id);
      onGone();
      setAccount((now) => withdraw(now, order.id));
      toast("Order canceled", {
        action: {
          label: "Undo",
          onClick: async () => {
            const again = { ...order, id: crypto.randomUUID() };
            try {
              take(again, await server.send(again, priceOf(order.symbol)));
            } catch {
              toast("The order did not come back", { description: "Write it again to be sure.", type: "error" });
            }
          },
        },
      });
    } catch {
      toast("The order is not canceled", { description: "It can still go through.", type: "error", action: { label: "Try again", onClick: () => void cancel(order, onGone) } });
    }
    setCanceling((all) => all.filter((id) => id !== order.id));
  }

  return {
    account,
    canceling,
    ticketOf: (symbol: string) => tickets[symbol] ?? start(symbol, "buy"),
    change,
    reset: (symbol: string, side: Side) => setTickets((all) => ({ ...all, [symbol]: start(symbol, side) })),
    send,
    cancel,
  };
}
