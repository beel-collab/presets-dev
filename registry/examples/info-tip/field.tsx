import { Field, FieldLabel } from "@/components/presets/field";
import { InfoTip } from "@/components/presets/info-tip";
import { Input } from "@/components/presets/input";

export default function InfoTipField() {
  return (
    <Field className="max-w-xs">
      <div className="flex items-center gap-1.5">
        <FieldLabel>VAT number</FieldLabel>
        <InfoTip label="VAT number" side="right">
          It starts with the two letters of your country, such as NL. You find it on letters from the tax office.
        </InfoTip>
      </div>
      <Input name="vat" placeholder="NL123456789B01" />
    </Field>
  );
}
