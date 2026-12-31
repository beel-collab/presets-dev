import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { ShareSheet } from "@/components/presets/share-sheet";

const setMenu = (share?: () => Promise<void>) => Object.defineProperty(navigator, "share", { value: share, configurable: true });
afterEach(() => setMenu(undefined));

async function open(onShare = vi.fn()) {
  render(<ShareSheet trigger={<button>Share</button>} title="Tea & cake" text="Come along" url="https://own.example/tea?a=1&b=2" onShare={onShare} />);
  await userEvent.click(screen.getByRole("button", { name: "Share" }));
  await screen.findByRole("dialog", { name: "Share" });
  return onShare;
}

test("the email has the subject, the text and the whole link", async () => {
  await open();
  const link = new URL((screen.getByRole("link", { name: "Email" }) as HTMLAnchorElement).href);
  expect(link.searchParams.get("subject")).toBe("Tea & cake");
  expect(link.searchParams.get("body")).toBe("Come along\nhttps://own.example/tea?a=1&b=2");
});

test("More shows only where there is a share menu", async () => {
  await open();
  expect(screen.queryByRole("button", { name: "More" })).toBeNull();
});

test("says so when the share menu does not open, but not when people close it", async () => {
  const share = vi.fn().mockRejectedValueOnce(new DOMException("", "AbortError")).mockRejectedValueOnce(new DOMException("", "NotAllowedError")).mockResolvedValue(undefined);
  setMenu(share);
  const onShare = await open();
  const more = screen.getByRole("button", { name: "More" });
  await userEvent.click(more);
  expect(screen.getByRole("alert").textContent).toBe("");
  await userEvent.click(more);
  expect(screen.getByRole("alert").textContent).toMatch(/Copy the link/);
  expect(onShare).not.toHaveBeenCalled();
  await userEvent.click(more);
  expect(screen.getByRole("alert").textContent).toBe("");
  expect(onShare).toHaveBeenCalledExactlyOnceWith("More");
});

test("a way that takes time says how it went, and can be pressed again", async () => {
  const post = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
  const onShare = vi.fn();
  render(<ShareSheet trigger={<button>Share</button>} title="Report" url="https://own.example/a" onShare={onShare} ways={[{ label: "Team chat", icon: null, onSelect: post, done: "Posted", failed: "Not posted" }]} />);
  await userEvent.click(screen.getByRole("button", { name: "Share" }));
  const chat = await screen.findByRole("button", { name: "Team chat" });
  await userEvent.click(chat);
  expect(screen.getByRole("alert").textContent).toBe("Not posted");
  expect(onShare).not.toHaveBeenCalled();
  await userEvent.click(chat);
  expect(screen.getByRole("alert").textContent).toBe("");
  expect(screen.getByText("Posted").getAttribute("role")).toBe("status");
  expect(onShare).toHaveBeenCalledExactlyOnceWith("Team chat");
});
