import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ProductViewer, type ViewerProduct } from "@/components/presets/product-viewer";

const paint = { body: "#cf6b4b", knit: "#8c412e", metal: "#d8cfc6", dark: "#2b1d19" };
const lamp: ViewerProduct = {
  name: "Hill lamp",
  kind: "For the desk",
  about: "One arm, one light.",
  price: 8900,
  colors: [{ id: "clay", name: "Clay", tone: "orange", paint }, { id: "moss", name: "Moss", tone: "green", paint }],
  points: [],
};

test("shows your product and says which color people chose", async () => {
  const onColorChange = vi.fn();
  render(<ProductViewer product={lamp} onColorChange={onColorChange} action={<button>Add to cart</button>} />);
  expect(screen.getByText("$89")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Add to cart" })).toBeTruthy();
  await userEvent.click(screen.getByRole("radio", { name: "Moss" }));
  expect(onColorChange).toHaveBeenCalledWith("moss");
});

test("without an action there is no made-up link", () => {
  render(<ProductViewer product={lamp} />);
  expect(screen.queryByRole("link")).toBeNull();
});

test("an empty list of photos is the same as none, and without a product it shows gray shapes", () => {
  const { rerender } = render(<ProductViewer product={{ ...lamp, colors: [{ ...lamp.colors[0], photos: [] }] }} />);
  expect(document.querySelector("img")).toBeNull();
  rerender(<ProductViewer />);
  expect(screen.getByText("Loading the product")).toBeTruthy();
});
