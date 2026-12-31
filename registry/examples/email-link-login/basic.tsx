"use client";

import { EmailLinkLogin } from "@/components/presets/email-link-login";
import { SignInOptions } from "@/components/presets/sign-in-options";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const pause = () => new Promise((resolve) => setTimeout(resolve, 900));

// Stands in for your server. It sends nothing, and an address that starts with wrong@ shows an error.
async function send(email: string) {
  await pause();
  return email.startsWith("wrong@") ? "We cannot send email to this address. Check it and try again." : null;
}

// Stands in for your server.
async function signInWith() {
  await pause();
  return "This example is not connected to a server. Use your email.";
}

export default function EmailLinkLoginBasic() {
  return (
    <EmailLinkLogin
      app="Presets"
      logo={<PresetsLogo className="size-10" />}
      minutes={15}
      onSend={send}
      footer={
        <>
          New here?{" "}
          <a href="#sign-up" className="inline-block rounded-sm py-1 font-medium text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
            Start a free trial
          </a>
        </>
      }
    >
      <SignInOptions aria-label="Other ways to sign in" onSelect={signInWith} />
    </EmailLinkLogin>
  );
}
