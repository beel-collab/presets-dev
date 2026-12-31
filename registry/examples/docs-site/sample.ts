import type { DocsPage } from "@/components/presets/docs-site-types";

// Sample content: the documentation of a made-up service that sends emails. The order here is the order of the side list and of “Next”.
export const product = "Presets";

/** The first page is the one that shows when the address has no page in it. */
export const pages: DocsPage[] = [
  {
    id: "start",
    group: "Start",
    name: "Quickstart",
    title: "Send your first email",
    intro: "Presets sends the emails of your app and tells you what happened to each one. This takes about five minutes.",
    words: "install setup getting started begin",
    parts: [
      {
        title: "Install it",
        text: "Add the library to your project. You need Node.js 20 or Python 3.10, or newer.",
        sample: {
          js: `npm install @presets/mail`,
          python: `pip install presets-mail`,
          curl: `# Nothing to install.
curl --version`,
        },
      },
      {
        title: "Set your key",
        text: "Make a test key in your dashboard and put it in your environment. The library finds it there.",
        note: { type: "info", title: "Test emails are not delivered", text: "With a test key you cannot write to a real person by mistake." },
        sample: {
          js: `export PRESETS_KEY="test_4fJ2..."`,
          python: `export PRESETS_KEY="test_4fJ2..."`,
          curl: `export PRESETS_KEY="test_4fJ2..."`,
        },
      },
      {
        title: "Send",
        text: "Give it a sender, a receiver, a subject and a text.",
        sample: {
          js: `import { Mail } from "@presets/mail";

const mail = new Mail();

const email = await mail.emails.send({
  from: "hello@presets.example",
  to: "lena@presets.example",
  subject: "Your order is on its way",
  text: "It arrives on Thursday.",
});

console.log(email.id);`,
          python: `from presets_mail import Mail

mail = Mail()

email = mail.emails.send(
    sender="hello@presets.example",
    to="lena@presets.example",
    subject="Your order is on its way",
    text="It arrives on Thursday.",
)

print(email.id)`,
          curl: `curl https://api.presets.example/v1/emails \\
  -H "Authorization: Bearer $PRESETS_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from": "hello@presets.example",
    "to": "lena@presets.example",
    "subject": "Your order is on its way",
    "text": "It arrives on Thursday."
  }'`,
        },
        answer: {
          title: "202 Accepted",
          code: `{
  "id": "em_8Kq2vT",
  "state": "waiting",
  "to": "lena@presets.example"
}`,
        },
        more: "`waiting` means that we have the email and send it now. Keep the `id`: you need it to ask about this email later.",
      },
      {
        title: "See what happened",
        text: "Ask for the email with its `id`. The state is `waiting`, `sent`, `delivered` or `failed`.",
        sample: {
          js: `const email = await mail.emails.get("em_8Kq2vT");

console.log(email.state); // "delivered"`,
          python: `email = mail.emails.get("em_8Kq2vT")

print(email.state)  # "delivered"`,
          curl: `curl https://api.presets.example/v1/emails/em_8Kq2vT \\
  -H "Authorization: Bearer $PRESETS_KEY"`,
        },
      },
    ],
  },
  {
    id: "keys",
    group: "Start",
    name: "Keys",
    title: "Keys",
    intro: "A key says who is asking. Every request needs one, and everyone who has it can send emails in your name.",
    words: "api token secret authentication rotate leaked",
    parts: [
      {
        title: "Test and live keys",
        text: "Both work the same way. Only the start of the key and what happens to the email are different.\n\n| Key | Starts with | Emails |\n| --- | --- | --- |\n| Test | `test_` | Kept for you to look at, never delivered |\n| Live | `live_` | Delivered |",
      },
      {
        title: "Use more than one key",
        text: "The library reads `PRESETS_KEY`. Pass a key yourself when one app sends for several teams.",
        sample: {
          js: `const billing = new Mail({ key: process.env.BILLING_KEY });
const support = new Mail({ key: process.env.SUPPORT_KEY });`,
          python: `import os

billing = Mail(key=os.environ["BILLING_KEY"])
support = Mail(key=os.environ["SUPPORT_KEY"])`,
          curl: `curl https://api.presets.example/v1/emails \\
  -H "Authorization: Bearer $BILLING_KEY"`,
        },
      },
      {
        title: "Change a key",
        text: "1. Make a new key in your dashboard. The old one still works.\n2. Put the new key in your app and start it again.\n3. Check in the dashboard that nothing uses the old key now.\n4. Delete the old key.",
        note: { type: "warning", title: "Did somebody see your key?", text: "Delete it first. Your app stops sending until it has the new one, and so does everyone else." },
      },
    ],
  },
  {
    id: "many",
    group: "Guides",
    name: "Send to many people",
    title: "Send to many people",
    intro: "Send up to 500 emails with one request. Each person gets their own email and never sees the others.",
    words: "batch bulk list newsletter template variables",
    parts: [
      {
        title: "Send a list",
        text: "Words in double braces are filled in for each person.",
        sample: {
          js: `const people = [
  { to: "lena@presets.example", values: { name: "Lena" } },
  { to: "owen@presets.example", values: { name: "Owen" } },
];

const batch = await mail.batches.send({
  from: "hello@presets.example",
  subject: "{{name}}, your report is ready",
  text: "Hello {{name}}, you can read it now.",
  people,
});

console.log(batch.accepted, batch.refused);`,
          python: `people = [
    {"to": "lena@presets.example", "values": {"name": "Lena"}},
    {"to": "owen@presets.example", "values": {"name": "Owen"}},
]

batch = mail.batches.send(
    sender="hello@presets.example",
    subject="{{name}}, your report is ready",
    text="Hello {{name}}, you can read it now.",
    people=people,
)

print(batch.accepted, batch.refused)`,
          curl: `curl https://api.presets.example/v1/batches \\
  -H "Authorization: Bearer $PRESETS_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from": "hello@presets.example",
    "subject": "{{name}}, your report is ready",
    "text": "Hello {{name}}, you can read it now.",
    "people": [
      { "to": "lena@presets.example", "values": { "name": "Lena" } },
      { "to": "owen@presets.example", "values": { "name": "Owen" } }
    ]
  }'`,
        },
        answer: {
          title: "202 Accepted",
          code: `{
  "id": "ba_5Rw9xN",
  "accepted": 1,
  "refused": [
    { "to": "owen@presets.example", "error": "unsubscribed" }
  ]
}`,
        },
      },
      {
        title: "When some are refused",
        text: "One wrong address does not stop the others. Look at `refused` after each request: these people did not get an email, and sending again does not change that.",
      },
    ],
  },
  {
    id: "later",
    group: "Guides",
    name: "Send later",
    title: "Send later",
    intro: "Give an email a time, up to 30 days from now. Until then you can still stop it.",
    words: "schedule delay cancel time",
    parts: [
      {
        title: "Choose a time",
        text: "Write the time with its time zone. Without one, we read it as UTC.",
        sample: {
          js: `const email = await mail.emails.send({
  from: "hello@presets.example",
  to: "paige@presets.example",
  subject: "Your trial ends tomorrow",
  text: "Choose a plan to keep your work.",
  sendAt: "2027-03-12T09:00:00+01:00",
});`,
          python: `email = mail.emails.send(
    sender="hello@presets.example",
    to="paige@presets.example",
    subject="Your trial ends tomorrow",
    text="Choose a plan to keep your work.",
    send_at="2027-03-12T09:00:00+01:00",
)`,
          curl: `curl https://api.presets.example/v1/emails \\
  -H "Authorization: Bearer $PRESETS_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from": "hello@presets.example",
    "to": "paige@presets.example",
    "subject": "Your trial ends tomorrow",
    "text": "Choose a plan to keep your work.",
    "sendAt": "2027-03-12T09:00:00+01:00"
  }'`,
        },
      },
      {
        title: "Stop it",
        text: "This works until the time comes. After that you get the error `already_sent`.",
        sample: {
          js: `await mail.emails.cancel(email.id);`,
          python: `mail.emails.cancel(email.id)`,
          curl: `curl -X DELETE https://api.presets.example/v1/emails/em_8Kq2vT \\
  -H "Authorization: Bearer $PRESETS_KEY"`,
        },
      },
    ],
  },
  {
    id: "retry",
    group: "Guides",
    name: "Try again safely",
    title: "Try again safely",
    intro: "The network can fail after we got your request. Send a name along, and trying again never sends the same email twice.",
    words: "idempotency duplicate twice timeout network",
    parts: [
      {
        title: "Name your request",
        text: "Use something that stays the same for this one email, such as the number of the order. The second request with this name gets the first answer again. We keep names for 24 hours.",
        sample: {
          js: `await mail.emails.send(
  {
    from: "hello@presets.example",
    to: "jonas@presets.example",
    subject: "Receipt for order 1042",
    text: "Thank you.",
  },
  { once: "receipt-1042" },
);`,
          python: `mail.emails.send(
    sender="hello@presets.example",
    to="jonas@presets.example",
    subject="Receipt for order 1042",
    text="Thank you.",
    once="receipt-1042",
)`,
          curl: `curl https://api.presets.example/v1/emails \\
  -H "Authorization: Bearer $PRESETS_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Mail-Once: receipt-1042" \\
  -d '{
    "from": "hello@presets.example",
    "to": "jonas@presets.example",
    "subject": "Receipt for order 1042",
    "text": "Thank you."
  }'`,
        },
      },
      {
        title: "When to try again",
        text: "Only when it can help: after `429`, after any `5xx`, and when no answer came. Wait a second, then two, then four. The libraries do this for you, three times.",
      },
    ],
  },
  {
    id: "webhooks",
    group: "Guides",
    name: "Hear what happened",
    title: "Hear what happened",
    intro: "We call your server when an email is delivered, opened or refused, so you never have to ask. This is called a webhook.",
    words: "webhook events callback signature verify bounce",
    parts: [
      {
        title: "Listen",
        text: "Add the address of your server in the dashboard. Then check the signature of every call: it proves that the call is from us.",
        sample: {
          js: `import express from "express";
import { readEvent } from "@presets/mail";

const app = express();

app.post("/mail", express.raw({ type: "*/*" }), (request, response) => {
  const event = readEvent(request.body, {
    signature: request.header("Mail-Signature"),
    secret: process.env.PRESETS_SECRET,
  });

  if (event.type === "email.failed") {
    console.log(event.email.to, event.reason);
  }
  response.sendStatus(200);
});`,
          python: `import os
from flask import Flask, request
from presets_mail import read_event

app = Flask(__name__)

@app.post("/mail")
def mail_event():
    event = read_event(
        request.get_data(),
        signature=request.headers["Mail-Signature"],
        secret=os.environ["PRESETS_SECRET"],
    )

    if event.type == "email.failed":
        print(event.email.to, event.reason)
    return "", 200`,
          curl: `# Send yourself a test call, to see that your server answers.
curl https://api.presets.example/v1/webhooks/test \\
  -H "Authorization: Bearer $PRESETS_KEY" \\
  -d "type=email.failed"`,
        },
        more: "Answer with `200` within ten seconds. Do slow work after that.",
      },
      {
        title: "What we send",
        text: "| Event | When |\n| --- | --- |\n| `email.delivered` | The other server took the email |\n| `email.opened` | The person opened it for the first time |\n| `email.failed` | It did not arrive. `reason` says why |\n| `email.unsubscribed` | The person does not want more emails |",
      },
      {
        title: "When your server is down",
        text: "We try again for three days, less often each time. The same event can come twice, so keep the `id` of the events you have handled.",
      },
    ],
  },
  {
    id: "errors",
    group: "Reference",
    name: "Errors",
    title: "Errors",
    intro: "Every error has a code that never changes and a text for people. Use the code in your app.",
    words: "exceptions status codes",
    parts: [
      {
        title: "Catch an error",
        text: "The libraries throw an error with the same `code`.",
        sample: {
          js: `import { MailError } from "@presets/mail";

try {
  await mail.emails.send(message);
} catch (error) {
  if (error instanceof MailError && error.code === "unsubscribed") {
    await markAsUnsubscribed(message.to);
  } else {
    throw error;
  }
}`,
          python: `from presets_mail import MailError

try:
    mail.emails.send(**message)
except MailError as error:
    if error.code == "unsubscribed":
        mark_as_unsubscribed(message["to"])
    else:
        raise`,
          curl: `# --fail-with-body shows the error and stops your script.
curl --fail-with-body https://api.presets.example/v1/emails \\
  -H "Authorization: Bearer $PRESETS_KEY" \\
  -H "Content-Type: application/json" \\
  -d @email.json`,
        },
        answer: {
          title: "422 Unprocessable",
          code: `{
  "code": "unsubscribed",
  "text": "owen@presets.example does not want emails from you."
}`,
        },
      },
      {
        title: "All codes",
        text: "| Code | Status | What to do |\n| --- | --- | --- |\n| `no_key` | 401 | Send your key in the `Authorization` header |\n| `wrong_key` | 401 | The key was deleted. Make a new one |\n| `unknown_sender` | 403 | Add the domain of the sender in your dashboard |\n| `already_sent` | 409 | It is too late to stop this email |\n| `wrong_address` | 422 | Ask the person for their address again |\n| `unsubscribed` | 422 | Do not write to this person |\n| `too_fast` | 429 | Wait, then try again |\n| `our_fault` | 500 | Try again. We already know about it |",
      },
    ],
  },
  {
    id: "limits",
    group: "Reference",
    name: "Limits",
    title: "Limits",
    intro: "They keep one busy app from slowing down all others. Write to us before a big day, and we raise yours.",
    words: "rate limit quota throttle size attachments",
    parts: [
      {
        title: "How much you can send",
        text: "| | Test | Live |\n| --- | --- | --- |\n| Requests in a second | 5 | 50 |\n| People in one request | 500 | 500 |\n| Size of an email | 10 MB | 25 MB |",
      },
      {
        title: "See how much is left",
        text: "Every answer says it in its headers. `Reset` is the number of seconds until you can send at full speed again.",
        answer: {
          title: "Headers",
          code: `Mail-Limit: 50
Mail-Left: 12
Mail-Reset: 1`,
        },
      },
    ],
  },
];
