import { type App, AppLogo } from "./app-logo";

const tool = (app: App, name: string) => ({
  name,
  logo: (
    <span className="flex items-center gap-2.5 whitespace-nowrap">
      <AppLogo app={app} className="size-6" />
      {name}
    </span>
  ),
});

// Tools that an app works with. Name a company as your customer only if it agreed to that.
export const tools = [
  tool("slack", "Slack"),
  tool("github", "GitHub"),
  tool("figma", "Figma"),
  tool("linear", "Linear"),
  tool("claude", "Claude"),
  tool("notion", "Notion"),
  tool("stripe", "Stripe"),
  tool("cloudflare", "Cloudflare"),
];
