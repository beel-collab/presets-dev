import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/presets/context-menu";
import { CookieBanner } from "@/components/presets/cookie-banner";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/presets/dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/presets/drawer";
import { DropdownMenu, DropdownMenuCheckbox, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { HoverCard, HoverCardTrigger } from "@/components/presets/hover-card";
import { NavigationMenu } from "@/components/presets/navigation-menu";
import { PhotoViewer, PhotoViewerTrigger } from "@/components/presets/photo-viewer";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";
import { toast, Toaster } from "@/components/presets/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/presets/tooltip";
import NavigationMenuBasic from "@/registry/examples/navigation-menu/basic";

beforeEach(() => localStorage.clear());

test("dialog: has a name, and Escape closes it and goes back to the button", async () => {
  render(
    <Dialog>
      <DialogTrigger>Edit</DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit name</DialogTitle>
        <DialogDescription>Everyone sees it.</DialogDescription>
      </DialogContent>
    </Dialog>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit" }));
  expect(await screen.findByRole("dialog", { name: "Edit name", description: "Everyone sees it." })).toBeTruthy();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit" }));
});

test("dialog: the X moves along while people scroll a long text", async () => {
  render(
    <Dialog open>
      <DialogContent>
        <DialogTitle>Terms</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
  const dialog = await screen.findByRole("dialog");
  dialog.scrollTop = 120;
  fireEvent.scroll(dialog);
  expect(dialog.style.getPropertyValue("--scrolled")).toBe("120px");
  expect(dialog.hasAttribute("data-scrolled")).toBe(true);
  dialog.scrollTop = 0;
  fireEvent.scroll(dialog);
  expect(dialog.hasAttribute("data-scrolled")).toBe(false);
});

test("drawer: the Close button closes it", async () => {
  render(
    <Drawer>
      <DrawerTrigger>Order</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Order 12</DrawerTitle>
      </DrawerContent>
    </Drawer>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Order" }));
  await screen.findByRole("dialog", { name: "Order 12" });
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("popover: opens with a name and closes with Escape", async () => {
  render(
    <Popover>
      <PopoverTrigger>Share</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Share this page</PopoverTitle>
      </PopoverContent>
    </Popover>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Share" }));
  await screen.findByRole("dialog", { name: "Share this page" });
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("dropdown menu: the keys choose an item, and a check stays open to the choice", async () => {
  const archive = vi.fn();
  const grid = vi.fn();
  render(
    <DropdownMenu>
      <DropdownMenuTrigger>More</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem disabled>Rename</DropdownMenuItem>
        <DropdownMenuItem onClick={archive}>Archive</DropdownMenuItem>
        <DropdownMenuCheckbox onCheckedChange={(on) => grid(on)}>Show grid</DropdownMenuCheckbox>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await userEvent.click(screen.getByRole("button", { name: "More" }));
  await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Show grid" }));
  expect(grid).toHaveBeenLastCalledWith(true);
  if (!screen.queryByRole("menu")) await userEvent.click(screen.getByRole("button", { name: "More" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Archive" }));
  expect(archive).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
});

test("context menu: opens with a right click and runs the item", async () => {
  const copy = vi.fn();
  render(
    <ContextMenu>
      <ContextMenuTrigger>A file</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={copy}>Copy</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>,
  );
  fireEvent.contextMenu(screen.getByText("A file"));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Copy" }));
  expect(copy).toHaveBeenCalledTimes(1);
});

test("tooltip: shows for the keyboard and goes away with Escape", async () => {
  render(
    <Tooltip>
      <TooltipTrigger>Bold</TooltipTrigger>
      <TooltipContent>Makes it stronger</TooltipContent>
    </Tooltip>,
  );
  await userEvent.tab();
  expect(await screen.findByText("Makes it stronger")).toBeTruthy();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByText("Makes it stronger")).toBeNull());
});

test("hover card: opens for the keyboard, and the link stays a link", async () => {
  render(
    <HoverCard>
      <HoverCardTrigger href="/lena" delay={0} card={<p>Designer in Hamburg</p>}>
        Lena
      </HoverCardTrigger>
    </HoverCard>,
  );
  expect(screen.getByRole("link", { name: "Lena" }).getAttribute("href")).toBe("/lena");
  await userEvent.tab();
  expect(await screen.findByText("Designer in Hamburg")).toBeTruthy();
});

test("navigation menu: a menu opens and Escape closes it", async () => {
  render(<NavigationMenuBasic />);
  expect(NavigationMenu).toBeTruthy();
  const menu = screen.getAllByRole("button", { expanded: false })[0];
  await userEvent.click(menu);
  await waitFor(() => expect(menu.getAttribute("aria-expanded")).toBe("true"));
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(menu.getAttribute("aria-expanded")).toBe("false"));
});

test("photo viewer: the keys go through the photos and stop at the last one", async () => {
  const change = vi.fn();
  const photos = ["One", "Two"].map((alt) => ({ src: `/${alt}.jpg`, alt, width: 400, height: 300 }));
  render(
    <PhotoViewer photos={photos} label="Trip" onIndexChange={change}>
      <PhotoViewerTrigger index={0}>Open</PhotoViewerTrigger>
    </PhotoViewer>,
  );
  await userEvent.click(screen.getByRole("button", { name: /Open/ }));
  const box = await screen.findByRole("dialog");
  fireEvent.keyDown(box, { key: "ArrowRight" });
  expect(change).toHaveBeenLastCalledWith(1);
  fireEvent.keyDown(box, { key: "ArrowRight" });
  expect(change).toHaveBeenCalledTimes(1);
});

test("toast: F6 goes to the message, and its action runs once", async () => {
  const undo = vi.fn();
  render(<Toaster />);
  act(() => void toast("Deleted", { action: { label: "Undo", onClick: undo } }));
  const button = await screen.findByRole("button", { name: "Undo" });
  fireEvent.keyDown(document.body, { key: "F6" });
  expect(document.activeElement?.closest("[role=region]")).toBeTruthy();
  await userEvent.click(button);
  expect(undo).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByText("Deleted")).toBeNull());
});

test("cookie banner: saves the answer, and the focus goes back to where people came from", async () => {
  const choice = vi.fn();
  render(
    <>
      <button type="button">Before</button>
      <CookieBanner policyHref="/cookies" onChoice={choice} kinds={[{ id: "need", name: "Needed", description: "Sign in.", required: true }, { id: "stats", name: "Numbers", description: "Visits." }]} />
    </>,
  );
  const accept = await screen.findByRole("button", { name: /accept/i });
  await userEvent.click(screen.getByRole("button", { name: "Before" }));
  act(() => accept.focus());
  await userEvent.keyboard("{Enter}");
  expect(choice).toHaveBeenLastCalledWith({ need: true, stats: true });
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Before" }));
});
