import { Contact, type ContactProps } from "@/components/presets/contact";
import { Cta, type CtaProps } from "@/components/presets/cta";
import { Faq, type FaqProps } from "@/components/presets/faq";
import { Features, type FeaturesProps } from "@/components/presets/features";
import { Footer, type FooterProps } from "@/components/presets/footer";
import { Hero, type HeroProps } from "@/components/presets/hero";
import { Logos, type LogosProps } from "@/components/presets/logos";
import { Pricing, type PricingProps } from "@/components/presets/pricing";
import { SiteHeader, type SiteHeaderProps } from "@/components/presets/site-header";
import { Testimonials, type TestimonialsProps } from "@/components/presets/testimonials";

export interface LandingPageProps {
  /** Your logo or name, links and button. */
  header: SiteHeaderProps;
  /** The headline, the links and a picture. */
  hero: HeroProps;
  /** What the product does. */
  features: FeaturesProps;
  /** The plans and their prices. */
  pricing: PricingProps;
  /** Sends what people write in the contact form. Return a message to show an error, or nothing when it was sent. */
  onContact: ContactProps["onSend"];
  /** Your logo or name, and links. */
  footer: FooterProps;
  /** Customers who agreed to be shown. Without it, the section is left out. */
  logos?: LogosProps;
  /** Quotes from real customers, used with permission. Without it, the section is left out. */
  testimonials?: TestimonialsProps;
  /** Your questions and answers. Without it, the section is left out. */
  faq?: FaqProps;
  /** The last call before the form. Without it, the section is left out. */
  cta?: CtaProps;
  /** The title, text, email and own fields of the contact form. */
  contact?: Omit<ContactProps, "onSend">;
}

// Each section is its own file. Remove a line to drop a section, or move it to change the order.
export function LandingPage({ header, hero, features, pricing, onContact, footer, logos, testimonials, faq, cta, contact }: LandingPageProps) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      <SiteHeader {...header} />
      <main id="main" tabIndex={-1} className="w-full outline-none">
        <Hero {...hero} />
        {logos && <Logos {...logos} />}
        <Features {...features} />
        {testimonials && <Testimonials {...testimonials} />}
        <Pricing {...pricing} />
        {faq && <Faq {...faq} />}
        {cta && <Cta {...cta} />}
        <Contact {...contact} onSend={onContact} />
      </main>
      <Footer {...footer} />
    </>
  );
}
