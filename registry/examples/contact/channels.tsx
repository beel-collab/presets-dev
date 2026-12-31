import { type ContactChannel, ContactChannels } from "@/components/presets/contact-channels";

const channels: ContactChannel[] = [
  {
    title: "Write to us",
    text: "For everything that can wait until tomorrow. Paige or Sam reads every email.",
    icon: <Icon path="M3 6h18v13H3zM3.5 7l8.5 6.5L20.5 7" />,
    href: "mailto:hello@presets.example",
    label: "hello@presets.example",
    note: "Answer within one working day",
  },
  {
    title: "Chat with an agent",
    text: "Quick questions about builds, plans and bills. It brings in a person when you ask.",
    icon: <Icon path="M12 4.5c4.7 0 8.5 3 8.500 6.900s-3.800 6.900-8.500 6.900c-.8 0-1.600-.1-2.300-.3L5.200 20l.8-3.600c-1.600-1.200-2.500-3-2.500-5 0-3.900 3.800-6.900 8.500-6.900Z" />,
    href: "#chat",
    label: "Open the chat",
    note: "Answer in about a minute",
  },
  {
    title: "Call us",
    text: "When something is down, or when you would like to talk before you buy.",
    icon: <Icon path="M5 4h4l1.500 4.500L8 10.500a12 12 0 0 0 5.500 5.500l2-2.500L20 15v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4Z" />,
    href: "tel:+4721555010",
    label: "+47 21 55 50 10",
    note: "Weekdays, 9:00 to 17:00",
  },
];

export default function ContactWithChannels() {
  return <ContactChannels id="contact-channels" title="Three ways to reach a person" text="Take the one that fits. They all end with somebody who can help." channels={channels} />;
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
