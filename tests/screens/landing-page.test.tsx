import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { LandingPage } from "@/components/presets/landing-page";

test("the contact form sends to onContact", async () => {
  const onContact = vi.fn(async () => {});
  render(<LandingPage
      hero={{ title: "Fresh bread every morning" }}
      features={{ title: "What we bake", features: [{ title: "Rye", description: "Dark and heavy." }] }}
      pricing={{ title: "Prices", plans: [{ name: "Weekly box", description: "For two.", monthly: 1200, features: ["Two loaves"], action: { label: "Order", href: "/order" } }] }}
      header={{ company: "Oakline" }}
      footer={{ company: "Oakline" }}
      onContact={onContact}
    />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Fresh bread every morning");
  // The header and the footer. Nothing else is there that nobody passed.
  expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["Skip to content", "Oakline", "Order", "Oakline"]);
  expect(screen.getAllByRole("heading", { level: 2 }).map((title) => title.textContent)).toEqual(["What we bake", "Prices", "Talk to us"]);
  await userEvent.type(screen.getByLabelText("Name"), "Lena Hoff");
  await userEvent.type(screen.getByLabelText("Email"), "lena@presets.example");
  await userEvent.type(screen.getByLabelText("Message"), "Hello");
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(onContact).toHaveBeenCalledExactlyOnceWith({ name: "Lena Hoff", email: "lena@presets.example", message: "Hello", answers: {} });
  expect(await screen.findByText("Message sent")).toBeTruthy();
});
