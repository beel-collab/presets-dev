import { CodeSteps } from "@/components/presets/code-steps";

const start = `
.card {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 1rem;
  background: var(--card);
}

.card-title {
  font-size: 1.125rem;
  font-weight: 600;
}

.card-text {
  color: var(--muted-foreground);
  line-height: 1.5;
}`;

const steps = [
  { title: "A card in one column", code: start },
  {
    title: "Two columns when there is room",
    text: "The card looks at its own width, not at the page.",
    code: `
.card-box {
  container-type: inline-size;
}
${start}

@container (min-width: 30rem) {
  .card {
    grid-template-columns: 12rem 1fr;
  }
}`,
  },
];

export default function CodeStepsLong() {
  return <CodeSteps steps={steps} title="card.css" lang="css" maxLines={12} />;
}
