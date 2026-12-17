// Content types. In Stage 3 these map one-to-one onto Sanity document schemas,
// so pages built against them will not need to change when the CMS is connected.

export type CategorySlug =
  | "general-medicine"
  | "pharmacy-medication-safety"
  | "infectious-diseases"
  | "cardiovascular-health"
  | "diabetes-metabolic-health"
  | "mental-health"
  | "sexual-reproductive-health"
  | "maternal-child-health"
  | "nutrition"
  | "fitness-lifestyle"
  | "preventive-healthcare"
  | "public-health";

export interface Category {
  slug: CategorySlug;
  name: string;
  blurb: string;
  /** Lucide icon name, resolved in components/CategoryIcon */
  icon: string;
  /** Tailwind classes for the soft tint used on cards and chips */
  tint: string;
}

export interface Person {
  id: string;
  name: string;
  credentials: string;
  role: string;
  registration?: string;
  bio: string;
  photoUrl?: string | null;
  canReview?: boolean;
  featured?: boolean;
  placeholder?: boolean;
}

export interface ImageRef {
  url: string;
  alt: string;
}

export interface Reference {
  label: string;
  url: string;
}

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "callout"; tone: "warning" | "info"; text: string };

export interface ReviewInfo {
  /** null until a named clinical reviewer signs it off */
  reviewer: Person | null;
  reviewedAt: string | null;
  nextReviewDue: string | null;
}

export interface Article {
  slug: string;
  title: string;
  summary: string;
  category: CategorySlug;
  tags: string[];
  author: Person | null;
  image?: ImageRef | null;
  publishedAt: string;
  readMinutes: number;
  featured?: boolean;
  trending?: boolean;
  body: Block[];
  references: Reference[];
  review: ReviewInfo;
}

export interface Video {
  slug: string;
  title: string;
  summary: string;
  category: CategorySlug;
  /** YouTube video id. null = placeholder until the real video is uploaded */
  youtubeId: string | null;
  durationSeconds: number;
  publishedAt: string;
}

export type Verdict = "myth" | "fact" | "partly-true";

export interface Myth {
  slug: string;
  claim: string;
  verdict: Verdict;
  explanation: string;
  category: CategorySlug;
  references: Reference[];
}

export interface MedicineGuide {
  slug: string;
  name: string;
  alsoKnownAs: string;
  usedFor: string;
  howToTake: string[];
  sideEffects: string[];
  seekHelp: string[];
  cautions: string[];
  references: Reference[];
  review: ReviewInfo;
  author?: Person | null;
}

export interface QAndA {
  slug: string;
  question: string;
  askedBy: string;
  answer: string[];
  category: CategorySlug;
  answeredBy: Person | null;
}

export interface PracticeNote {
  slug: string;
  title: string;
  summary: string;
  category: CategorySlug;
  setting: string | null;
  body: Block[];
  keyLearning: string;
  author: Person | null;
  discussionOpen: boolean;
  publishedAt: string;
}
