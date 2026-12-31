"use client";

import { LandingPage } from "@/components/presets/landing-page";
import { releaseFeatures } from "@/registry/examples/features/sample";
import { releaseHero } from "@/registry/examples/hero/sample";
import { tools } from "@/registry/examples/logos/tools";
import { releasePlans } from "@/registry/examples/pricing/sample";
import { teamQuotes } from "@/registry/examples/testimonials/sample";
import { contact, cta, faq, footer, header } from "./sample";

// Stands in for your server. It takes a moment and always works.
const send = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

export default function LandingPageBasic() {
  return (
    <LandingPage
      header={header}
      hero={releaseHero}
      features={releaseFeatures}
      pricing={{ title: "Simple pricing for every team", text: "Start for free. Upgrade when your team grows.", plans: releasePlans }}
      onContact={send}
      logos={{ title: "Works with the tools you use", companies: tools.slice(0, 6) }}
      testimonials={{ title: "What teams say after the first month", testimonials: teamQuotes, color: "orange" }}
      faq={faq}
      cta={cta}
      contact={contact}
      footer={footer}
    />
  );
}
