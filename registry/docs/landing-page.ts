import type { ComponentDocs } from "./types";

export const landingPage: ComponentDocs = {
  name: "landing-page",
  whenToUse: ["A public page that explains one product and asks people to start."],
  whenNotToUse: [
    "You need only one section. Install that block on its own.",
    "Pages inside an app, for people who are already signed in.",
  ],
  examples: [{ title: "Landing page", file: "examples/landing-page/basic.tsx" }],
  parts: [
    {
      name: "LandingPage",
      description:
        "It puts ten blocks in order. Each prop has the props of one block, so its page says what goes in.",
      props: [
        { name: "header", type: "SiteHeaderProps", description: "Your logo or name, links and button: { logo, company, links, action }." },
        { name: "hero", type: "HeroProps", description: "The headline, the links and a picture: { title, text, action, second, picture }." },
        { name: "features", type: "FeaturesProps", description: "What the product does: { title, text, features }." },
        { name: "pricing", type: "PricingProps", description: "The plans: { title, text, plans, currency }." },
        { name: "onContact", type: "(message: ContactMessage) => Promise<string | null | void>", description: "Sends what people write in the contact form: { name, email, message, answers }. Return a message to show an error, or nothing when it was sent." },
        { name: "footer", type: "FooterProps", description: "Your logo or name, and links: { logo, company, text, columns, legal, social }." },
        { name: "logos", type: "LogosProps", description: "The customers: { companies, title }. The section is left out without it." },
        { name: "testimonials", type: "TestimonialsProps", description: "The quotes: { testimonials, title }. The section is left out without it." },
        { name: "faq", type: "FaqProps", description: "Your questions and answers: { questions, title, children }. The section is left out without it." },
        { name: "cta", type: "CtaProps", description: "The last call before the form: { title, text, action }. The section is left out without it." },
        { name: "contact", type: "ContactProps", description: "The rest of the contact form: { title, text, email, children, color }. Without it, there is only the form." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "The first press shows a “Skip to content” link. After that, it moves through the page." },
    { keys: "Escape", action: "Closes the menu on small screens." },
  ],
  accessibility: [
    "The page has one h1, and every section has its own heading.",
    "The header, main content and footer are marked, so screen reader users can jump between them.",
    "“Skip to content” lets keyboard users pass the header.",
  ],
  aiNotes: [
    "Show it as the whole page: return <LandingPage … /> from the route. Do not put it inside another <main>, header or footer.",
    "The example describes a made-up release planning tool. Write your own content for every section, and leave out what you have nothing for.",
    "The companies, people and quotes in the example are made up. Ask the user for real ones, or leave out logos and testimonials.",
    "When you leave out a section, leave out the links to it in the header, hero, FAQ, call to action and footer too.",
    "Before launch, connect onContact to your server or email service, and link only to pages that exist, also in the footer.",
  ],
  related: ["site-header", "hero", "logos", "features", "testimonials", "pricing", "faq", "cta", "contact", "footer"],
};
