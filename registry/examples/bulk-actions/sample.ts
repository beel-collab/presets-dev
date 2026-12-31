import type { ActionId, Filter, Order, OrderServer, OrderStatus, RunResult } from "@/components/presets/bulk-actions-server";

// Sample content: 1,812 orders of a shop, 1,240 of them new.
const firstNames = ["Paige", "Owen", "Mira", "Jonas", "Lena", "Sam", "Ines", "Tomas", "Abby", "Nora", "Emil", "Clara", "Mateo"];
const lastNames = ["Nash", "Adams", "Solberg", "Weber", "Hoff", "Ortiz", "Costa", "Novak", "Moore", "Hughes", "Lind"];
const cities = ["Oslo", "Vienna", "Lisbon", "Leeds", "Ghent", "Porto", "Graz"];
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Stands in for your server. It keeps the orders in the browser.
export function createSampleServer(): OrderServer {
  let orders: Order[] = Array.from({ length: 1812 }, (_, index) => ({
    id: `${5812 - index}`,
    customer: `${firstNames[(index * 5) % 13]} ${lastNames[(index * 7) % 11]}`,
    city: cities[(index * 3) % 7],
    items: 1 + ((index * index) % 4),
    total: 24 + ((index * 37) % 190),
    status: index < 1240 ? "New" : index % 9 ? "Shipped" : "Canceled",
    day: new Date(Date.UTC(2026, 11, 22) - Math.floor(index / 45) * 86_400_000).toISOString().slice(0, 10),
  }));
  const history = new Map<string, Map<string, OrderStatus>>();
  const tried = new Set<string>();

  const matches = ({ search, status }: Filter) => {
    const words = search.trim().toLowerCase();
    return (order: Order) => (status === "All" || order.status === status) && `${order.id} ${order.customer} ${order.city}`.toLowerCase().includes(words);
  };
  const setStatus = (changes: Map<string, OrderStatus>) => {
    orders = orders.map((order) => (changes.has(order.id) ? { ...order, status: changes.get(order.id) as OrderStatus } : order));
  };

  function findProblem({ id, status }: Order, action: ActionId) {
    if (action !== "ship") return;
    if (status !== "New") return `Already ${status.toLowerCase()}`;
    if (Number(id) % 400 === 1) return "The address has no house number";
    // Works the second time.
    if (Number(id) % 137 === 52 && !tried.has(id)) {
      tried.add(id);
      return "The carrier did not answer";
    }
  }

  return {
    async load({ page, pageSize, ids, ...filter }) {
      await wait(250);
      const found = orders.filter(ids ? ({ id }) => ids.includes(id) : matches(filter));
      return { orders: found.slice((page - 1) * pageSize, page * pageSize), total: found.length };
    },

    async run(action, target, { signal, onProgress }) {
      const chosen = "ids" in target ? orders.filter(({ id }) => target.ids.includes(id)) : orders.filter(matches(target.match)).filter(({ id }) => !target.except.includes(id));
      const failed: RunResult["failed"] = [];
      const old = new Map<string, OrderStatus>();
      const next = new Map<string, OrderStatus>();
      const batch = Math.max(Math.ceil(chosen.length / 40), 1);
      let done = 0;
      await wait(300);
      for (let start = 0; start < chosen.length && !signal.aborted; start += batch) {
        for (const order of chosen.slice(start, start + batch)) {
          const reason = findProblem(order, action);
          if (reason) failed.push({ id: order.id, reason });
          else {
            done++;
            if (action === "receipt") continue;
            old.set(order.id, order.status);
            next.set(order.id, action === "ship" ? "Shipped" : "Canceled");
          }
        }
        onProgress(done + failed.length);
        await wait(90);
      }
      setStatus(next);
      const id = `run-${history.size + 1}`;
      history.set(id, old);
      return { id, done, failed };
    },

    async undo(id, { onProgress }) {
      const old = history.get(id) ?? new Map();
      for (let part = 1; part <= 8; part++) {
        await wait(80);
        onProgress(Math.round((old.size * part) / 8));
      }
      setStatus(old);
    },
  };
}
