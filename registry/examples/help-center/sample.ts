import type { HelpArticle, HelpPerson, HelpTopic } from "@/components/presets/help-center-find";

// Sample content: the help pages of a platform for software teams.
export const people = ["Owen Adams", "Paige Nash", "Sam Ortiz"];
export const contact: HelpPerson = { email: "help@presets.example", phone: "+1 555 010 0142", hours: "Monday to Friday, 8 AM to 6 PM", speed: "We answer within two hours." };
/** Something that many people ask about today. */
export const notice = { text: "On March 20, sign-in codes by text message end. Use an app or a passkey.", article: "two-step" };
export const searches = ["Invite my team", "Deployment failed", "Change my card"];

export const topics: HelpTopic[] = [
  { name: "Projects", tint: "bg-blue-soft text-blue-ink", icon: "M4 5h16v14H4zM4 9.500h16M9 14l-2 2M9 14l-2-2M12 16h4" },
  { name: "Team and access", tint: "bg-purple-soft text-purple-ink", icon: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3 20c0-3.500 2.500-6 6-6s6 2.500 6 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.800 3 5.500" },
  { name: "Agents and the API", tint: "bg-orange-soft text-orange-ink", icon: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14" },
  { name: "Billing", tint: "bg-green-soft text-green-ink", icon: "M3 6h18v12.5H3zM3 10.5h18M7 15h3" },
];

export const articles: HelpArticle[] = [
  {
    id: "failed-deploy", topic: "Projects", title: "My deployment failed", updated: "March 15, 2027",
    keywords: "deploy build error broken red failing failed log release publish stuck",
    answer: "Open the deployment and read the last red line in the log. Your live site is not touched: it stays on the version from before until a new one works.",
    sections: [
      { title: "Find the reason", text: "Open **Deployments**, press the red one and choose *Show the log*. The page jumps to the first error.\n\nMost often it is a missing secret, a test that fails, or a package that cannot be installed." },
      { title: "Try it again", text: "1. Fix the problem and push to GitHub. A new deployment starts by itself.\n2. If nothing was wrong in your code, press *Run again*.\n3. If it still fails, send us the address of the deployment.\n\nYou do not have to copy the log. We can read it from there." },
      { title: "It says waiting", text: "Each project builds one version at a time. The others wait in line. On the Team plan, up to four build at once." },
    ],
  },
  {
    id: "roll-back", topic: "Projects", title: "Go back to an older version", updated: "February 2, 2027",
    keywords: "rollback undo revert previous last version restore bug live",
    answer: "Open Deployments, find the version you want and press Make live. It takes a few seconds, because nothing is built again.",
    sections: [
      { title: "What changes", text: "Only the code. Your database, secrets and domains stay as they are now." },
      { title: "Before you go back", text: "If the newer version changed the database, older code may not fit to it. Look at *Changes to the database* on the deployment first." },
      { title: "How far back", text: "We keep the last 50 versions of each project, and every version of the last 30 days." },
    ],
  },
  {
    id: "domain", topic: "Projects", title: "Use my own domain", updated: "January 11, 2027",
    keywords: "dns address url website name record cname https certificate connect",
    answer: "Add the domain in the settings of your project. We show you one record to copy to the company where you bought the domain.",
    sections: [
      { title: "Which record", text: "| Address | Type | Value |\n| --- | --- | --- |\n| app.yours.example | CNAME | sites.presets.example |\n| yours.example | A | 192.0.2.10 |" },
      { title: "How long it takes", text: "Most often a few minutes, at most a day. We check every minute and email you when it works. The certificate for https comes by itself." },
    ],
  },
  {
    id: "invite", topic: "Team and access", title: "Invite my team", updated: "March 1, 2027",
    keywords: "add member people colleague user seat join invitation link email",
    answer: "Open Members and enter the email addresses, up to 50 at once. Each person gets a link that works for 7 days.",
    sections: [
      { title: "Send the invitations", text: "1. Open **Members** in your settings.\n2. Paste the addresses, one on each line.\n3. Choose a role and press *Send invitations*.\n\nYou pay for a seat from the day the person joins, not from the day you invite them." },
      { title: "Choose a role", text: "| Role | Can do |\n| --- | --- |\n| Viewer | See projects and logs |\n| Developer | Deploy, and change projects |\n| Admin | All of it, and members and billing |" },
      { title: "The email did not come", text: "Look in the spam folder first. Then press *Copy link* next to the name and send it yourself." },
    ],
  },
  {
    id: "two-step", topic: "Team and access", title: "Sign in with a second step", updated: "March 12, 2027",
    keywords: "2fa two factor code authenticator passkey phone sms text message security login",
    answer: "Open Security in your account and add a passkey or an app that shows codes. Codes by text message end on March 20, because they can be stolen.",
    sections: [
      { title: "Move away from text messages", text: "Add a passkey or an app before March 20. After that day we ask you to do it when you sign in, so nobody is locked out." },
      { title: "I lost my phone", text: "Use one of your ten backup codes. If you have none, an admin of your team can reset the second step for you under **Members**." },
      { title: "Ask everyone in the team", text: "Turn on *Everyone needs a second step* under **Security**. People without one have 7 days." },
    ],
  },
  {
    id: "leaving", topic: "Team and access", title: "Someone leaves the team", updated: "December 9, 2026",
    keywords: "remove member delete user offboarding quit owner transfer access",
    answer: "Remove the person under Members. Their access ends at once, on every device. Projects and API keys they made keep working.",
    sections: [
      { title: "Before you remove them", text: "Look at **API keys** for the ones they made. Give each a new owner, or replace it when the person knew the key." },
      { title: "They own the workspace", text: "A workspace always has one owner. The owner chooses a new one under **Settings**. If the owner is gone, write to us." },
    ],
  },
  {
    id: "api-key", topic: "Agents and the API", title: "Make an API key", updated: "January 20, 2027",
    keywords: "token secret access new create rotate replace old lost",
    answer: "Open API keys and press New key. We show the key only once, so copy it to a safe place before you close the window.",
    sections: [
      { title: "What a key may do", text: "| Access | Good for |\n| --- | --- |\n| Read | Reports and dashboards |\n| Read and write | Your own app |\n| One project only | Agents and scripts |" },
      { title: "Replace a key", text: "Two keys can be active at the same time.\n\n- **First** make the new key and move your app to it.\n- **Then** turn the old key off, when it had no calls for a day." },
    ],
  },
  {
    id: "agent-rights", topic: "Agents and the API", title: "What can an agent change?", updated: "March 3, 2027",
    keywords: "ai coding agent claude code codex cursor permission allow approve safe mcp rights",
    answer: "Only what you allow. A new agent can read a project and open pull requests. To deploy or delete something, it asks a person first.",
    sections: [
      { title: "Give it more, or less", text: "Open **Agents**, press the name and choose for each action: *allow*, *ask me* or *never*. It counts from the next step on, also in a run that is going on." },
      { title: "See what it did", text: "Every run keeps its steps, the files it changed and what it cost. Under **Activity** you can show only what agents did." },
    ],
  },
  {
    id: "limits", topic: "Agents and the API", title: "I get error 429", updated: "March 8, 2027",
    keywords: "rate limit too many requests calls slow blocked quota retry",
    answer: "Your project made more than 600 calls in a minute. Wait as long as the Retry-After header says, and then send the call again.",
    sections: [
      { title: "Stay under the limit", text: "Send many small calls as one batch. A batch holds up to 1,000 calls and counts as one." },
      { title: "I need more", text: "On the Team plan you can raise the limit under **API keys**. For more than 6,000 calls a minute, write to us." },
    ],
  },
  {
    id: "change-card", topic: "Billing", title: "Change my card", updated: "February 26, 2027",
    keywords: "payment credit debit billing expired declined failed update pay",
    answer: "Open Billing and press Change card. If a payment did not go through, we try the new card at once.",
    sections: [
      { title: "A payment failed", text: "We try again after 1, 3 and 5 days and write to you each time. Your projects stay online for 14 days, so there is time to fix it." },
      { title: "Other ways to pay", text: "Cards and bank transfer. For bank transfer, choose *Pay by invoice*. It is part of the yearly plans." },
    ],
  },
  {
    id: "invoice", topic: "Billing", title: "Get an invoice", updated: "October 14, 2026",
    keywords: "receipt tax bill company vat download pdf accounting",
    answer: "All invoices are under Billing, as PDF files. Add your company name and tax number there to have them on every new one.",
    sections: [
      { title: "Send them to accounting", text: "Add an email under *Send invoices to*. It gets each new invoice, and does not need a seat." },
      { title: "Change an old invoice", text: "We can put another name on an invoice for 60 days. Write to us with its number." },
    ],
  },
  {
    id: "cancel", topic: "Billing", title: "End my plan", updated: "November 3, 2026",
    keywords: "cancel quit leave close delete account downgrade stop free",
    answer: "Open Billing and press End plan. You keep everything until the last day you paid for, and then move to the free plan.",
    sections: [
      { title: "What happens to my projects", text: "The free plan has 3 projects. You choose which ones stay online. The others are paused, not deleted, and you can download them at any time." },
      { title: "Delete my account too", text: "Write to us from the email of your account. We delete everything within 7 days, except the invoices that the law tells us to keep." },
    ],
  },
];
