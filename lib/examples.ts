import type { TranscriptLine } from "@/components/AnnotatedTranscript";

/** Scripted example calls used on the landing and how-it-works pages. They are labelled as examples. */
export const DIGITAL_ARREST_EXAMPLE: TranscriptLine[] = [
  {
    time: "00:04",
    speaker: "CALLER",
    text: "This is Inspector Sharma, Mumbai Cyber Crime Branch. A parcel in your name was seized with drugs.",
    marks: [
      { phrase: "Inspector Sharma, Mumbai Cyber Crime Branch", tactic: "authority_impersonation" },
      { phrase: "seized with drugs", tactic: "threat_arrest_legal" },
    ],
  },
  {
    time: "00:14",
    speaker: "CALLER",
    text: "You are under digital arrest. Do not disconnect this call.",
    marks: [{ phrase: "under digital arrest", tactic: "threat_arrest_legal" }],
  },
  {
    time: "00:21",
    speaker: "CALLER",
    text: "Do not tell your family. If you do, police will come to your house.",
    marks: [{ phrase: "Do not tell your family", tactic: "secrecy_isolation" }],
  },
  {
    time: "00:30",
    speaker: "YOU",
    text: "Please, I am very scared. What should I do?",
  },
  {
    time: "00:38",
    speaker: "CALLER",
    text: "Transfer two lakh forty thousand rupees to the RBI verification account. You have ten minutes.",
    marks: [
      { phrase: "Transfer two lakh forty thousand rupees", tactic: "money_transfer_request" },
      { phrase: "You have ten minutes", tactic: "urgency_deadline" },
    ],
  },
];

export const CLONED_SON_EXAMPLE: TranscriptLine[] = [
  {
    time: "00:03",
    speaker: "VOICE LIKE YOUR SON",
    text: "Papa, I had an accident. I am in big trouble.",
    marks: [{ phrase: "I had an accident", tactic: "emotional_family_emergency" }],
  },
  {
    time: "00:11",
    speaker: "VOICE LIKE YOUR SON",
    text: "Send fifty thousand rupees to this number right now. Please do not tell Mummy.",
    marks: [
      { phrase: "Send fifty thousand rupees", tactic: "money_transfer_request" },
      { phrase: "right now", tactic: "urgency_deadline" },
      { phrase: "do not tell Mummy", tactic: "secrecy_isolation" },
    ],
  },
];

export const NORMAL_CALL_EXAMPLE: TranscriptLine[] = [
  { time: "00:02", speaker: "ASHA", text: "Are we still on for dinner on Saturday?" },
  { time: "00:07", speaker: "RAVI", text: "Yes. Seven thirty at the new South Indian place near the metro?" },
];
