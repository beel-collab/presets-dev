import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Detail, DetailsList } from "@/components/presets/details-list";

test("a missing value is said in words, and 0 is a value", () => {
  render(
    <DetailsList>
      <Detail label="Phone" copy="">
        {null}
      </Detail>
      <Detail label="Gift card" empty="None used">
        {""}
      </Detail>
      <Detail label="Returns">{0}</Detail>
    </DetailsList>,
  );
  expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual(["Not set", "None used", "0"]);
  expect(screen.queryByRole("button")).toBeNull();
});

test("while it loads, only the values that are missing are gray", () => {
  render(
    <DetailsList loading>
      <Detail label="Name">Lena Hoff</Detail>
      <Detail label="Phone" copy="123" />
    </DetailsList>,
  );
  expect(screen.getAllByRole("term").map((name) => name.textContent)).toEqual(["Name", "Phone"]);
  expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual(["Lena Hoff", "Loading"]);
});

test("the copy button says what it copies, and copies that text", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  render(
    <DetailsList>
      <Detail label="Key" copy="sk-full">
        sk-…ll
      </Detail>
    </DetailsList>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Copy key" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Copied"));
  expect(writeText).toHaveBeenCalledWith("sk-full");
  vi.unstubAllGlobals();
});
