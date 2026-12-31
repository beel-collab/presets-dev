import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { ProfilePage, type ProfilePageProps } from "@/components/presets/profile-page";
import { PublicProfile } from "@/components/presets/profile-page-public";

const profile = { name: "Lena Hoff", role: "Head baker", email: "lena@presets.example", phone: "", language: "en" };
const usual: ProfilePageProps = { profile, languages: [{ value: "en", label: "English" }], onSave: async () => {}, onUploadPhoto: async () => "", onPhotoChange: async () => {} };
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
async function changeName() {
  await userEvent.clear(field("Name"));
  await userEvent.type(field("Name"), "Lena Adams");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
}
beforeEach(() => sessionStorage.clear());

test("saves the whole profile, and says so after the server did", async () => {
  let finish = () => {};
  const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<ProfilePage {...usual} onSave={onSave} />);
  await changeName();
  expect(onSave).toHaveBeenCalledExactlyOnceWith({ ...profile, name: "Lena Adams" });
  expect(screen.queryByText("Saved")).toBeNull();
  finish();
  expect(await screen.findByText("Saved")).toBeTruthy();
});

test("says when it was not saved, and keeps what people typed", async () => {
  render(<ProfilePage {...usual} onSave={() => Promise.reject(new Error("no"))} />);
  await changeName();
  expect(await screen.findByText(/^Not saved/)).toBeTruthy();
  expect(field("Name").value).toBe("Lena Adams");
});

test("shows a problem with any field, not only with the email", async () => {
  render(<ProfilePage {...usual} onSave={async () => ({ name: "This name is taken." })} />);
  await changeName();
  expect(await screen.findByText("This name is taken.")).toBeTruthy();
});

test("a photo that was not removed comes back, and it says so", async () => {
  const onPhotoChange = vi.fn(() => Promise.reject(new Error("no")));
  render(<ProfilePage {...usual} photo="/lena.jpg" onPhotoChange={onPhotoChange} />);
  await userEvent.click(screen.getByRole("button", { name: /remove/i }));
  expect(onPhotoChange).toHaveBeenCalledExactlyOnceWith(null);
  expect(await screen.findByText(/^Your photo was not changed/)).toBeTruthy();
  expect(screen.getByRole("button", { name: /remove/i })).toBeTruthy();
});

test("the public page shows only what it gets", () => {
  const { rerender } = render(<PublicProfile person={{ name: "Owen Adams", role: "Platform" }} />);
  expect(screen.getByRole("heading", { name: "Owen Adams" })).toBeTruthy();
  expect(screen.queryByText("Working on")).toBeNull();
  rerender(
    <PublicProfile
      person={{ name: "Owen Adams", role: "Platform", place: "Berlin", timeZone: "Europe/Berlin", cover: { src: "/sea.jpg", alt: "The sea" } }}
      projects={[{ id: "gateway", name: "Gateway", text: "The first server.", href: "/gateway" }]}
    />,
  );
  expect(screen.getByRole("img", { name: "The sea" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Gateway" }).getAttribute("href")).toBe("/gateway");
  expect(screen.getByText(/\d+:\d\d [AP]M there now/)).toBeTruthy();
});
