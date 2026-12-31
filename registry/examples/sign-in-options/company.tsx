"use client";

import { SignInOptions } from "@/components/presets/sign-in-options";

const badge = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M15 9h2a2 2 0 0 1 2 2v10M3 21h18M9 7.5h2M9 12h2M9 16.5h2" />
  </svg>
);

// Replace with your own. Here every way ends differently, to show what people see.
async function signUpWith(option: string) {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  if (option === "google") throw new DOMException("The window was closed", "AbortError");
  if (option === "github") return "GitHub did not share your email. Allow it there, or use another way.";
  throw new Error("No connection");
}

export default function SignInOptionsCompany() {
  return (
    <SignInOptions
      className="max-w-xs"
      action="Sign up with"
      layout="list"
      form="none"
      options={["google", "github", { id: "company", name: "Company", phrase: "your company", icon: badge }]}
      onSelect={signUpWith}
    />
  );
}
