import { ScrollShowcase } from "@/components/presets/scroll-showcase";
import { InvoicePicture } from "./invoice-picture";

const steps = [
  {
    title: "Write it in the van",
    text: "Say what you did and for how long. Pinehold knows your prices and adds it up while you put the brushes away.",
  },
  {
    title: "Know that it arrived",
    text: "Your customer gets a link, not a file that ends up in spam. You see when they open it, so you never have to ask.",
  },
  {
    title: "Let it ask for the money",
    text: "Two days late, a friendly reminder goes out in your name. You wrote the words once, and you can stop it any time.",
  },
  {
    title: "See the month fill up",
    text: "The payment finds its invoice by itself. What came in and what is still open is one number, not an evening of work.",
  },
];

export default function ScrollShowcaseBasic() {
  return (
    <ScrollShowcase
      title="From the last brush stroke to money in the bank"
      text="Invoices for painters, tilers and everyone else who would rather be working."
      steps={steps}
      picture={InvoicePicture}
    />
  );
}
