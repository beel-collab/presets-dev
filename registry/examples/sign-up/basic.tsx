"use client";

import { SignUp } from "@/components/presets/sign-up";

// Stands in for your server. Here it always says no, so you can see how an error looks.
async function answer(text: string) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return text;
}
const passkeys = () => ({
  getOptions: async () => "This is only an example. There are no passkeys here.",
  verify: async () => null,
});

export default function SignUpBasic() {
  return (
    <SignUp
      onSignUp={() => answer("This is only an example. It does not create accounts.")}
      onSignUpWith={(provider) => answer(`This is only an example. It does not go to ${provider === "google" ? "Google" : "GitHub"}.`)}
      passkeys={passkeys}
      termsHref="#terms"
      privacyHref="#privacy"
      signInHref="#sign-in"
    />
  );
}
