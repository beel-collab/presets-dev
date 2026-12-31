import { Ticket, TicketFields, TicketMain, TicketStub } from "@/components/presets/ticket";
import { photos } from "@/registry/examples/cover-flow/photos";
import { Code } from "./code";

export default function TicketBasic() {
  return (
    <Ticket aria-label="Ticket for Presets Build 2027" className="max-w-3xl">
      <TicketMain className="flex p-0">
        {/* On a phone the photo keeps away from the seam. */}
        <img src={photos.dune(352, 600)} alt="" className="m-3 me-0 w-22 shrink-0 rounded-xl bg-muted object-cover @lg/ticket:m-0 @lg/ticket:w-44 @lg/ticket:rounded-none" />
        <div className="flex min-w-0 flex-1 flex-col p-4 @lg/ticket:p-6">
          <p className="text-muted-foreground">Conference for developers</p>
          <h3 className="mt-1 text-2xl leading-tight font-semibold tracking-tight text-balance">Presets Build 2027</h3>
          <TicketFields
            className="mt-auto pt-6 @lg/ticket:grid @lg/ticket:grid-cols-[auto_1fr] @lg/ticket:gap-x-10"
            fields={[
              { label: "Date", value: "Thu, Mar 18" },
              { label: "Doors", value: "9:00" },
              { label: "Place", value: "Harbor Hall, Oslo" },
              { label: "Guest", value: "Mira Solberg" },
            ]}
          />
        </div>
      </TicketMain>
      <TicketStub>
        <Code text="BUILD-2027-0412" label="Code for the door" />
        <p className="font-medium">
          Row C, seat 12
          <span className="block text-xs font-normal text-muted-foreground tabular-nums">No. 0412</span>
        </p>
      </TicketStub>
    </Ticket>
  );
}
