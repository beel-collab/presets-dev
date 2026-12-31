"use client";

import type { MouseEvent, ReactElement, ReactNode, Ref } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuCheckbox, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { labelColors, MailIcon } from "@/components/presets/mail-sidebar";
import { allFolders, type MailFolder, type MailLabel, type MailMessage } from "@/components/presets/mail-sidebar-state";
import { cn } from "@/lib/utils";

const badges = { red: "destructive", orange: "orange", green: "green", teal: "teal", blue: "blue", purple: "purple", pink: "pink" } as const;
const icons = {
  move: "M3.5 11V6.500A1.5 1.5 0 0 1 5 5h4l2.5 2.500H19A1.5 1.5 0 0 1 20.5 9v8.500A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.500V16M3 13.500h10m-3-3 3 3-3 3",
  unread: "M4 6h16v12H4zM4 7l8 6 8-6",
  read: "M4 10l8-6 8 6v10H4zM4 10l8 6 8-6",
  archive: "M4 5h16v4H4zM5.5 9v10h13V9M10 13h4",
};

export interface MailActions {
  folders: MailFolder[];
  labels: MailLabel[];
  onMove: (ids: string[], folder: string) => void;
  onLabel: (ids: string[], label: string, isOn: boolean) => void;
  onRead: (ids: string[], isRead: boolean) => void;
  /** Where the focus goes when a menu closes, since its message can be gone. */
  finalFocus: () => HTMLElement | true;
}

interface MoveMenuProps extends MailActions {
  messages: MailMessage[];
  trigger: ReactElement;
  children: ReactNode;
}

