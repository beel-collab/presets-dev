import { Select, SelectContent, SelectGroup, SelectGroupLabel, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { StatusDot } from "@/components/presets/status-dot";
import { belongs, nameOf, personOf, type Question, type View, views } from "@/components/presets/support-inbox-state";
import type { Teammate } from "@/components/presets/support-talk";
import { cn } from "@/lib/utils";

export interface InboxViewsProps {
  me: string;
  team: Teammate[];
  view: View;
  questions: Question[];
  onView: (view: View) => void;
  className?: string;
}

const othersOf = ({ me, team }: InboxViewsProps) => team.filter(({ name }) => name !== me).map(({ name, status }) => ({ id: `person:${name}` as View, name, status }));

/** What to look at, in one line above the list. */
export function InboxViews({ me, view, questions, onView, className }: InboxViewsProps) {
  return (
    <nav aria-label="Questions" className={cn("overflow-x-auto [scrollbar-width:none]", className)}>
      <ul className="flex gap-5">
        {views.map(({ id, name }) => {
          const count = questions.filter((question) => belongs(question, id, me)).length;
          return (
            <li key={id}>
              <button
                type="button"
                aria-current={id === view || undefined}
                onClick={() => onView(id)}
                className="flex h-9 cursor-pointer items-center gap-1.5 border-b-2 border-transparent text-sm font-medium whitespace-nowrap text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current]:border-foreground aria-[current]:text-foreground"
              >
                {name}
                {id !== "closed" && count > 0 && <span className="font-normal text-muted-foreground tabular-nums">{count}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** What one person has. */
export function InboxTeamSelect(props: InboxViewsProps) {
  const { me, view, questions, onView, className } = props;
  const others = othersOf(props);
  if (!others.length) return null;
  return (
    <Select value={personOf(view) ? view : null} items={others.map(({ id, name }) => ({ value: id, label: name }))} onValueChange={(next) => next && onView(next as View)}>
      <SelectTrigger aria-label="Team" className={cn("h-8 text-xs", className)}>
        <SelectValue placeholder="Team" />
      </SelectTrigger>
      <SelectContent>
        {others.map(({ id, name, status }) => (
          <SelectItem key={id} value={id}>
            <StatusDot status={status} label={name} />
            <span className="ml-2 text-muted-foreground tabular-nums">{questions.filter((question) => belongs(question, id, me)).length || ""}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** The same choice for small screens. */
export function InboxViewSelect(props: InboxViewsProps) {
  const { me, view, questions, onView, className } = props;
  const others = othersOf(props);
  const option = (id: View) => (
    <SelectItem key={id} value={id}>
      {nameOf(id)}
      <span className="ml-2 text-muted-foreground tabular-nums">{questions.filter((question) => belongs(question, id, me)).length}</span>
    </SelectItem>
  );
  return (
    <Select value={view} items={[...views, ...others].map(({ id, name }) => ({ value: id, label: name }))} onValueChange={(next) => next && onView(next)}>
      <SelectTrigger aria-label="Show" className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {views.map(({ id }) => option(id))}
        <SelectGroup>
          <SelectGroupLabel>Team</SelectGroupLabel>
          {others.map(({ id }) => option(id))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
