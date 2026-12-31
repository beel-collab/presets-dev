import type { WebhookEvent, WebhookRequest, WebhookTry } from "@/components/presets/webhook-tester-words";

// Sample content: a platform that runs agents.
export const sampleEvents: WebhookEvent[] = [
  { name: "run.finished", when: "An agent is done", data: { run: "run_8f2k", agent: "Release notes", steps: 14, cost: 0.42, currency: "USD", project: null } },
  { name: "run.failed", when: "An agent stopped early", data: { run: "run_7c1d", agent: "Code review", reason: "The limit of 50 steps is reached" } },
  { name: "approval.needed", when: "An agent waits for a yes", data: { run: "run_9a4m", agent: "Refunds", tool: "refund", ask: ["Lena Hoff", "Owen Adams"] } },
  { name: "budget.low", when: "Little of the budget is left", data: { project: "web-app", left: 12.5, currency: "USD" } },
];
export const sampleUrl = "https://app.presets.example/hooks";

const typed = "application/json; charset=utf-8";

// Made by sendTest below, so the page has something to show from the start.
export const sampleTries: WebhookTry[] = [
  {
    id: "msg_demo_0001",
    number: 1,
    event: "run.finished",
    url: sampleUrl,
    sent: {
      headers: [
        ["content-type", "application/json"],
        ["webhook-id", "msg_demo_0001"],
        ["webhook-timestamp", "1796116320"],
        ["webhook-signature", "v1,8Wn+X4JQxcshPqcCzq+/OE2nHo8G+Kb/quYRhUcNC00="],
      ],
      body: messageOf("msg_demo_0001", "run.finished", "2026-12-01T09:12:00.000Z", JSON.stringify(sampleEvents[0].data)),
    },
    times: { find: 12, connect: 24, secure: 31, send: 3, wait: 212, read: 6 },
    answer: { code: 500, headers: [["content-type", typed]], body: '{\n  "error": "Cannot read the name: project is null"\n}' },
  },
];

function messageOf(id: string, event: string, created: string, data: string) {
  return JSON.stringify({ id, type: event, created, data: JSON.parse(data) }, null, 2);
}

/**
 * Stands in for your server, which sends the message and reports back what happened. This one only plays an app.
 * It signs the message with a secret that is not a real one, and nothing leaves this page.
 * Never sign or send in the browser: the secret has to stay on your server, and other sites do not take calls from a page.
 */
export async function sendTest({ url, event, data, headers, wrongSignature, again }: WebhookRequest): Promise<Omit<WebhookTry, "number">> {
  const now = new Date();
  const id = again?.id ?? `msg_${now.getTime().toString(36)}`;
  const seconds = `${Math.floor(now.getTime() / 1000)}`;
  const body = again?.sent.body ?? messageOf(id, event, now.toISOString(), data);
  const signature = await sign(wrongSignature ? "wrong" : "demo_secret_not_a_real_one", `${id}.${seconds}.${body}`);
  const sent = { headers: [["content-type", "application/json"], ["webhook-id", id], ["webhook-timestamp", seconds], ["webhook-signature", `v1,${signature}`], ...headers] as [string, string][], body };
  const { hostname, pathname } = new URL(url);
  // The numbers differ a little from try to try, as they do in real life.
  const some = (least: number, spread: number) => least + (now.getTime() % spread);
  const base = { id, event, url, wrongSignature, sent };
  const way = { find: some(9, 7), connect: some(21, 11), secure: some(28, 9), send: some(2, 3) };
  const pause = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

  if (hostname === "slow.presets.example") {
    await pause(3000);
    return { ...base, times: { ...way, wait: 10_000 }, stopped: "wait" };
  }
  await pause(900);
  if (hostname === "old.presets.example") return { ...base, times: { find: way.find, connect: way.connect }, stopped: "secure", problem: "The certificate of old.presets.example ran out on December 1. Renew it, and try again." };
  if (hostname !== "app.presets.example") return { ...base, times: {}, stopped: "find" };
  const [code, answer, wait] = answerOf(pathname, body, wrongSignature);
  return { ...base, times: { ...way, wait: some(wait, 23), read: some(4, 5) }, answer: { code, headers: [["content-type", typed]], body: JSON.stringify(answer, null, 2) } };
}

/** What the app at the other end does. */
function answerOf(path: string, body: string, wrongSignature: boolean): [number, object, number] {
  if (path !== "/hooks") return [404, { error: "Not found" }, 8];
  if (wrongSignature) return [401, { error: "The signature is wrong" }, 11];
  const { data } = JSON.parse(body);
  if ("project" in data && !data.project) return [500, { error: "Cannot read the name: project is null" }, 190];
  return [200, { ok: true }, 74];
}

async function sign(secret: string, text: string) {
  const encode = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encode.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, encode.encode(text)))));
}
