import type { PromoDiscount } from "@/components/presets/promo-code";

const wait = (time: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal?.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)));
  });

/** Stands in for your server. It knows one code that works and one that is over. */
export async function checkCode(code: string, signal?: AbortSignal): Promise<PromoDiscount> {
  await wait(900, signal);
  const known = code.toUpperCase();
  if (known === "TEAM20") return { code: "TEAM20", label: "20% off for 3 months", saving: "-$48.00" };
  if (known === "LAUNCH") throw new Error("LAUNCH ended on December 1. Try another code.");
  throw new Error("We do not know this code. Check it for typing mistakes.");
}
