import { CodeSteps } from "@/components/presets/code-steps";

const steps = [
  {
    title: "Load the order",
    text: "This works on a good day. When the server fails, people see a broken page.",
    code: `
export async function getOrder(id) {
  const path = "/api/orders/" + id;
  const res = await fetch(path);
  return res.json();
}`,
  },
  {
    title: "Say when it fails",
    text: "fetch does not fail for an answer like 500, so we check it.",
    code: `
export async function getOrder(id) {
  const path = "/api/orders/" + id;
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error("No answer");
  }
  return res.json();
}`,
  },
  {
    title: "Stop waiting",
    text: "After five seconds without an answer, the request ends.",
    code: `
export async function getOrder(id) {
  const path = "/api/orders/" + id;
  const res = await fetch(path, {
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error("No answer");
  }
  return res.json();
}`,
  },
  {
    title: "Try again",
    text: "The same lines go into a loop. People see the message only after three tries.",
    code: `
export async function getOrder(id) {
  const path = "/api/orders/" + id;
  for (let i = 1; i <= 3; i++) {
    const res = await fetch(path, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return res.json();
  }
  throw new Error("No answer");
}`,
  },
];

export default function CodeStepsBasic() {
  return <CodeSteps steps={steps} title="get-order.js" lang="js" defaultStep={2} />;
}
