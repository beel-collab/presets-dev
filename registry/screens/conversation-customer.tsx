import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import type { Customer, Order } from "@/components/presets/conversation-state";
import { CopyValue } from "@/components/presets/copy-button";
import { cn } from "@/lib/utils";

interface ConversationCustomerProps {
  customer: Customer;
  orders: Order[];
  /** The order that a fact in the draft comes from. */
  source?: string;
}

/** Who it is and what they bought. Beside the talk, or in a sheet on small screens. */
export function ConversationCustomer({ customer, orders, source }: ConversationCustomerProps) {
  return (
    <div className="space-y-7 text-sm">
      <section aria-label="Customer">
        <div className="flex items-center gap-3">
          <Avatar name={customer.name} size="lg" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold">{customer.name}</h2>
            <p className="truncate text-muted-foreground">{customer.city}</p>
          </div>
        </div>
        <div className="mt-3 -ml-2 flex flex-col items-start">
          <CopyValue value={customer.email} className="font-sans text-sm" />
          <CopyValue value={customer.phone} className="font-sans text-sm" />
        </div>
        <p className="mt-1 text-muted-foreground">{customer.since}</p>
      </section>

      <section aria-label="Orders">
        <h2 className="text-base font-semibold">Orders</h2>
        <ul className="mt-3 space-y-2">
          {orders.map(({ id, date, state, isReturned, items, total }) => (
            <li
              key={id}
              data-source={id}
              className={cn("scroll-my-4 rounded-xl bg-muted p-4 transition-shadow duration-200 motion-reduce:transition-none dark:bg-card", id === source && "ring-2 ring-primary")}
            >
              <h3 className="flex justify-between gap-3 font-medium">
                <span>Order {id}</span>
                <span className="tabular-nums">{total}</span>
              </h3>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs leading-5 text-muted-foreground">
                {date}
                <Badge variant={isReturned ? "orange" : "green"}>{state}</Badge>
              </p>
              <ul className="mt-3 space-y-1">
                {items.map(({ name, price }) => (
                  <li key={name} className="flex justify-between gap-3">
                    <span className="min-w-0 text-pretty">{name}</span>
                    <span className="text-muted-foreground tabular-nums">{price}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        {orders.length === 0 && <p className="mt-2 text-muted-foreground">Nothing yet.</p>}
      </section>
    </div>
  );
}
