import { Hero } from "@/components/presets/hero";

export default function HeroPhoto() {
  return (
    <Hero
      title="Bowls for every day, made by two people"
      text="We throw, glaze and fire everything in our workshop in Portland. New pieces come out of the kiln on Fridays."
      action={{ label: "See what is new", href: "#shop" }}
      second={{ label: "Visit us", href: "#visit" }}
      picture={<img src="/photos/bowl-1200x1500.webp" alt="A brown bowl with a green rim, full of raspberries" />}
    />
  );
}
