import { Field, FieldLabel } from "@/components/presets/field";
import { MoneyInput } from "@/components/presets/money-input";

export default function MoneyInputCurrencies() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Field name="euro">
        <FieldLabel>Euro, German format</FieldLabel>
        <MoneyInput currency="EUR" locale="de-DE" defaultValue={125000} />
      </Field>
      <Field name="rupee">
        <FieldLabel>Rupee, Indian format</FieldLabel>
        <MoneyInput currency="INR" locale="en-IN" defaultValue={25000000} />
      </Field>
      <Field name="yen">
        <FieldLabel>Yen, no decimals</FieldLabel>
        <MoneyInput currency="JPY" locale="ja-JP" defaultValue={9800} />
      </Field>
    </div>
  );
}
