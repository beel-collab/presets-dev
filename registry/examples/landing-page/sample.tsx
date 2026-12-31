import { PresetsLogo } from "@/registry/examples/logos/presets";
import { action, links } from "@/registry/examples/site-header/sample";

export const header = { logo: <PresetsLogo />, homeHref: "#top", links, action };

export const faq = {
  children: (
    <>
      Can’t find yours?{" "}
      <a href="#contact" className="rounded-sm text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
        Send us a message
      </a>
      .
    </>
  ),
  questions: [
    {
      question: "Do I need a credit card to start?",
      answer: "No. The Free plan has no time limit, and you only add a card when you upgrade.",
    },
    {
      question: "Can I change plans later?",
      answer: "Yes. Move up or down at any time. We work out the difference on your next bill.",
    },
    {
      question: "What happens to my data if I leave?",
      answer: "You can export everything first. We delete your data 30 days after you close the account.",
    },
    {
      question: "Can customers see our list?",
      answer: "Only if you share it. Projects are private until you turn on a public link.",
    },
  ],
};

export const cta = { title: "Plan your next release today", text: "Free for two people. No credit card needed.", action };

export const contact = { text: "Questions about plans, security or moving your data? We reply within one working day.", email: "hello@example.com", color: "teal" as const };

export const footer = {
  logo: <PresetsLogo />,
  homeHref: "#top",
  text: "Release planning for small teams.",
  columns: [
    { title: "Product", links: links.slice(0, 3) },
    {
      title: "Company",
      links: [
        { label: "About", href: "#about" },
        { label: "Contact", href: "#contact" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy", href: "#privacy" },
        { label: "Terms", href: "#terms" },
      ],
    },
  ],
  copyright: "© 2026 Presets. All rights reserved.",
};
