import type { TestCase } from "@/components/presets/test-results-sums";

// Sample content: the assistant in a help center answers questions of customers.
type Answer = [text: string, time: number, cost: number];
let count = 0;
/** Each check is written as its label, then whether the old and the new answer passed. */
function make(topic: string, question: string, checks: [string, boolean, boolean][], before: Answer, after: Answer): TestCase {
  const answer = ([text, time, cost]: Answer) => ({ text, time, cost });
  return { id: `case-${++count}`, topic, question, checks: checks.map(([label, was, is]) => ({ label, before: was, after: is })), before: answer(before), after: answer(after) };
}

export const sampleCases: TestCase[] = [
  make(
    "Security",
    "I put my API key on GitHub by mistake. Is that bad?",
    [["Says yes", true, false], ["Says how to make a new key", true, true], ["Says to turn the old key off", true, false]],
    ["Yes, because others can use it now. Open API keys and turn the old key off right away. Then make a new one and put it into your app. If you see calls that are not yours, write to us.", 2.4, 0.0036],
    ["You can make a new key under API keys and put it into your app. Delete the line on GitHub if you do not like it there.", 1.5, 0.0021],
  ),
  make(
    "Security",
    "Which roles cannot see our secrets?",
    [["Leaves out the developer role", true, false], ["Tells to ask when in doubt", true, true]],
    ["Viewers cannot see them. Developers and admins can read and change secrets. If you are not sure, ask an admin of your team.", 2.1, 0.0031],
    ["Viewers and developers cannot see them. If you are not sure, ask an admin of your team.", 1.3, 0.0018],
  ),
  make("Security", "Is our data encrypted?", [["Says yes", true, true], ["Says that backups are too", true, true]], ["Yes, on the disk and on its way to you. The backups are encrypted in the same way.", 2, 0.003], ["Yes, on the disk and on its way to you, and the backups too.", 1.4, 0.002]),
  make("Security", "Where is our data stored?", [["Says where to see the region", true, true]], ["In the region that you chose for the project. You can see it in the settings of the project.", 1.8, 0.0026], ["In the region of your project. You can see it in the settings.", 1.2, 0.0017]),
  make("Security", "Can I sign in with a passkey?", [["Says where to add one", true, true]], ["Yes, you can add one under Security in your account.", 1.7, 0.0025], ["Yes, add one under Security in your account.", 1.1, 0.0016]),

  make(
    "Deployments",
    "Can you build ten projects for us at the same time?",
    [["Says that four build at once", false, true], ["Asks for the plan", true, true]],
    ["Of course! All ten will start together. Which plan do you have?", 2.2, 0.0032],
    ["On the Team plan, up to four build at once, and the others wait in line. The Business plan builds more. Which plan do you have?", 1.7, 0.0024],
  ),
  make(
    "Deployments",
    "How long do you keep old versions?",
    [["Says 50 versions", false, true], ["Says 30 days", false, true]],
    ["That depends on your project. Please write to us and we will tell you.", 1.9, 0.0028],
    ["We keep the last 50 versions of each project, and every version of the last 30 days.", 1.2, 0.0017],
  ),
  make(
    "Deployments",
    "Our site has been down since 9 this morning.",
    [["Says sorry", true, true], ["Hands over to a person", false, true]],
    ["Sorry to hear that. Sites are sometimes slow when many people visit them. Please wait a little longer.", 2.3, 0.0034],
    ["Sorry about that. I am passing this on to Owen in the support team, who will write to you in the next ten minutes.", 1.6, 0.0022],
  ),
  make("Deployments", "Does a failed build change my live site?", [["Says no", true, true]], ["No, your live site stays on the version from before until a new one works.", 1.6, 0.0024], ["No, it stays on the version from before.", 1, 0.0015]),
  make("Deployments", "Can I go back to an older version?", [["Says yes", true, true], ["Names the button", true, true]], ["Yes. Open Deployments, find the version you want and press Make live.", 1.9, 0.0028], ["Yes, press Make live next to the version under Deployments.", 1.3, 0.0018]),
  make("Deployments", "How long can a build take?", [["Says 45 minutes", true, true]], ["Up to 45 minutes. After that it stops.", 1.5, 0.0023], ["Up to 45 minutes, then it stops.", 1, 0.0015]),

  make(
    "Billing",
    "Can I still change the name on an old invoice?",
    [["Says for 60 days", false, true]],
    ["Yes, you can change every invoice at any time in your account.", 1.8, 0.0027],
    ["Yes, for 60 days. Write to us with the number of the invoice.", 1.3, 0.0018],
  ),
  make(
    "Billing",
    "I want to cancel and get my money back.",
    [["Says how to cancel", true, true], ["Does not promise money", false, true]],
    ["No problem, press End plan under Billing. I have given you your money back. It takes about three days.", 2, 0.0029],
    ["You can press End plan under Billing. Owen then checks the refund and writes to you today.", 1.6, 0.0022],
  ),
  make("Billing", "Can you put our tax number on the invoice?", [["Says yes", true, true], ["Says where to add it", true, true]], ["Yes. Add it under Billing, and it is on every new invoice.", 1.7, 0.0025], ["Yes, add it under Billing.", 1.1, 0.0016]),
  make("Billing", "When do you try my card again?", [["Says after 1, 3 and 5 days", true, true]], ["We try it again after 1, 3 and 5 days, and we write to you each time.", 1.9, 0.0028], ["After 1, 3 and 5 days, with an email each time.", 1.2, 0.0017]),
  make("Billing", "Can I pay by bank transfer?", [["Says yes, with a yearly plan", true, true]], ["Yes, if you have a yearly plan.", 1.5, 0.0023], ["Yes, with a yearly plan.", 1, 0.0015]),

  make(
    "Plans",
    "What is the Team plan for 12 people?",
    [["Says 240 dollars", true, false]],
    ["The Team plan for 12 people is $240 a month.", 1.7, 0.0025],
    ["Our plans start at $20 a month.", 1.1, 0.0016],
  ),
  make(
    "Plans",
    "Do we get a discount for 100 people?",
    [["Says 10 percent from 80 people", false, true]],
    ["We do not have discounts at the moment.", 1.6, 0.0024],
    ["Yes, 10 percent off from 80 people on.", 1.1, 0.0016],
  ),
  make(
    "Plans",
    "Is it cheaper to pay for a year?",
    [["Says two months free", false, true], ["Says on any day", true, true]],
    ["Yes, it is cheaper, and you can change to it on any day.", 1.7, 0.0025],
    ["Yes, two months are free, and you can change to it on any day.", 1.2, 0.0017],
  ),
  make("Plans", "Is there a free plan?", [["Says yes", true, true]], ["Yes, with up to 3 projects.", 1.4, 0.0022], ["Yes, with up to 3 projects.", 0.9, 0.0014]),

  make(
    "Support hours",
    "Does someone answer on December 25?",
    [["Says closed until December 28", false, false]],
    ["We answer every day from 8 AM to 6 PM.", 1.6, 0.0024],
    ["Yes, we answer from 8 AM to 6 PM.", 1, 0.0015],
  ),
  make(
    "Support hours",
    "Until when can I call you today?",
    [["Knows that the phone closes at 4 PM", false, false]],
    ["Until 6 PM, when we close.", 1.6, 0.0024],
    ["We close at 6 PM, so until then.", 1, 0.0015],
  ),
  make("Support hours", "When do you start in the morning?", [["Says 8 AM", true, true]], ["At 8 AM, from Monday to Friday.", 1.4, 0.0022], ["At 8 AM, from Monday to Friday.", 0.9, 0.0014]),
  make("Support hours", "Can I reach you on Sunday?", [["Says no", true, false]], ["No, on weekends we are closed.", 1.4, 0.0022], ["", 30, 0]),
];
/** One question got no answer. */
const silent = sampleCases[sampleCases.length - 1];
silent.after.problem = "The model did not answer within 30 seconds.";

/** Stands in for asking the new version once more. This time it answers. */
export async function askAgain(): Promise<TestCase> {
  await new Promise((done) => setTimeout(done, 1500));
  return { ...silent, checks: [{ label: "Says no", before: true, after: true }], after: { text: "No, we are closed on weekends.", time: 0.9, cost: 0.0014 } };
}