/** Everything that dragging to the sidebar does, as a menu. */
export function MoveMenu({ messages, trigger, children, folders, labels, onMove, onLabel, finalFocus }: MoveMenuProps) {
  const ids = messages.map(({ id }) => id);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger}>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" finalFocus={finalFocus} className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Move to</DropdownMenuLabel>
          {folders.flatMap((folder) =>
            [folder, ...allFolders(folder.inside ?? [])]
              .filter(({ id, isFixed }) => !isFixed && messages.some((message) => message.folder !== id))
              .map(({ id, title }) => (
                <DropdownMenuItem key={id} onClick={() => onMove(ids, id)} className={cn(id !== folder.id && "pl-5", "pointer-coarse:min-h-11")}>
                  {title}
                </DropdownMenuItem>
              )),
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Labels</DropdownMenuLabel>
          {labels.map(({ id, title, color }) => (
            <DropdownMenuCheckbox key={id} checked={messages.every((message) => message.labels.includes(id))} onCheckedChange={(isOn) => onLabel(ids, id, isOn)} className="pointer-coarse:min-h-11">
              <span className="flex min-w-0 items-center gap-2.5">
                <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full bg-current", labelColors[color].dot)} />
                <span className="truncate">{title}</span>
              </span>
            </DropdownMenuCheckbox>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Read, archive and move, for one message or for all chosen ones. hasNoWords is for a bar with little room. */
export function MailButtons({ messages, isSmall, hasNoWords, ...actions }: MailActions & { messages: MailMessage[]; isSmall?: boolean; hasNoWords?: boolean }) {
  const ids = messages.map(({ id }) => id);
  const isRead = messages.every((message) => message.isRead);
  const about = isSmall ? `: ${messages[0].subject}` : "";
  const button = { variant: isSmall ? "ghost" : "secondary", size: isSmall ? "icon" : "sm", className: isSmall ? "size-8 bg-card hover:bg-secondary" : "pointer-coarse:h-11 @max-lg:px-2.5" } as const;
  const word = isSmall ? "sr-only" : hasNoWords ? "@max-lg:sr-only" : undefined;
  return (
    <>
      <Button {...button} onClick={() => actions.onRead(ids, !isRead)}>
        <MailIcon path={isRead ? icons.unread : icons.read} />
        <span className={word ?? "@max-lg:sr-only"}>
          {isRead ? "Mark as unread" : "Mark as read"}
          {about}
        </span>
      </Button>
      {messages.some(({ folder }) => folder !== "archive") && (
        <Button {...button} onClick={() => actions.onMove(ids, "archive")}>
          <MailIcon path={icons.archive} />
          <span className={word}>Archive{about}</span>
        </Button>
      )}
      <MoveMenu {...actions} messages={messages} trigger={<Button {...button} />}>
        <MailIcon path={icons.move} />
        <span className={word}>Move{about}</span>
      </MoveMenu>
    </>
  );
}

export interface MailRowProps extends MailActions {
  message: MailMessage;
  /** Its account with the colors of the letter, when all accounts show together. */
  account?: { name: string; look: string };
  isOpen: boolean;
  isChosen: boolean;
  isHeld: boolean;
  onOpen: (event: MouseEvent) => void;
  onChoose: () => void;
  ref?: Ref<HTMLLIElement>;
}

export function MailRow({ message, account, isOpen, isChosen, isHeld, onOpen, onChoose, ...actions }: MailRowProps) {
  const { id, from, logo, subject, text, when, isRead, labels } = message;
  return (
    <li
      data-mail={id}
      className={cn(
        "group/mail relative flex gap-3 border-b px-3 py-3 transition-[background-color,opacity] duration-150 select-none last:border-0 motion-reduce:transition-none @lg:px-4",
        isOpen ? "bg-muted/60" : "hover:bg-accent/70",
        isChosen && "bg-chosen/45 hover:bg-chosen/60",
        isHeld && "opacity-45",
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={isChosen}
        aria-label={`Choose the message from ${from}`}
        onClick={onChoose}
        className="group/check relative z-10 grid size-9 shrink-0 cursor-pointer rounded-full outline-ring *:col-start-1 *:row-start-1 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
      >
        {logo ? (
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border bg-card *:size-4.5">
            {logo}
          </span>
        ) : (
          <Avatar name={from.replace(/^To /, "")} aria-hidden="true" />
        )}
        <span
          className={cn(
            "z-10 grid place-items-center rounded-full transition-[opacity,scale] duration-150 motion-reduce:transition-none",
            isChosen ? "bg-primary text-primary-foreground" : "scale-90 border border-input bg-background opacity-0 group-hover/check:scale-100 group-hover/check:opacity-100 group-focus-visible/check:scale-100 group-focus-visible/check:opacity-100 pointer-coarse:hidden",
          )}
        >
          <MailIcon path="M19 7 10 17l-5-5" className={cn("stroke-[3]", !isChosen && "text-muted-foreground")} />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <button type="button" data-open-mail="" aria-expanded={isOpen} onClick={onOpen} className="block w-full cursor-pointer rounded-sm text-left outline-ring after:absolute after:inset-0 after:outline-ring focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-3">
          <span className="flex items-baseline gap-2">
            {!isRead && (
              <span className="size-2 shrink-0 self-center rounded-full bg-primary">
                <span className="sr-only">Unread. </span>
              </span>
            )}
            <span className={cn("min-w-0 flex-1 truncate", !isRead && "font-semibold")}>{from}</span>
            {account && (
              <span title={account.name} className={cn("grid size-4 shrink-0 place-items-center self-center rounded-[0.3125rem] text-[0.625rem] leading-none font-semibold", account.look)}>
                <span aria-hidden="true">{Array.from(account.name)[0]}</span>
                <span className="sr-only">For {account.name}. </span>
              </span>
            )}
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{when}</span>
          </span>
          <span className={cn("block truncate leading-6", !isRead && "font-medium")}>{subject}</span>
          {!isOpen && <span className="block truncate text-muted-foreground">{text}</span>}
        </button>
        {isOpen && (
          <div className="relative transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0">
            <p className="py-2 leading-6 text-pretty select-text">{text}</p>
            <div className="@container flex flex-wrap gap-1.5 pt-1.5 pb-1">
              <MailButtons messages={[message]} {...actions} />
            </div>
          </div>
        )}
        {labels.length > 0 && (
          <span className="mt-1.5 flex flex-wrap gap-1">
            {actions.labels
              .filter((label) => labels.includes(label.id))
              .map((label) => (
                <Badge key={label.id} variant={badges[label.color]} className="transition-[scale,opacity] duration-200 motion-reduce:transition-none starting:scale-75 starting:opacity-0">
                  {label.title}
                </Badge>
              ))}
          </span>
        )}
      </div>
      {!isOpen && (
        <div className="absolute top-1.5 right-2 z-10 hidden gap-0.5 rounded-lg bg-card p-0.5 opacity-0 shadow-sm group-hover/mail:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-fine:flex">
          <MailButtons messages={[message]} isSmall {...actions} />
        </div>
      )}
    </li>
  );
}
