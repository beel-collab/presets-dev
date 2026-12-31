"use client";

import { TicketRouter } from "@/components/presets/ticket-router";
import { moveTicket, teams } from "./sample";

export default function TicketRouterEmpty() {
  return <TicketRouter title="Support messages, sorted by AI" teams={teams} tickets={[]} onMove={moveTicket} />;
}
