"use client";

import { TicketRouter } from "@/components/presets/ticket-router";
import { forgetLesson, lessons, moveTicket, teams, tickets } from "./sample";

export default function TicketRouterBasic() {
  return <TicketRouter title="Support messages, sorted by AI" teams={teams} tickets={tickets} lessons={lessons} onMove={moveTicket} onForget={forgetLesson} />;
}
