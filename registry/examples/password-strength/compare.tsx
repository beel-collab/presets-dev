import { PasswordStrength } from "@/components/presets/password-strength";

const passwords = ["P@ssw0rd1!", "quiet lamp", "blue kite 47", "otter lamp seven bridge"];

export default function PasswordStrengthCompare() {
  return (
    <ul className="grid w-full max-w-sm gap-6">
      {passwords.map((password) => (
        <li key={password}>
          <p className="mb-1.5 font-mono text-sm">{password}</p>
          <PasswordStrength password={password} />
        </li>
      ))}
    </ul>
  );
}
