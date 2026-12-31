import { Button } from "@/components/presets/button";
import { Field, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { PasswordField } from "@/components/presets/password-field";

export default function PasswordFieldBasic() {
  return (
    <Form className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <h3 className="text-lg font-semibold">Welcome back</h3>
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" autoComplete="email" defaultValue="lena@example.com" />
      </Field>
      <Field name="password">
        <FieldLabel>Password</FieldLabel>
        <PasswordField autoComplete="current-password" defaultValue="maple-canoe-42" />
      </Field>
      <Button type="submit" className="mt-1">
        Sign in
      </Button>
    </Form>
  );
}
