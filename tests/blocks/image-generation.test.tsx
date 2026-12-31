import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ImageGeneration } from "@/components/presets/image-generation";
import type { GeneratePictures } from "@/components/presets/image-generation-rounds";
import Basic from "@/registry/examples/image-generation/basic";
import Changed from "@/registry/examples/image-generation/changed";
import Empty from "@/registry/examples/image-generation/empty";

const picture = (id: string) => ({ id, url: `/${id}.png`, alt: `Picture ${id}` });
const first = { prompt: "A house", pictures: ["a", "b", "c", "d"].map(picture) };

test("changes the picture people look at, and puts the new one beside it", async () => {
  const generate = vi.fn<GeneratePictures>(async function* () {
    yield { type: "picture", index: 0, picture: picture("night") };
  });
  const onKeep = vi.fn();
  render(<ImageGeneration generate={generate} onKeep={onKeep} defaultRounds={[first]} />);
  await userEvent.click(screen.getByRole("radio", { name: "Version 3" }));
  await userEvent.click(screen.getByRole("button", { name: "Change this one" }));
  await userEvent.keyboard("At night{Enter}");
  expect(generate).toHaveBeenCalledWith(expect.objectContaining({ prompt: "At night", count: 1, from: picture("c") }));
  expect(await screen.findByRole("img", { name: "Picture night" })).toBeTruthy();
  expect(screen.getByRole("radio", { name: "Before" })).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Keep" }));
  expect(onKeep).toHaveBeenCalledExactlyOnceWith(picture("night"));
  expect(await screen.findByRole("button", { name: "Kept" })).toBeTruthy();
});

test("one that fails can be tried again alone, the others stay", async () => {
  const generate = vi.fn<GeneratePictures>(async function* ({ count }) {
    if (count === 4) for (const index of [1, 2, 3]) yield { type: "picture", index, picture: picture(`new${index}`) };
    if (count === 4) yield { type: "failed", index: 0 };
    else yield { type: "picture", index: 0, picture: picture("again") };
  });
  render(<ImageGeneration generate={generate} onKeep={vi.fn()} ideas={["A boat"]} />);
  await userEvent.click(screen.getByRole("button", { name: "A boat" }));
  await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(generate).toHaveBeenLastCalledWith(expect.objectContaining({ prompt: "A boat", count: 1 }));
  expect(await screen.findByRole("img", { name: "Picture again" })).toBeTruthy();
});

test("stop ends the request, and says so", async () => {
  let signal: AbortSignal | undefined;
  const generate: GeneratePictures = async function* (request) {
    signal = request.signal;
    yield { type: "progress", index: 0, progress: 0.4 };
    await new Promise(() => {});
  };
  render(<ImageGeneration generate={generate} onKeep={vi.fn()} ideas={["A boat"]} />);
  await userEvent.click(screen.getByRole("button", { name: "A boat" }));
  await screen.findByText("Drawing, 40%");
  await userEvent.click(screen.getByRole("button", { name: /stop/i }));
  expect(signal?.aborted).toBe(true);
  expect(screen.getByText("You stopped this one.")).toBeTruthy();
});

test("says when a picture was not kept", async () => {
  render(<ImageGeneration generate={vi.fn()} onKeep={() => Promise.reject(new Error("no"))} defaultRounds={[first]} />);
  await userEvent.click(screen.getByRole("button", { name: "Keep" }));
  expect(await screen.findByText("The picture was not kept. Try again.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Keep" })).toBeTruthy();
});

test("the examples open", () => {
  render(<><Basic /><Changed /><Empty /></>);
  expect(screen.getAllByRole("radio", { name: "Before" })).toHaveLength(1);
});
