export interface LanguageConfig {
  name: string;
  nativeName: string;
  code: string;
  flag: string;
  available: boolean;
}

export const languages: Record<string, LanguageConfig> = {
  ru: { name: "Russian", nativeName: "Русский", code: "ru-RU", flag: "🇷🇺", available: true },
  es: { name: "Spanish", nativeName: "Español", code: "es-ES", flag: "🇪🇸", available: false },
  ja: { name: "Japanese", nativeName: "日本語", code: "ja-JP", flag: "🇯🇵", available: false },
  de: { name: "German", nativeName: "Deutsch", code: "de-DE", flag: "🇩🇪", available: false },
};

export type LanguageCode = keyof typeof languages;
export const DEFAULT_LANGUAGE: LanguageCode = "ru";
