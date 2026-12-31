"use client";

import { LoginSplit } from "@/components/presets/login-split";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { LoginSplitDemo } from "./sample";

// Stands in for your server. Here it always says no, so you can see how an error looks.
async function answer(text: string) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return text;
}
const passkeys = {
  getOptions: async () => "This is only an example. There are no passkeys here.",
  verify: async () => null,
};

export default function LoginSplitBasic() {
  return (
    <LoginSplit
      logo={<PresetsLogo />}
      onSignIn={() => answer("This is only an example. Nobody can sign in here.")}
      onSignInWith={(provider) => answer(`This is only an example. It does not go to ${provider === "google" ? "Google" : "GitHub"}.`)}
      passkeys={passkeys}
      forgotHref="#forgot-password"
      signUpHref="#sign-up"
    >
      <LoginSplitDemo />
    </LoginSplit>
  );
}
