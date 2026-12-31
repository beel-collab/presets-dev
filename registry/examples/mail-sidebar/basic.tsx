"use client";

import { type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { labelColors, MailIcon, type MailPlace, MailSidebar } from "@/components/presets/mail-sidebar";
import { MailHand, useMailDrag } from "@/components/presets/mail-sidebar-drag";
import { type MailActions, MailButtons, MailRow } from "@/components/presets/mail-sidebar-list";
import { allFolders, countMail, type MailMessage, placeMail, useMail } from "@/components/presets/mail-sidebar-state";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";
import { sampleAccounts, sampleFolders, sampleLabels, sampleMessages, sampleOwnFolders } from "./sample";

const everyFolder = [...sampleFolders, ...sampleOwnFolders];
const titles = Object.fromEntries([...allFolders(everyFolder).map(({ id, title }) => [`folder:${id}`, title]), ...sampleLabels.map(({ id, title }) => [`label:${id}`, title])]);
const some = (count: number) => (count === 1 ? "1 message" : `${count} messages`);

// Stands in for your server. It gets the messages as they are now, also after Undo.
const saveMail = (changed: MailMessage[]) => new Promise((resolve) => setTimeout(resolve, 400, changed));

/** The sidebar next to a small list of messages, so that the numbers really change. */
export default function MailSidebarBasic() {
  const mail = useMail(sampleMessages, saveMail, (failed) => toast(`${some(failed.length)} ${failed.length === 1 ? "was" : "were"} not changed`, { type: "error", description: "Check your connection and try again." }));
  const [account, setAccount] = useState("all");
  const [current, setCurrent] = useState<MailPlace>("folder:inbox");
  const [narrow, setNarrow] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [openId, setOpenId] = useState<string>();
  const [chosen, setChosen] = useState<string[]>([]);
  const list = useRef<HTMLUListElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const rowOf = (id?: string) => list.current?.querySelector<HTMLElement>(`[data-mail="${id}"]`) ?? null;

  const isHere = (message: MailMessage) => (account === "all" || message.account === account) && (current.startsWith("folder:") ? `folder:${message.folder}` === current : message.folder !== "bin" && message.labels.some((id) => `label:${id}` === current));
  const shown = mail.messages.filter(isHere);
  const picked = shown.filter(({ id }) => chosen.includes(id));

  const drag = useMailDrag({
    rowOf,
    onLift: (id) => (chosen.includes(id) ? [id, ...picked.map((message) => message.id).filter((one) => one !== id)] : [id]),
    onDrop: (ids, to) => place(ids, to, true),
  });
  const { held } = drag;
  // While messages are over a folder, the numbers already show how they will be.
  const first = mail.messages.find(({ id }) => id === held?.ids[0]);
  const soon = placeMail(mail.messages, held?.ids ?? [], held?.over);
  const counts = countMail(soon, everyFolder, account);
  const glide = useGlide(list);

  function keepFocus(ids: string[], isQuiet: boolean) {
    // The message went away with the button that was pressed.
    if (document.activeElement && document.activeElement !== document.body && document.contains(document.activeElement)) return;
    const at = shown.findIndex(({ id }) => ids.includes(id));
    const next = shown.slice(at).find(({ id }) => rowOf(id)) ?? shown.findLast(({ id }) => rowOf(id));
    (rowOf(next?.id)?.querySelector<HTMLElement>("[data-open-mail]") ?? title.current)?.focus(isQuiet ? ({ focusVisible: false } as FocusOptions) : undefined);
  }

  function place(ids: string[], to: MailPlace, isDrop = false) {
    const isNews = mail.messages.some((message) => ids.includes(message.id) && placeMail([message], ids, to)[0] !== message && (to.startsWith("label:") || `folder:${message.folder}` !== to));
    if (!isNews) return;
    glide();
    let undo = () => {};
    flushSync(() => {
      undo = mail.place(ids, to);
      setChosen([]);
      if (ids.includes(openId ?? "") && to.startsWith("folder:")) setOpenId(undefined);
    });
    keepFocus(ids, isDrop);
    toast(to.startsWith("folder:") ? `${some(ids.length)} moved to ${titles[to]}` : `${titles[to]} added to ${some(ids.length)}`, {
      action: {
        label: "Undo",
        onClick() {
          glide();
          undo();
        },
      },
    });
  }

  const actions: MailActions = {
    folders: everyFolder,
    labels: sampleLabels,
    onMove: (ids, folder) => place(ids, `folder:${folder}`),
    onLabel: (ids, label, isOn) => (isOn ? place(ids, `label:${label}`) : void mail.dropLabel(ids, label)),
    onRead: (ids, isRead) => void mail.setRead(ids, isRead),
    finalFocus: () => (document.activeElement?.matches("[data-open-mail], h2") ? (document.activeElement as HTMLElement) : true),
  };

  function press(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const all = [...(list.current?.querySelectorAll<HTMLElement>("[data-open-mail]") ?? [])];
    const at = all.indexOf(event.target as HTMLElement);
    if (!step || at < 0) return;
    event.preventDefault();
    all[at + step]?.focus();
  }

  const side = {
    accounts: sampleAccounts,
    account,
    folders: sampleFolders,
    ownFolders: sampleOwnFolders,
    labels: sampleLabels,
    counts,
    current,
    onAccountChange(id: string) {
      setAccount(id);
      setChosen([]);
    },
    onCurrentChange(next: MailPlace) {
      setCurrent(next);
      setChosen([]);
      setOpenId(undefined);
      setIsSheetOpen(false);
    },
  };
  const unread = soon.filter((message) => !message.isRead && isHere(message));

  return (
    <Card className="@container h-[44rem] max-h-[calc(100dvh-2rem)] w-full max-w-5xl gap-0 overflow-hidden p-0 text-sm">
      <div className="flex min-h-0 flex-1">
        <MailSidebar {...side} held={held} narrow={narrow} onNarrowChange={setNarrow} className="@max-2xl:hidden" />
        <section aria-labelledby="mail-title" className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 shrink-0 items-center gap-1.5 border-b pr-3 pl-3 @2xl:pl-4">
            <Drawer side="left" snapPoints={[0.92]} open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <DrawerTrigger render={<Button variant="ghost" size="icon" aria-label="Folders" className={cn("size-11 @2xl:hidden", picked.length > 0 && "hidden")} />}>
                <MailIcon path="M4 7h16M4 12h16M4 17h10" />
              </DrawerTrigger>
              <DrawerContent showCloseButton={false} className="sm:w-72">
                <DrawerTitle className="sr-only">Folders</DrawerTitle>
                <div className="h-[80dvh]">
                  <MailSidebar {...side} className="w-full" />
                </div>
              </DrawerContent>
            </Drawer>
            {picked.length > 0 ? (
              <>
                <p role="status" className="mr-auto pl-1 font-semibold whitespace-nowrap tabular-nums">
                  {picked.length} chosen
                </p>
                <MailButtons hasNoWords messages={picked} {...actions} />
                <Button variant="ghost" size="icon" aria-label="Choose nothing" onClick={() => setChosen([])} className="text-muted-foreground pointer-coarse:size-11">
                  <MailIcon path="M18 6 6 18M6 6l12 12" />
                </Button>
              </>
            ) : (
              <>
                <h2 ref={title} id="mail-title" tabIndex={-1} className="min-w-0 truncate text-lg font-semibold outline-none">
                  {titles[current]}
                </h2>
                <span className="mr-auto shrink-0 pl-1 text-muted-foreground tabular-nums">{unread.length > 0 && `${unread.length} unread`}</span>
                {unread.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => mail.setRead(unread.map(({ id }) => id), true)} className="pointer-coarse:h-11 @max-sm:hidden">
                    Mark all as read
                  </Button>
                )}
              </>
            )}
          </header>
          {shown.length === 0 ? (
            <EmptyState title={`Nothing in ${titles[current]}`} description="Messages that you move here show up in this list." className="flex-1 justify-center" />
          ) : (
            <ul
              ref={list}
              aria-label="Messages"
              onKeyDown={press}
              onPointerDown={(event) => {
                const id = (event.target as Element).closest<HTMLElement>("[data-mail]")?.dataset.mail;
                if (id && !(event.target as Element).closest("p, button:not([data-open-mail])")) drag.press(event, id);
              }}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              {shown.map((message) => {
                const { id } = message;
                const owner = sampleAccounts.find((one) => one.id === message.account);
                return (
                  <MailRow
                    key={id}
                    message={message}
                    account={account === "all" && owner ? { name: owner.name, look: labelColors[owner.color].soft } : undefined}
                    isOpen={openId === id}
                    isChosen={chosen.includes(id)}
                    isHeld={held?.ids.includes(id) ?? false}
                    onOpen={(event) => {
                      if (drag.wasDrag(event)) return;
                      glide();
                      setOpenId(openId === id ? undefined : id);
                      if (!message.isRead) mail.setRead([id], true);
                    }}
                    onChoose={() => setChosen(chosen.includes(id) ? chosen.filter((one) => one !== id) : [...chosen, id])}
                    {...actions}
                  />
                );
              })}
            </ul>
          )}
        </section>
      </div>
      {held && (
        <MailHand hand={drag.hand}>
          {first?.logo ? <span className="grid size-7 place-items-center rounded-full border bg-card text-foreground *:size-3.5">{first.logo}</span> : <Avatar size="sm" name={first?.from.replace(/^To /, "") ?? ""} />}
          <span className="truncate">
            {held.over ? (held.over.startsWith("folder:") ? `Move ${held.ids.length > 1 ? `${held.ids.length} ` : ""}to ${titles[held.over]}` : `Add label ${titles[held.over]}`) : held.ids.length > 1 ? some(held.ids.length) : first?.subject}
          </span>
        </MailHand>
      )}
    </Card>
  );
}

/** Rows glide to their new place after one of them went away or came back. Call it right before the change. */
function useGlide(list: React.RefObject<HTMLElement | null>) {
  const before = useRef<Map<string, number>>(null);
  const rows = () => [...(list.current?.querySelectorAll<HTMLElement>("[data-mail]") ?? [])];
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const row of rows()) {
      const from = old.get(row.dataset.mail!);
      const moved = from === undefined ? 0 : from - row.getBoundingClientRect().top;
      if (from === undefined) row.animate({ opacity: [0, 1] }, { duration: 260 });
      else if (moved) row.animate({ translate: [`0 ${moved}px`, "0 0"] }, { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
  });
  return () => {
    before.current = new Map(rows().map((row) => [row.dataset.mail!, row.getBoundingClientRect().top]));
  };
}
