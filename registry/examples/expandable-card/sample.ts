import { photos } from "@/registry/examples/cover-flow/photos";

// Sample stories. Replace them with yours.
export const stories = [
  {
    title: "How we made builds three times faster",
    note: "Engineering, 4 minutes",
    src: photos.dune(1408, 792),
    alt: "Red sand dunes under a clear evening sky",
    text: [
      "In January, a build of our own app took two minutes. That does not sound like much. But we build about 300 times a day, and somebody waits for every single one.",
      "So Lena Hoff wrote down what each build does, second by second. More than half of the time went into one step: every build downloaded the same 900 packages again.",
      "Now the packages stay on the machine that builds. A build first looks at what has changed since the last one, and only gets what is new.",
      "The first version was fast and wrong. It kept an old copy of one package, and one release went out with old code. Now every package is checked before it is used again.",
      "A build takes 40 seconds today. That is more than six hours a day that nobody spends waiting for us.",
    ],
  },
  {
    title: "The night the database was full",
    note: "Incident, 6 minutes",
    src: photos.aurora(1408, 792),
    alt: "Green northern lights over snowy mountains and still water",
    text: [
      "At 2:14 in the morning, new sign-ups stopped. Everything else still worked, so the first alert only came eleven minutes later.",
      "The disk of one database had no space left. It was full of old logs that should have been deleted after thirty days. The job that deletes them had failed since November, and nobody had seen it.",
      "Owen Adams made room by hand, and at 2:51 people could sign up again. No data was lost. In those 37 minutes, 64 people saw an error page, and we wrote to all of them.",
      "Two things are different now. A job that fails twice sends a message to a person. And the disk warns us at 70 percent, not when it is full.",
    ],
  },
  {
    title: "What 10,000 agent runs taught us",
    note: "Agents, 3 minutes",
    src: photos.forest(1408, 792),
    alt: "Sunlight that falls through mist between tall trees",
    text: [
      "We read the logs of ten thousand runs. The most common reason to fail was not a hard task. It was a task with a missing detail.",
      "An agent that asks one question at the start finishes far more often than one that guesses. So now it asks, and it waits for your answer.",
      "The second lesson: small steps. Runs that change up to five files are almost always merged. Above twenty files, a person often starts again by hand.",
    ],
  },
  {
    title: "Small pull requests, quick reviews",
    note: "Team, 5 minutes",
    src: photos.coast(1408, 792),
    alt: "Steep green cliffs beside a beach and a turquoise sea",
    text: [
      "Write the description first. If it needs the word “and” twice, it is probably two pull requests, and both will be read sooner.",
      "Then keep the cleaning apart from the change. A reviewer who has to find three new lines between 400 moved ones will find two of them.",
      "After a month, half of our reviews were done within the hour. Nobody works faster than before. There is just less to read at once.",
    ],
  },
];
