"use client";

import { useEffect, useRef } from "react";

/** The two calls to your server. The browser only does what is between them. */
export interface PasskeyServer<Options> {
  /** Gets the options with a new challenge. Always from your server, never made in the browser. Return a message to show an error. */
  getOptions: () => Promise<Options | string>;
  /** Sends the answer to your server, which checks it. Return a message to show an error, or null when it worked. */
  verify: (answer: PublicKeyCredentialJSON) => Promise<string | null>;
}
export type PasskeySignIn = PasskeyServer<PublicKeyCredentialRequestOptionsJSON>;
export type PasskeySignUp = PasskeyServer<PublicKeyCredentialCreationOptionsJSON>;

/** False in old browsers, and on pages without https. */
export function passkeysWork() {
  return typeof PublicKeyCredential !== "undefined" && "parseRequestOptionsFromJSON" in PublicKeyCredential;
}

/** People closed the window of the browser, or waited too long. The browser does not say which. */
export function wasCancelled(error: unknown) {
  return error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "AbortError");
}

function explain(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "InvalidStateError") return "This device already has a passkey for this account. Sign in with it.";
  if (name === "SecurityError") return "Passkeys don’t work on this web address. Use another way.";
  if (name === "NotSupportedError") return "This device can’t make a passkey for us. Use another way.";
  throw error;
}

async function run<Options>({ getOptions, verify }: PasskeyServer<Options>, open: (options: Options) => Promise<Credential | null>) {
  if (!passkeysWork()) return "This browser can’t use passkeys. Use another way.";
  const options = await getOptions();
  if (typeof options === "string") return options;
  const answer = await open(options as Options).catch(explain);
  if (typeof answer === "string") return answer;
  return verify((answer as PublicKeyCredential).toJSON());
}

/** Resolves to null only when your server said yes. Throws when people cancel, which SignInOptions shows as a calm note. */
export function signInWithPasskey(server: PasskeySignIn) {
  return run(server, (options) => navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options) }));
}

/** Makes a new passkey. Resolves and throws like signInWithPasskey. */
export function signUpWithPasskey(server: PasskeySignUp) {
  return run(server, (options) => navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options) }));
}

/**
 * Shows saved passkeys in the suggestions of a field with autoComplete="username webauthn".
 * Pause it while people sign in another way, because the browser allows one passkey request at a time.
 */
export function usePasskeySuggestions(server: PasskeySignIn, { paused, onPick }: { paused: boolean; onPick: (verify: () => Promise<string | null>) => void }) {
  const latest = useRef({ server, onPick });
  useEffect(() => {
    latest.current = { server, onPick };
  });

  useEffect(() => {
    if (paused || !passkeysWork()) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function offer() {
      if (!(await PublicKeyCredential.isConditionalMediationAvailable?.()) || signal.aborted) return;
      const { getOptions, verify } = latest.current.server;
      const options = await getOptions();
      if (typeof options === "string" || signal.aborted) return;
      const answer = await navigator.credentials.get({ mediation: "conditional", signal, publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options) });
      if (answer && !signal.aborted) latest.current.onPick(() => verify((answer as PublicKeyCredential).toJSON()));
    }
    // Nobody asked for the suggestions, so a problem here stays quiet. The button shows it.
    offer().catch(() => {});
    return () => controller.abort();
  }, [paused]);
}
