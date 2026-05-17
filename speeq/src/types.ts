export type Level = "A1" | "A2" | "B1" | "B2";

export interface Word {
  id: number;
  russian: string;
  stressed: string;
  phonetic: string;
  meaning: string;
  tip: string;
  level: Level;
}

export type Category =
  | "countries"
  | "family"
  | "body"
  | "home"
  | "food"
  | "nature"
  | "animals"
  | "transport"
  | "city"
  | "shopping"
  | "weather"
  | "work"
  | "time"
  | "numbers"
  | "colors"
  | "clothes";

export interface CategoryMeta {
  id: Category;
  label: string;
  icon: string;
  color: string;
}

export type SessionPhase = "landing" | "onboarding" | "session" | "summary" | "learned" | "coming-soon";

export interface SessionWord extends Word {
  category: Category;
  passed: boolean | null;
  score: number | null;
  attempts: number;
}
