export const layouts = ["list", "grid", "board", "table"] as const;
export type Layout = (typeof layouts)[number];

const name = "posters-layout";

/** Replace with a write to the account, if the choice should follow people to their other devices. */
export function saveLayout(layout: Layout) {
  document.cookie = `${name}=${layout}; path=/; max-age=31536000; samesite=lax`;
}

/** For the page on the server: readLayout(await cookies()). So the first picture is already the right one. */
export function readLayout(cookies: { get: (name: string) => { value: string } | undefined }): Layout | undefined {
  const value = cookies.get(name)?.value;
  return layouts.find((layout) => layout === value);
}
