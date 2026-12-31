import type { SupportArticle, SupportTalk } from "@/components/presets/support-widget-state";
import type { SupportTeam } from "@/components/presets/support-widget-time";

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

export const team: SupportTeam = {
  people: [{ name: "Paige Nash" }, { name: "Owen Adams" }, { name: "Sam Ortiz" }],
  hours: { days: [1, 2, 3, 4, 5], from: 8, to: 20, timeZone: "America/New_York" },
  wait: 120,
};

export const articles: SupportArticle[] = [
  {
    id: "failed-deploy",
    title: "My deployment failed",
    keywords: "error build broken red log release wrong stuck",
    answer: "Open the deployment and press Show the log. It jumps to the first error. Your live site is still there, on the version from before.",
    sections: [
      { title: "What it is most often", text: "1. A secret is missing in this project.\n2. A test fails.\n3. A package cannot be installed." },
      { title: "Try it again", text: "Push a fix, and a new deployment starts by itself. If nothing was wrong in your code, press *Run again*." },
      { title: "Get a message next time", text: "Go to **Settings**, then **Alerts**, and turn on *Failed deployments*. It can go to an email or to a Slack channel." },
    ],
  },
  {
    id: "roll-back",
    title: "Go back to an older version",
    keywords: "rollback undo revert previous last restore bug",
    answer: "Open Deployments, find the version you want and press Make live. It takes a few seconds, because nothing is built again.",
    sections: [
      { title: "What stays the same", text: "Your database, secrets and domains stay as they are now. Only the code changes." },
      { title: "The version is not in the list", text: "We keep the last 50 versions of each project. For an older one, go back in GitHub and deploy it again." },
    ],
  },
  {
    id: "waiting",
    title: "My build is waiting",
    keywords: "queue slow line pending minutes long start",
    answer: "Up to four projects build at the same time. The others wait in line and start by themselves. The page shows how many are before you.",
    sections: [
      { title: "Move a build to the front", text: "Open the build that waits and press *Build this first*. Only admins can do that." },
      { title: "Build more at once", text: "On the Business plan, ten projects build at the same time. You can change your plan under **Billing** on any day." },
    ],
  },
  {
    id: "card",
    title: "My card was declined",
    keywords: "payment failed pay credit debit expired bank billing",
    answer: "Open Billing and press Change card. We try the new card at once. Your projects stay online for 14 days, so there is time to fix it.",
    sections: [
      { title: "We try the old card again", text: "After 1, 3 and 5 days. You get an email each time, so you know if it worked." },
      { title: "Pay in another way", text: "With a yearly plan you can also pay by bank transfer. Choose *Pay by invoice* under **Billing**." },
    ],
  },
  {
    id: "seats",
    title: "What does a new person cost?",
    keywords: "seat price invite member user add team people bill",
    answer: "A seat is $20 a month. You pay from the day the person joins, not from the day you invite them. People who only look at things are free.",
    sections: [
      { title: "Someone leaves", text: "Remove the person under **Members**. The rest of the month comes back to you on the next invoice." },
      { title: "Extra build minutes", text: "Your plan has 6,000 minutes a month for the whole team. Each one after that costs 1 cent." },
    ],
  },
  {
    id: "alerts",
    title: "Get a message when something breaks",
    keywords: "alert notify sms text email slack on-call down",
    answer: "Alerts are on from the start and go to all admins by email. You can change who gets them, and how, under Settings, Alerts.",
    sections: [
      { title: "I got no alert", text: "The page of the alert shows each message and if it arrived. Most often the number has a typing mistake, or the problem ended in less than a minute." },
      { title: "What it costs", text: "Emails and Slack are free. Your plan has 200 text messages a month, and each one after that costs 4 cents." },
    ],
  },
];

export const talks: SupportTalk[] = [
  {
    id: "talk-2",
    unread: 1,
    messages: [
      { id: "m-3", from: "person", text: "Some of us got the same alert twice yesterday. Did I set something up wrong?", at: hoursAgo(22) },
      {
        id: "m-4",
        from: "team",
        name: "Paige Nash",
        text: "Hello Lena, no, that was our mistake. Between 4 and 5 PM our system sent some alerts two times.\n\nIt is fixed, and we took the **14 extra text messages** off your bill.",
        at: hoursAgo(3),
      },
    ],
  },
  {
    id: "talk-1",
    messages: [
      { id: "m-1", from: "person", text: "Can a new colleague see the logs, but not change anything?", at: hoursAgo(24 * 16) },
      { id: "m-2", from: "team", name: "Owen Adams", text: "Yes. Go to **Members**, press **Invite**, and choose the role *Viewer*. Viewers are free.", at: hoursAgo(24 * 16 - 1) },
    ],
  },
];
