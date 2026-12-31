export type OrderStatus = "New" | "Shipped" | "Canceled";

export interface Order {
  id: string;
  customer: string;
  city: string;
  items: number;
  total: number;
  status: OrderStatus;
  /** Year-month-day. */
  day: string;
}

export interface Filter {
  search: string;
  status: OrderStatus | "All";
}

/** What people chose: some orders by id, or everything that matches the filter without a few. */
export type Target = { ids: string[] } | { match: Filter; except: string[] };

export type ActionId = "ship" | "receipt" | "cancel";

export interface RunOptions {
  signal: AbortSignal;
  onProgress: (done: number) => void;
}

export interface RunResult {
  /** Undo needs it. */
  id: string;
  done: number;
  failed: { id: string; reason: string }[];
}

export interface OrderServer {
  /** One page of orders. With ids, only these, whatever the filter says. */
  load: (query: Filter & { page: number; pageSize: number; ids?: string[] }) => Promise<{ orders: Order[]; total: number }>;
  /** Does one thing with many orders. It returns what worked when people stop it in the middle. */
  run: (action: ActionId, target: Target, options: RunOptions) => Promise<RunResult>;
  undo: (id: string, options: RunOptions) => Promise<void>;
}
