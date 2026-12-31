import { Hero } from "@/components/presets/hero";

export default function HeroWords() {
  return (
    <Hero title="Send invoices that get paid in two days" text="Write it, send it, and see when it was opened. We remind your customers, so you do not have to." action={{ label: "Send your first one", href: "#start" }}>
      Free for your first ten invoices.
    </Hero>
  );
}
