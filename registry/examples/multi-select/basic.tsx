import { Avatar } from "@/components/presets/avatar";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { MultiSelect } from "@/components/presets/multi-select";

const people = [
  "Lena Hoff",
  "Owen Adams",
  "Paige Nash",
  "Sam Ortiz",
  "Jonas Weber",
  "Megan Parker",
  "Theo Laurent",
  "Ada Mason",
  "Ian Peters",
  "Nora Hughes",
  "Clara Lind",
  "Diego Ramos",
].map((name) => ({ value: name.toLowerCase().replace(" ", "-"), label: name, icon: <Avatar aria-hidden="true" name={name} className="size-5 text-[0.5625rem]" /> }));

export default function MultiSelectBasic() {
  return (
    <Field name="reviewers" className="max-w-sm">
      <FieldLabel>Reviewers</FieldLabel>
      <MultiSelect
        items={people}
        defaultValue={["owen-adams", "paige-nash", "mina-park", "nora-hughes", "clara-lind"]}
        placeholder="Choose reviewers"
        searchPlaceholder="Search people"
        empty="No one by that name."
      />
      <FieldDescription>They get an email when the draft is ready.</FieldDescription>
    </Field>
  );
}
