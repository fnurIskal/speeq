# Echoo — Pronunciation Practice App

## What This App Does
A web-based pronunciation practice app. The user selects interest categories, gets 10 Russian words at a time, listens to the correct pronunciation, records themselves saying the word, and receives feedback on their pronunciation. Designed to scale to other languages later.

## Tech Stack
- **Frontend:** React + Vite + Tailwind CSS
- **Language:** TypeScript
- **TTS:** Web Speech API (`SpeechSynthesis`) with `ru-RU` voice — free, no API key
- **STT:** Web Speech API (`SpeechRecognition`) with `ru-RU` — free, no API key
- **Pronunciation comparison:** Phonetic fuzzy matching (see logic below)
- **Data:** Static JSON files per category, no database
- **Hosting target:** Vercel (free tier)

## Project Structure
```
speeq/
├── public/
├── src/
│   ├── components/
│   │   ├── CategorySelector.tsx
│   │   ├── WordCard.tsx
│   │   ├── RecordButton.tsx
│   │   ├── FeedbackBanner.tsx
│   │   └── SessionSummary.tsx
│   ├── data/
│   │   ├── sports.json
│   │   ├── music.json
│   │   ├── art.json
│   │   ├── technology.json
│   │   ├── travel.json
│   │   └── food.json
│   ├── utils/
│   │   └── pronunciationCheck.ts
│   ├── App.tsx
│   └── main.tsx
├── CLAUDE.md
└── vite.config.ts
```

## Word Data Format
Each JSON file contains an array of word objects:
```json
[
  {
    "id": 1,
    "russian": "футбол",
    "stressed": "футбо́л",
    "phonetic": "foot-BOL",
    "meaning": "football / soccer",
    "tip": "Stress is on the second syllable. The о sounds like 'o' in 'bore'."
  }
]
```
Each category file has **50 words** total. The app shows **10 at a time** by default.

## Core User Flow
1. **Onboarding:** User picks one or more interest categories (multi-select, not single)
2. **Session:** App picks 10 random words from selected categories
3. **Per word:**
   - Show Russian word with stress marks
   - Show phonetic guide and meaning
   - Play TTS audio automatically on load (ru-RU voice)
   - User presses record → speaks → presses stop
   - App analyses pronunciation → shows feedback
   - User can retry or go to next word
4. **Progress:** After 10 words, show session summary (score, missed words, retry missed)
5. **Returning users:** Categories saved in localStorage — skip onboarding

## Pronunciation Check Logic (`pronunciationCheck.ts`)
Use Web Speech API for recognition. For comparison:
- Normalize both strings: lowercase, remove stress marks (á→a, ó→o etc.)
- Apply Russian vowel reduction rules before comparing:
  - Unstressed о → а
  - Unstressed е → и
- Use Levenshtein distance on the normalized strings
- Score = 1 - (distance / maxLength)
- **Pass threshold: 0.75** (75% similarity)
- Return: `{ passed: boolean, score: number, tip: string | null }`
- If score < 0.75, return the word's `tip` field as feedback

Text input fallback for Firefox/Safari (same comparison algorithm, user types what they heard themselves say — honest self-assessment mode).

## Multi-language Architecture (important — build with this in mind)
The app must be structured so adding a new language later requires minimal changes:
- A `languages` config object defines available languages:
```ts
const languages = {
  ru: { name: "Russian", code: "ru-RU", flag: "🇷🇺" },
  // es, ja, de etc. added later
}
```
- All word data, TTS, and STT use the active language code
- UI strings should go through a simple `t()` translation helper from day one
- Language selector in the header (currently only Russian — others show "coming soon")

## Category Selection Rules
- User can select **multiple categories** at once
- Minimum 1 category required to start
- Word pool = combined words from all selected categories
- Each session draws 10 random words from the pool (no repeats within a session)
- Sessions saved words should persist so user can track learned words (localStorage)

## Learned Words Feature
- After a user passes a word, it can be marked as "learned"
- Learned words shown in a separate tab/view
- User can remove words from learned list
- Learned words are excluded from future sessions by default (toggle option)


## What NOT to Build in MVP
- User accounts or login
- Backend server (everything client-side)
- Payment or subscription logic
- Other languages (architecture ready, but UI shows "coming soon")
- Gamification or streaks (can add later)

## Environment
No API keys needed for MVP. Everything runs in the browser.
If Hugging Face pronunciation API is added later, token goes in `.env` as `VITE_HF_TOKEN`.

## Running the App
```bash
npm install
npm run dev
```

## Deployment
```bash
npm install -g vercel
vercel --prod
```