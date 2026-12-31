import { Badge } from "@/components/presets/badge";
import { List, ListItem } from "@/components/presets/list";

const dates = [
  { day: "12", month: "May", title: "Release 4.2", place: "All regions", time: "9:00 AM", state: "Confirmed", variant: "green" },
  { day: "14", month: "May", title: "Design review", place: "Room Oslo", time: "8:30 AM", state: "Confirmed", variant: "green" },
  { day: "15", month: "May", title: "Security check", place: "Video call", time: "1:30 PM", state: "Needs a person", variant: "orange" },
  { day: "19", month: "May", title: "Demo, Lumen Labs", place: "Video call", time: "2:00 PM", state: "Asked", variant: "blue" },
] as const;

export default function ListBasic() {
  return (
    <List label="Next dates" className="max-w-lg">
      {dates.map(({ day, month, title, place, time, state, variant }) => (
        <ListItem
          key={title}
          href={`#date-${day}`}
          title={title}
          description={
            <>
              {place}
              <span className="max-sm:hidden">, </span>
              {/* On a phone the time has its own line in every row. */}
              <span className="max-sm:block">{time}</span>
            </>
          }
          start={
            <span className="grid size-11 place-content-center rounded-lg bg-secondary text-center text-secondary-foreground">
              <span className="text-xs leading-3.5">{month}</span>
              <span className="text-base leading-5 font-semibold tabular-nums">{day}</span>
            </span>
          }
          end={<Badge variant={variant}>{state}</Badge>}
        />
      ))}
    </List>
  );
}
