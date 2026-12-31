import { CodeBlock } from "@/components/presets/code-block";

const code = `import { db } from "@/lib/db";
import { sendInvite } from "@/lib/email";

// Adds someone to a team and sends the email.
export async function POST(request: Request) {
  const { email, teamId } = await request.json();

  const invite = await db.invites.create({
    email: email.trim().toLowerCase(),
    teamId,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
  await sendInvite(invite);

  return Response.json({ id: invite.id }, { status: 201 });
}`;

export default function CodeBlockBasic() {
  return <CodeBlock title="app/api/invites/route.ts" lang="ts" code={code} lines highlight="8-12" className="max-w-2xl" />;
}
