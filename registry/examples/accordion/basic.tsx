import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/presets/accordion";

export default function AccordionBasic() {
  return (
    <Accordion defaultValue={["cancel"]} className="max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4">
      <AccordionItem value="cancel">
        <AccordionTrigger as="h2">Can I cancel at any time?</AccordionTrigger>
        <AccordionContent>Yes. Your plan then runs until the end of the month you paid for.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="seats">
        <AccordionTrigger as="h2">When do I pay for a new person?</AccordionTrigger>
        <AccordionContent>From the day they join, not from the day you invite them.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="invoice">
        <AccordionTrigger as="h2">Can I get one invoice for the year?</AccordionTrigger>
        <AccordionContent>Yes. Pay for twelve months at once, and two of them are free. You can switch in the middle of a month.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
