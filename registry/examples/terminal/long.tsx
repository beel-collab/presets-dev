import { Terminal, TerminalLine } from "@/components/presets/terminal";

const files = ["cart", "checkout", "coupons", "customers", "delivery", "email", "orders", "payments", "prices", "products", "refunds", "reviews", "search", "stock", "taxes", "wishlist"];

export default function TerminalLong() {
  return (
    <Terminal
      title="Tests"
      className="max-w-2xl"
      commands={[
        {
          command: "npm test",
          wait: 800,
          output: [
            ...files.map((file, index) => (
              <TerminalLine key={file} tone="success">
                {file}.test.ts <span className="text-muted-foreground">{4 + ((index * 7) % 11)} tests</span>
              </TerminalLine>
            )),
            <TerminalLine key="slow" tone="warning">search.test.ts took 3.1 s</TerminalLine>,
            "16 files passed in 5.4 s",
          ],
        },
      ]}
    />
  );
}
