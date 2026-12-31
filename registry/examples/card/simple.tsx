import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";

export default function CardSimple() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h4">Storage</CardTitle>
        <CardDescription>42 GB of 100 GB used. Old backups take the most space.</CardDescription>
      </CardHeader>
    </Card>
  );
}
