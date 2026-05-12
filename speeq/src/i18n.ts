const translations = {
  en: {
    appName: "Speeq",
    tagline: "Master Russian pronunciation",
    selectCategories: "Choose your interests",
    selectCategoriesHint: "Select one or more categories to begin your session",
    startSession: "Start Session",
    minOneCategory: "Select at least one category to continue",
    listen: "Listen",
    record: "Record",
    recording: "Recording…",
    stopRecording: "Stop",
    retry: "Try again",
    nextWord: "Next word",
    skip: "Skip",
    wordOf: "Word {current} of {total}",
    phonetic: "Phonetic",
    meaning: "Meaning",
    tip: "Tip",
    passed: "Well done!",
    failed: "Keep practicing",
    score: "Score",
    sessionComplete: "Session Complete",
    wordsCorrect: "{count} words correct",
    retryMissed: "Retry missed words",
    newSession: "New Session",
    learnedWords: "Learned words",
    markLearned: "Mark as learned",
    removeFromLearned: "Remove from learned",
    excludeLearned: "Exclude learned words",
    noLearnedWords: "No learned words yet",
    comingSoon: "Coming soon",
    fallbackMode: "Type what you heard yourself say",
    fallbackPlaceholder: "Type the word…",
    fallbackSubmit: "Check",
    categories: {
      countries: "Countries",
      family: "Family",
      body: "Body",
      home: "Home",
      food: "Food & Drink",
      nature: "Nature",
      animals: "Animals",
      transport: "Transport",
      city: "City",
      shopping: "Shopping",
      weather: "Weather",
      work: "Work",
      time: "Time",
      numbers: "Numbers",
      colors: "Colors",
      clothes: "Clothes",
    },
  },
};

export function t(key: string, vars?: Record<string, string | number>): string {
  const parts = key.split(".");
  let val: unknown = translations.en;
  for (const p of parts) {
    if (typeof val === "object" && val !== null && p in val) {
      val = (val as Record<string, unknown>)[p];
    } else {
      return key;
    }
  }
  let result = typeof val === "string" ? val : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      result = result.replace(`{${k}}`, String(v));
    }
  }
  return result;
}
