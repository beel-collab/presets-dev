import { expect, test } from "vitest";
import { checkPassword } from "@/components/presets/password-strength-check";

test.each(["1q2w3e4r5t6y", "1qaz2wsx3edc", "qazwsxedc", "password1234", "qwerty123456", "Summer2026!", "aaaaaaaaaaaaaaaa"])("%s is not strong", (password) => {
  expect(checkPassword(password).level).toBeLessThan(2);
});

test("random words and random characters are strong", () => {
  expect(checkPassword("copper-window-lizard-train").level).toBe(3);
  expect(checkPassword("xK9#vQ2!pL7mZ4").level).toBe(3);
});

test("their own name does not count", () => {
  expect(checkPassword("lenahoff", ["lena.hoff@example.com"]).level).toBe(0);
});
