import type { ComponentDocs } from "./types";

export const field: ComponentDocs = {
  name: "field",
  whenToUse: [
    "Any input, select or switch in a form.",
    "Showing a hint or an error next to a control.",
  ],
  whenNotToUse: [
    "A control with no visible label, such as a search box in a header. Use an aria-label.",
  ],
  examples: [
    { title: "Basic", description: "The username has a space, so it shows an error. Remove it and the hint comes back.", file: "examples/field/basic.tsx" },
    { title: "Validation", description: "Submit it empty, then with half an email. Errors show under the field.", file: "examples/field/validation.tsx" },
    { title: "Error from your server", description: "Set invalid on the Field and match on the FieldError.", file: "examples/field/server-error.tsx" },
    { title: "With a switch", file: "examples/field/switch.tsx" },
  ],
  parts: [
    {
      name: "Field",
      description: "Wraps one control and its text.",
      props: [
        { name: "name", type: "string", description: "The form field name." },
        { name: "invalid", type: "boolean", description: "Marks the field as wrong, for errors that come from your server." },
        { name: "disabled", type: "boolean", default: "false", description: "Disables the control inside." },
        { name: "validate", type: "(value, formValues) => string | null", description: "Your own check. Return a message when the value is wrong." },
        { name: "...props", type: "Base UI Field.Root props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "Form",
      description: "Use it instead of <form>, so errors show in FieldError and not in a browser popup.",
      props: [
        { name: "onFormSubmit", type: "(values) => void", description: "Called with all the values, only when every field is right." },
        { name: "errors", type: "Record<string, string>", description: "Errors from your server, by field name." },
        { name: "...props", type: "Base UI Form props", description: "Everything else is passed through." },
      ],
    },
    {
      name: "FieldLabel",
      description: "The visible label. It is linked to the control for you.",
      props: [
        { name: "note", type: "ReactNode", description: "A quiet word after the label, such as \"Required\" or \"Optional\"." },
      ],
    },
    { name: "FieldDescription", description: "A short hint." },
    { name: "FieldItem", description: "One radio or checkbox with its own label and hint, inside a Field. Put the label and hint in one flex column next to the control." },
    {
      name: "FieldError",
      description: "Hidden until the field is wrong. With no text inside, it shows the browser’s message.",
      props: [
        { name: "match", type: "boolean | keyof ValidityState", description: "When to show it, such as \"valueMissing\" or \"typeMismatch\". Use true to always show it." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The label, hint and error are linked to the control, so screen readers read them together.",
    "Clicking the label moves focus to the control.",
    "When a form is submitted with errors, focus moves to the first wrong field.",
  ],
  aiNotes: [
    "One Field per control.",
    "Wrap the fields in Form, not <form>. Otherwise the browser shows its own error popup.",
    "A reset button brings every control back to its defaultValue. When you control one with value, set it back yourself in onReset of the form.",
    "Do not add htmlFor, id or aria-describedby. Field sets them.",
    "Mark the smaller group: note=\"Optional\" when most fields are required, note=\"Required\" when few are. The note is only text, so set required on the control too.",
    "Show the hint or the error, not both, when they say the same thing.",
    "Write errors that say how to fix the problem, such as “Enter your email.”",
    "For server errors, use <Field invalid> with <FieldError match>.",
  ],
  related: ["input", "textarea", "checkbox", "radio-group", "select", "contact"],
};
