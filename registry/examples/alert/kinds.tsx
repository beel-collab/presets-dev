import { Alert } from "@/components/presets/alert";

export default function AlertKinds() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Alert title="Imports are slower today" closable>
        We are moving to new servers. It should be over by 6 PM.
      </Alert>
      <Alert type="success" title="Your domain is connected" closable />
      <Alert type="warning" title="Two people have no way to sign in" closable>
        Ask Owen Adams and Paige Nash to set a password.
      </Alert>
      <Alert type="error" title="The last backup failed" closable>
        The disk is full. Your backup from Monday is safe.
      </Alert>
    </div>
  );
}
