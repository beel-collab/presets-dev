"use client";

import { useToday } from "@/components/presets/calendar";
import { addDays, isDate } from "@/components/presets/calendar-dates";
import { DatePicker } from "@/components/presets/date-picker";
import { Input } from "@/components/presets/input";
import { NumberField } from "@/components/presets/number-field";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Question } from "@/components/presets/step-form-question";
import type { FormStep, StepFieldsProps } from "@/components/presets/step-form-types";
import { Textarea } from "@/components/presets/textarea";

// Sample content: the questions of a company that gives trainings.
type Answers = {
  topic: string;
  wish: string;
  day: string;
  people: number | null;
  format: string;
  notes: string;
  name: string;
  email: string;
  phone: string;
};

export const noAnswers: Answers = { topic: "", wish: "", day: "", people: null, format: "", notes: "", name: "", email: "", phone: "" };

const formats: Record<string, { title: string; description: string; price: number }> = {
  short: { title: "Half a day online", description: "Three hours, with one task to do on your own.", price: 60 },
  long: { title: "A whole day online", description: "Six hours in small groups, on a sample project.", price: 110 },
  visit: { title: "A day at your office", description: "We come to you and work on your own project.", price: 190 },
};
/** The first day people can choose, counted from today. */
const daysAhead = 3;
const groupSize = { min: 4, max: 30 };
const topics = ["First steps", "AI agents", "Security", "Other"];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const writeDay = (day: string) => new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(day));

export const steps: FormStep<Answers>[] = [
  {
    title: "Topic",
    heading: "What do you want to learn?",
    Fields: TopicFields,
    isDone: ({ topic, wish, day, people }, today) =>
      topics.includes(topic) &&
      (topic !== "Other" || wish !== "") &&
      isDate(day) &&
      (!today || day >= addDays(today, daysAhead)) &&
      people !== null &&
      people >= groupSize.min &&
      people <= groupSize.max,
    summary: ({ topic, people }) => `${topic}, ${people} people`,
    lines: ({ topic, wish, day, people }) => [
      { name: "topic", label: "Topic", value: topic },
      topic === "Other" && { name: "wish", label: "Your topic", value: wish },
      { name: "day", label: "Day", value: isDate(day) ? writeDay(day) : "" },
      { name: "people", label: "People", value: people ? `${people}` : "" },
    ],
  },
  {
    title: "Format",
    heading: "How do you want to learn?",
    Fields: FormatFields,
    isDone: ({ format }) => format in formats,
    summary: ({ format }) => formats[format]?.title,
    lines: ({ format, people, notes }) => [
      { name: "format", label: "Format", value: format in formats ? `${formats[format].title}, ${money.format(formats[format].price * (people ?? 1))} for everyone` : "" },
      { name: "notes", label: "Good to know", value: notes || "Nothing" },
    ],
  },
  {
    title: "You",
    heading: "How can we reach you?",
    Fields: ContactFields,
    isDone: ({ name, email }) => name !== "" && /^[^\s@]+@[^\s@]+$/.test(email),
    summary: ({ name }) => name,
    lines: ({ name, email, phone }) => [
      { name: "name", label: "Name", value: name },
      { name: "email", label: "Email", value: email },
      { name: "phone", label: "Phone", value: phone || "Not given" },
    ],
  },
];

function TopicFields({ answers: { topic, wish, day, people }, set }: StepFieldsProps<Answers>) {
  const today = useToday();
  return (
    <>
      <Question name="topic" label="Topic" missing="Choose what comes closest.">
        <RadioCards value={topic} onValueChange={(value) => set({ topic: value })} required className="grid-cols-2">
          {topics.map((name) => (
            <RadioCard key={name} value={name} title={name} className="p-3" />
          ))}
        </RadioCards>
      </Question>
      {topic === "Other" && (
        <Question name="wish" label="Your topic" hint="A few words are enough." missing="Enter what you want to learn.">
          <Input value={wish} onValueChange={(value) => set({ wish: value })} required />
        </Question>
      )}
      <div className="grid w-full gap-x-3 gap-y-6 @md:grid-cols-2">
        <Question name="day" label="Day" missing="Choose a day.">
          <DatePicker value={day || null} onValueChange={(value) => set({ day: value ?? "" })} min={today && addDays(today, daysAhead)} required />
        </Question>
        <Question name="people" label="People" hint={`Between ${groupSize.min} and ${groupSize.max}.`} missing="Enter how many people come.">
          <NumberField
            value={people}
            onValueChange={(value) => set({ people: value })}
            {...groupSize}
            placeholder={String(groupSize.min)}
            required
            // The field shows the lowest number before people choose one, so there is nothing to take away.
            className={people === null ? "[&_button:first-of-type]:pointer-events-none [&_button:first-of-type]:opacity-50" : undefined}
          />
        </Question>
      </div>
    </>
  );
}

function FormatFields({ answers: { format, notes }, set }: StepFieldsProps<Answers>) {
  return (
    <>
      <Question name="format" label="Format" missing="Choose a format. You can still change it later.">
        <RadioCards value={format} onValueChange={(value) => set({ format: value })} required>
          {Object.entries(formats).map(([id, { price, ...text }]) => (
            <RadioCard key={id} value={id} aside={`${money.format(price)} each`} {...text} />
          ))}
        </RadioCards>
      </Question>
      <Question name="notes" label="Good to know" optional>
        <Textarea value={notes} onChange={(event) => set({ notes: event.target.value })} placeholder="Two people are new to GitHub" className="min-h-20" />
      </Question>
    </>
  );
}

function ContactFields({ answers: { name, email, phone }, set }: StepFieldsProps<Answers>) {
  return (
    <>
      <Question name="name" label="Name" missing="Enter your name.">
        <Input value={name} onValueChange={(value) => set({ name: value })} autoComplete="name" required />
      </Question>
      <Question name="email" label="Email" missing="Enter your email. We answer there.">
        <Input type="email" value={email} onValueChange={(value) => set({ email: value })} autoComplete="email" required />
      </Question>
      <Question name="phone" label="Phone" optional hint="Only for questions on the day itself.">
        <Input type="tel" value={phone} onValueChange={(value) => set({ phone: value })} autoComplete="tel" />
      </Question>
    </>
  );
}
