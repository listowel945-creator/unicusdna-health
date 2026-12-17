import type { PracticeNote } from "./types";
import { people } from "./people";

// Sample note for layout only. Real notes are written in the content editor.
export const practiceNotes: PracticeNote[] = [
  {
    slug: "the-question-behind-the-question",
    title: "The question behind the question",
    summary: "A routine request for a cough syrup turned into a conversation about a medicine the person had stopped taking.",
    category: "pharmacy-medication-safety",
    setting: "Community pharmacy",
    author: people.find((p) => p.id === "founder") ?? null,
    discussionOpen: true,
    publishedAt: "2026-12-15",
    keyLearning: "Ask one open question before answering the one you were asked: \"Is there anything else going on with your health at the moment?\" It takes seconds and often changes the advice.",
    body: [
      { type: "p", text: "Details in this note have been changed so that no one can be identified." },
      { type: "p", text: "Someone came in asking for something for a dry cough. While choosing a product, I asked whether they took any regular medicines. They said they used to take one for blood pressure but had stopped a few weeks ago because it made them cough." },
      { type: "h2", text: "What I did" },
      { type: "ul", items: ["Explained that some blood pressure medicines can cause a dry cough, and that this is a known side effect worth reporting.", "Advised them not to stay off the medicine without talking to their prescriber, as there are alternatives.", "Signposted them to book a review with their GP practice that week."] },
      { type: "callout", tone: "info", text: "Never stop a prescribed medicine on your own. Speak to your pharmacist, doctor or nurse first." },
    ],
  },
];
