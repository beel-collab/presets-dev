const row = (label: string, group: string, x: number, y: number, named = false) => ({ label, group, x, y, named });

export const groups = ["Getting started", "Billing", "Integrations"];

/** The visits last month, and how many readers said the article helped them. */
export const articles = [
  row("Create your first project", groups[0], 4120, 88),
  row("Invite your team", groups[0], 3380, 84),
  row("Import from a file", groups[0], 2650, 79),
  row("Set your time zone", groups[0], 940, 92),
  row("Change the language", groups[0], 620, 90),
  row("Use templates", groups[0], 1870, 86),
  row("Keyboard shortcuts", groups[0], 1390, 94),
  row("Archive a project", groups[0], 780, 81),
  row("Share with guests", groups[0], 2210, 73),
  row("Print a report", groups[0], 330, 69),
  row("Set up reminders", groups[0], 1120, 77),
  row("Cancel your plan", groups[1], 3640, 38, true),
  row("Get a refund", groups[1], 2890, 46, true),
  row("Change your card", groups[1], 2380, 82),
  row("Download an invoice", groups[1], 3050, 89),
  row("Add a tax number", groups[1], 1210, 66),
  row("Pay by bank transfer", groups[1], 860, 61),
  row("Add or remove seats", groups[1], 1940, 74),
  row("Switch to yearly", groups[1], 1480, 78),
  row("A payment failed", groups[1], 1660, 57),
  row("Give a colleague the bill", groups[1], 410, 72),
  row("Connect your calendar", groups[2], 2480, 64),
  row("Connect your chat app", groups[2], 2060, 71),
  row("Use webhooks", groups[2], 1070, 52),
  row("Create an API key", groups[2], 1760, 83),
  row("Sync stopped working", groups[2], 1340, 34),
  row("Rate limits", groups[2], 560, 68),
  row("Sign in with your company", groups[2], 980, 59),
  row("Move data out", groups[2], 690, 75),
  row("Test mode", groups[2], 290, 80),
  row("Embed a form", groups[2], 450, 63),
];
