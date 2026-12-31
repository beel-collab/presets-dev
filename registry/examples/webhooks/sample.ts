import type { Delivery, WebhookAddress } from "@/components/presets/webhooks-delivery";

/** What people can listen to. */
export const events = ["deploy.finished", "deploy.failed", "agent.finished", "agent.asks", "invoice.paid", "member.added"];

/** What the server of the customer answers while it is broken. */
export const projectMissing = '{\n  "error": "No project with the id web-shop"\n}';

function deliver(id: number, event: string, sent: string, data: object, code: number | null = 200, tries = 1): Delivery {
  return {
    id: `msg_${id}`,
    event,
    sent,
    tries,
    message: { id: `msg_${id}`, type: event, test: false, data },
    answer: code === null ? null : { code, time: 80 + ((id * 37) % 160), body: code === 200 ? "ok" : projectMissing },
  };
}
const deploy = (version: number, project: string, seconds: number) => ({ version, project, branch: "main", seconds });

/** The newest deliveries come first. No secret here is a real one. */
export const sampleAddresses: WebhookAddress[] = [
  {
    id: "1",
    url: "https://releases.lumenlabs.example/hooks/deploys",
    events: ["deploy.finished", "deploy.failed"],
    secret: "demo_secret_not_a_real_one_6FQA",
    deliveries: [
      deliver(4129, "deploy.finished", "2 minutes ago", deploy(1042, "web-shop", 48), 500, 3),
      deliver(4127, "deploy.finished", "9 minutes ago", deploy(1041, "docs", 31)),
      deliver(4121, "deploy.failed", "26 minutes ago", { version: 1040, project: "api", branch: "main", step: "Tests" }),
      deliver(4118, "deploy.finished", "31 minutes ago", deploy(1039, "web-shop", 52), 500, 4),
      deliver(4117, "deploy.finished", "40 minutes ago", deploy(1038, "docs", 29)),
      deliver(4109, "deploy.finished", "1 hour ago", deploy(1037, "api", 74), null, 5),
      ...Array.from({ length: 12 }, (_, index) => deliver(4100 - index * 3, "deploy.finished", `${index + 2} hours ago`, deploy(1036 - index, index % 2 ? "docs" : "api", 30 + index * 4))),
    ],
  },
  {
    id: "2",
    url: "https://agents.shawhealth.example/presets/finished",
    events: ["agent.finished", "agent.asks"],
    secret: "demo_secret_not_a_real_one_K2WD",
    deliveries: Array.from({ length: 9 }, (_, index) =>
      deliver(3980 - index * 5, index % 4 === 2 ? "agent.asks" : "agent.finished", index ? `${index * 2 + 1} hours ago` : "1 hour ago", { run: 310 - index, agent: "Claude", project: "patient-portal" }),
    ),
  },
  { id: "3", url: "https://billing.fjordbank.example/webhook", events: ["invoice.paid"], secret: "demo_secret_not_a_real_one_P8TR", paused: true, deliveries: [] },
];
