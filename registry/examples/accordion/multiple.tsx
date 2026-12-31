import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/presets/accordion";

export default function AccordionMultiple() {
  return (
    <Accordion multiple defaultValue={["region", "limit"]} className="max-w-md">
      <AccordionItem value="region">
        <AccordionTrigger as="h4">Region</AccordionTrigger>
        <AccordionContent>Frankfurt, Germany</AccordionContent>
      </AccordionItem>
      <AccordionItem value="limit">
        <AccordionTrigger as="h4">Limit</AccordionTrigger>
        <AccordionContent>1,000 requests a minute.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
