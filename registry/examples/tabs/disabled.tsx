import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/presets/tabs";

export default function TabsDisabled() {
  return (
    <Tabs defaultValue="monthly" className="max-w-sm">
      <TabsList>
        <TabsTrigger value="monthly">Monthly</TabsTrigger>
        <TabsTrigger value="yearly" disabled>
          Yearly
        </TabsTrigger>
      </TabsList>
      <TabsContent value="monthly">Billed on the 1st of each month.</TabsContent>
      <TabsContent value="yearly">Billed once a year.</TabsContent>
    </Tabs>
  );
}
