import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { MailSidebar } from "@/components/presets/mail-sidebar";
import { type MailMessage, useMail } from "@/components/presets/mail-sidebar-state";

const message: MailMessage = { id: "m1", account: "shop", folder: "inbox", labels: [], isRead: false, from: "Paige Nash", subject: "Two tables", text: "Please.", when: "10:42" };

test("opens the folder that people press, with its number in words", async () => {
  const onCurrentChange = vi.fn();
  render(
    <MailSidebar
      accounts={[]}
      account="all"
      onAccountChange={vi.fn()}
      folders={[{ id: "inbox", title: "Inbox", counts: "unread" }, { id: "bin", title: "Bin" }]}
      counts={{ "folder:inbox": 5 }}
      current="folder:bin"
      onCurrentChange={onCurrentChange}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /^Inbox.*unread$/ }));
  expect(onCurrentChange).toHaveBeenCalledExactlyOnceWith("folder:inbox");
});

test("a move that was not saved goes back, and somebody hears about it", async () => {
  const onFail = vi.fn();
  const { result } = renderHook(() =>
    useMail(
      [message],
      () => {
        throw new Error("no");
      },
      onFail,
    ),
  );
  await act(async () => void result.current.place(["m1"], "folder:bin"));
  expect(result.current.messages[0].folder).toBe("inbox");
  expect(onFail).toHaveBeenCalledOnce();
});

test("Undo takes back the move, and not what people did after it", async () => {
  const onSave = vi.fn().mockResolvedValue(undefined);
  const { result } = renderHook(() => useMail([message], onSave, vi.fn()));
  let undo = () => {};
  act(() => void (undo = result.current.place(["m1"], "folder:bin")));
  act(() => void result.current.setRead(["m1"], true));
  await act(async () => undo());
  expect(result.current.messages[0]).toMatchObject({ folder: "inbox", isRead: true });
  expect(onSave).toHaveBeenLastCalledWith([expect.objectContaining({ folder: "inbox", isRead: true })]);
});
