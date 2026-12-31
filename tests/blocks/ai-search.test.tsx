import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AiSearch } from "@/components/presets/ai-search";
import type { SearchWithAnswer } from "@/components/presets/ai-search-results";

const results = [{ id: "a", title: "Bikes on trains", url: "https://example.com", text: "A bike needs a ticket." }];
const ask = async (words: string) => {
  await userEvent.clear(screen.getByRole("searchbox"));
  await userEvent.type(screen.getByRole("searchbox"), `${words}{Enter}`);
};

test("searches for what people wrote and shows the results", async () => {
  const onSearch = vi.fn();
  const search = vi.fn<SearchWithAnswer>(async function* () {
    yield { type: "results", results };
  });
  render(<AiSearch search={search} onSearch={onSearch} />);
  expect(search).not.toHaveBeenCalled();
  await ask("bike");
  expect(await screen.findByRole("link", { name: /Bikes on trains/ })).toBeTruthy();
  expect(search).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ query: "bike" }));
  expect(onSearch).toHaveBeenCalledExactlyOnceWith("bike");
});

test("says when the search did not work, and keeps the words", async () => {
  const search: SearchWithAnswer = () => {
    throw new Error("no");
  };
  render(<AiSearch search={search} />);
  await ask("bike");
  expect(await screen.findByText("The search did not work. Check your connection.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("bike");
});

test("an older search that ends late does not end the newer one", async () => {
  let endFirst = () => {};
  const search: SearchWithAnswer = async function* ({ query }) {
    await new Promise<void>((resolve) => {
      if (query === "first") endFirst = resolve;
    });
  };
  render(<AiSearch search={search} />);
  await ask("first");
  await ask("second");
  await act(async () => endFirst());
  expect(screen.getByRole("button", { name: "Stop" })).toBeTruthy();
});
