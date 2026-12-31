"use client";

import { Login } from "@/components/presets/login";

// Stands in for your server. Here it always says no, so you can see how an error looks.
async function answer(text: string) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return text;
}
const passkeys = {
  getOptions: async () => "This is only an example. There are no passkeys here.",
  verify: async () => null,
};

export default function LoginBasic() {
  return (
    <Login
      onSignIn={() => answer("This is only an example. Nobody can sign in here.")}
      onSignInWith={(provider) => answer(`This is only an example. It does not go to ${provider === "google" ? "Google" : "GitHub"}.`)}
      passkeys={passkeys}
      forgotHref="#forgot-password"
      signUpHref="#sign-up"
    />
  );
}
