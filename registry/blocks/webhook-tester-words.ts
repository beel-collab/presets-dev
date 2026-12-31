/** The way of a message, in order. */
export const legs = ["find", "connect", "secure", "send", "wait", "read"] as const;
export type Leg = (typeof legs)[number];

export interface WebhookTry {
  /** The id of the message. Sending the same one again keeps it. */
  id: string;
  /** 1 for the first try. */
  number: number;
  event: string;
  url: string;
  /** People asked for a wrong signature, to see if the server refuses it. */
  wrongSignature?: boolean;
  /** Exactly what went out. */
  sent: { headers: [string, string][]; body: string };
  /** How long each part of the way took, in milliseconds. */
  times: Partial<Record<Leg, number>>;
  /** Where it got stuck, when no answer came back. */
  stopped?: Leg;
  /** What went wrong on the way, in the words of your server. */
  problem?: string;
  /** Exactly what came back. */
  answer?: { code: number; headers: [string, string][]; body: string };
}

export interface WebhookEvent {
  name: string;
  /** When it is sent, in a few words. */
  when: string;
  /** The data it has, as an example that people can change. */
  data: unknown;
}

export interface WebhookRequest {
  url: string;
  event: string;
  /** Text of valid JSON, as people wrote it. */
  data: string;
  /** Extra headers. */
  headers: [string, string][];
  wrongSignature: boolean;
  /** Send this message once more, with the same id. */
  again?: WebhookTry;
}

export const legNames: Record<Leg, string> = { find: "Find", connect: "Connect", secure: "Secure", send: "Send", wait: "Their program", read: "Answer" };
export const totalOf = ({ times }: WebhookTry) => legs.reduce((sum, leg) => sum + (times[leg] ?? 0), 0);
export const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).host : url);
/** The word next to the number of a try. */
export const resultOf = ({ answer, stopped }: WebhookTry) => (answer ? `${answer.code}` : stopped === "wait" ? "No answer" : "Not sent");

export interface Verdict {
  tone: "good" | "warning" | "bad";
  title: string;
  /** What to do now. */
  help?: string;
}

/** What it means, and where to look. */
export function verdictOf(one: WebhookTry): Verdict {
  const { answer, stopped, wrongSignature, url, problem } = one;
  const host = hostOf(url);
  if (!answer) {
    if (stopped === "find") return { tone: "bad", title: `Nobody knows the name ${host}`, help: "Look for a typing mistake. A new name can take some hours until it works everywhere." };
    if (stopped === "connect") return { tone: "bad", title: `${host} did not pick up`, help: "Check that the server runs, and that it can be reached from outside." };
    if (stopped === "secure") return { tone: "bad", title: "The line is not safe, so nothing was sent", help: problem ?? "The certificate of the server is not valid. Renew it, and try again." };
    return { tone: "bad", title: `No answer within ${Math.round((one.times.wait ?? 10_000) / 1000)} seconds`, help: "Answer with 200 first, and do the long work after it." };
  }
  const { code } = answer;
  const good = code >= 200 && code < 300;
  if (wrongSignature) {
    if (good) return { tone: "bad", title: "It took a message with a wrong signature", help: "Anyone could send it made-up events. Check the signature before you read the data." };
    if (code === 401 || code === 403 || code === 400) return { tone: "good", title: "Well done, it refused the wrong signature" };
  }
  if (good) {
    if ((one.times.wait ?? 0) > 3000) return { tone: "warning", title: "It arrived, but the answer was slow", help: "After 10 seconds we stop waiting. Answer with 200 first, and do the long work after it." };
    return { tone: "good", title: "It arrived" };
  }
  if (code >= 500) return { tone: "bad", title: "It arrived, but the program had an error", help: "The answer below may say why. The logs of the server say more." };
  if (code === 401 || code === 403) return { tone: "bad", title: "The server did not trust the message", help: "Check that it uses the right secret, and that it reads the body before anything changes it." };
  if (code === 404 || code === 410) return { tone: "bad", title: "The server runs, but nothing is at this address", help: "Check the end of the address." };
  if (code === 405) return { tone: "bad", title: "The address does not take POST", help: "Webhooks are always sent with POST. Add it to your route." };
  if (code >= 300 && code < 400) return { tone: "bad", title: "The server sent us to another address", help: "We do not follow it. Enter the new address instead." };
  if (code === 429) return { tone: "bad", title: "The server gets too many messages", help: "Wait a moment, or let it take more from us." };
  return { tone: "bad", title: "The server did not accept the data", help: "The answer below may say which part is wrong." };
}

/** Shown under the signature. Change it when you sign in another way. */
export const checkCode = `import { createHmac, timingSafeEqual } from "node:crypto";

// body is the text as it came in, before JSON.parse
function isFromUs(headers, body, secret) {
  const id = headers["webhook-id"];
  const time = headers["webhook-timestamp"];
  if (Math.abs(Date.now() / 1000 - time) > 300) return false;

  const ours = createHmac("sha256", secret).update(\`\${id}.\${time}.\${body}\`).digest("base64");
  const theirs = headers["webhook-signature"].split(",")[1] ?? "";
  return ours.length === theirs.length && timingSafeEqual(Buffer.from(ours), Buffer.from(theirs));
}`;

/** The same message as a command for the terminal. */
export function curlOf({ url, sent }: WebhookTry) {
  const quote = (text: string) => `'${text.replace(/'/g, `'\\''`)}'`;
  return [`curl -X POST ${quote(url)}`, ...sent.headers.map(([name, value]) => `-H ${quote(`${name}: ${value}`)}`), `--data-raw ${quote(sent.body)}`].join(" \\\n  ");
}

/** Where the mistake is, when the text is not JSON. Browsers say it in different ways, and some not at all. */
export function jsonProblem(text: string) {
  try {
    const data: unknown = JSON.parse(text);
    return typeof data === "object" && data !== null ? undefined : "The data has to start with { or [.";
  } catch (error) {
    const said = String(error);
    const position = /position (\d+)/.exec(said)?.[1];
    const line = /line (\d+)/.exec(said)?.[1] ?? (position && text.slice(0, Number(position)).split("\n").length);
    return line ? `This is not JSON yet. Look at line ${line}.` : "This is not JSON yet. Look for a missing comma, quote or bracket.";
  }
}

/** What is wrong with an address before anything is sent. */
export function addressProblem(url: string) {
  if (!URL.canParse(url)) return "Enter a whole address, such as https://example.com/hooks.";
  if (new URL(url).protocol !== "https:") return "The address has to start with https://.";
}
