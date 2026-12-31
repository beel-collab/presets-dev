import type { ActiveRule } from "@/components/presets/approval-queue";
import type { QueueItem } from "@/components/presets/approval-queue-item";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export const sampleRules: ActiveRule[] = [{ id: "typos", label: "Fix spelling in the docs", agent: "Claude Code", icon: <AppLogo app="claude-code" /> }];

export const sampleItems: QueueItem[] = [
  {
    id: "reply",
    title: "Send a reply to Mara Lind",
    agent: "Claude",
    icon: <AppLogo app="claude" />,
    why: "We charged the card twice for March. The second payment went back this morning.",
    approveLabel: "Send reply",
    risk: { level: "low", reasons: ["Only Mara gets it.", "The payment is already back, so the email says nothing new about money."] },
    rules: [
      { id: "refund-replies", label: "Send replies about refunds up to 100 dollars" },
      { id: "all-replies", label: "Send all replies to customers" },
    ],
    effect: {
      kind: "message",
      to: "mara.lind@example.com",
      subject: "Your invoice 2291",
      text: "Hello Mara,\n\nyou are right, we charged your card twice for March. The second payment of 64 dollars is on its way back, and it should be there on Thursday. You do not have to do anything.\n\nIf it is not there by Friday, just answer this email.\n\nThe team at Presets",
    },
  },
  {
    id: "servers",
    title: "Give the checkout more memory",
    agent: "Codex",
    icon: <AppLogo app="codex" />,
    why: "It ran out of memory twice today, and the sale starts on Friday.",
    approveLabel: "Change servers",
    risk: { level: "medium", reasons: ["It costs 80 dollars more each month.", "The checkout restarts, which takes about 10 seconds."] },
    rules: [{ id: "more-memory", label: "Add memory for up to 100 dollars a month" }],
    effect: {
      kind: "values",
      changes: [
        { label: "Memory", before: "1 GB", after: "2 GB" },
        { label: "Servers", before: "2", after: "3" },
        { label: "Price per month", before: "40 dollars", after: "120 dollars" },
      ],
    },
  },
  {
    id: "limit",
    title: "Let more people sign in from one office",
    agent: "Claude Code",
    icon: <AppLogo app="claude-code" />,
    why: "Everyone in an office shares one address. Since Monday, 12 people were locked out by mistake.",
    approveLabel: "Change code",
    risk: { level: "medium", reasons: ["It also lets someone guess 50 passwords from one address, not 5.", "It can be taken back with one deploy."] },
    effect: {
      kind: "code",
      file: "lib/limits.ts",
      before: "export const limits = {\n  search: { tries: 60, minutes: 1 },\n  signIn: { tries: 5, minutes: 15 },\n};",
      after: "export const limits = {\n  search: { tries: 60, minutes: 1 },\n  signIn: { tries: 50, minutes: 15 },\n};",
    },
  },
  {
    id: "databases",
    title: "Delete 214 old test databases",
    agent: "Cursor",
    icon: <AppLogo app="cursor" />,
    why: "Their pull requests are merged or closed. The databases cannot be brought back.",
    approveLabel: "Delete 214 databases",
    destructive: true,
    risk: { level: "high", reasons: ["There is no backup of test databases.", "3 of them were used in the last 7 days."] },
    effect: { kind: "values", changes: [{ label: "Test databases", before: "240", after: "26" }, { label: "Price per month", before: "240 dollars", after: "26 dollars" }] },
  },
  {
    id: "old-api",
    title: "Write to 38 customers about the old API",
    agent: "Claude",
    icon: <AppLogo app="claude" />,
    why: "They still use version 2, which ends on March 1.",
    approveLabel: "Send 38 emails",
    risk: { level: "high", reasons: ["38 customers get it at once, and an email cannot be taken back.", "It names a date that you have to keep."] },
    effect: {
      kind: "message",
      to: "38 customers who used version 2 this month",
      subject: "Please move to version 3 by March 1",
      text: "Hello,\n\nversion 2 of our API ends on March 1, and you still use it. For most apps, moving to version 3 means changing the address and one field. The guide shows both.\n\nIf you need more time, answer this email, and we find a way.\n\nThe team at Presets",
    },
  },
];
