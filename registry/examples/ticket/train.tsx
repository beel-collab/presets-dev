import { Ticket, TicketFields, TicketMain, TicketStub } from "@/components/presets/ticket";
import { Code } from "./code";

export default function TicketTrain() {
  return (
    <Ticket aria-label="Train from Hamburg to Copenhagen" className="max-w-2xl">
      <TicketMain className="flex flex-col">
        <div className="grid grid-cols-[auto_minmax(1.5rem,1fr)_auto] items-center gap-x-4">
          <p>
            <span className="block text-3xl font-semibold tracking-tight tabular-nums">8:04</span>
            Hamburg
          </p>
          <div className="text-center text-xs text-muted-foreground">
            4 h 37 min
            <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="mt-1.5 h-2 w-full" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M1 4h98" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="mt-1 block">Direct</span>
          </div>
          <p className="text-end">
            <span className="block text-3xl font-semibold tracking-tight tabular-nums">12:41</span>
            Copenhagen
          </p>
        </div>
        <TicketFields
          className="mt-auto pt-6"
          fields={[
            { label: "Date", value: "Fri, Oct 23" },
            { label: "Train", value: "EC 392" },
            { label: "Class", value: "2nd" },
            { label: "Traveler", value: "Lena Hoff" },
          ]}
        />
      </TicketMain>
      <TicketStub className="bg-blue-soft text-blue-ink">
        <p className="flex gap-6 text-start text-xs">
          <span>
            Coach <span className="block text-2xl font-semibold tabular-nums">21</span>
          </span>
          <span>
            Seat <span className="block text-2xl font-semibold tabular-nums">64</span>
          </span>
        </p>
        <Code text="EC392-21-64-HOFF" label="Code for the conductor" className="size-24" />
      </TicketStub>
    </Ticket>
  );
}
