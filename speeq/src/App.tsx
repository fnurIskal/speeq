import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Category, SessionPhase, SessionWord, Word } from "./types";
import { languages, DEFAULT_LANGUAGE } from "./languages";
import type { LanguageCode } from "./languages";
import { CategorySelector } from "./components/CategorySelector";
import { WordCard } from "./components/WordCard";
import { SessionSummary } from "./components/SessionSummary";
import { LandingPage } from "./components/LandingPage";
import { t } from "./i18n";

const wordData: Record<Category, () => Promise<Word[]>> = {
  countries:  () => import("./data/countries.json").then((m) => m.default as Word[]),
  family:     () => import("./data/family.json").then((m) => m.default as Word[]),
  body:       () => import("./data/body.json").then((m) => m.default as Word[]),
  home:       () => import("./data/home.json").then((m) => m.default as Word[]),
  food:       () => import("./data/food.json").then((m) => m.default as Word[]),
  nature:     () => import("./data/nature.json").then((m) => m.default as Word[]),
  animals:    () => import("./data/animals.json").then((m) => m.default as Word[]),
  transport:  () => import("./data/transport.json").then((m) => m.default as Word[]),
  city:       () => import("./data/city.json").then((m) => m.default as Word[]),
  shopping:   () => import("./data/shopping.json").then((m) => m.default as Word[]),
  weather:    () => import("./data/weather.json").then((m) => m.default as Word[]),
  work:       () => import("./data/work.json").then((m) => m.default as Word[]),
  time:       () => import("./data/time.json").then((m) => m.default as Word[]),
  numbers:    () => import("./data/numbers.json").then((m) => m.default as Word[]),
  colors:     () => import("./data/colors.json").then((m) => m.default as Word[]),
  clothes:    () => import("./data/clothes.json").then((m) => m.default as Word[]),
};

const SESSION_SIZE = 10;
const LS_CATEGORIES = "speeq_categories";
const LS_LEARNED = "speeq_learned";
const LS_EXCLUDE_LEARNED = "speeq_excludeLearned";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function App() {
  const [phase, setPhase] = useState<SessionPhase>("landing");
  const [comingSoonLang, setComingSoonLang] = useState<string>("");
  const [activeLang, setActiveLang] = useState<LanguageCode>(DEFAULT_LANGUAGE);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_CATEGORIES) || "[]") as string[];
      return saved.filter((c): c is Category => c in wordData);
    } catch { return []; }
  });
  const [learnedIds, setLearnedIds] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(LS_LEARNED) || "[]"));
    } catch { return new Set(); }
  });
  const [excludeLearned, setExcludeLearned] = useState(() =>
    localStorage.getItem(LS_EXCLUDE_LEARNED) === "true"
  );
  const [sessionWords, setSessionWords] = useState<SessionWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showLearnedView, setShowLearnedView] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  useEffect(() => {
    localStorage.setItem(LS_CATEGORIES, JSON.stringify(selectedCategories));
  }, [selectedCategories]);

  useEffect(() => {
    localStorage.setItem(LS_LEARNED, JSON.stringify([...learnedIds]));
  }, [learnedIds]);

  useEffect(() => {
    localStorage.setItem(LS_EXCLUDE_LEARNED, String(excludeLearned));
  }, [excludeLearned]);

  async function buildSession(cats: Category[], missedWords?: SessionWord[]) {
    if (missedWords) {
      const refreshed = missedWords.map((w) => ({ ...w, passed: null as null, score: null as null, attempts: 0 }));
      setSessionWords(refreshed);
      setCurrentIndex(0);
      setPhase("session");
      return;
    }
    const loaded = await Promise.all(
      cats.map(async (cat) => {
        const words = await wordData[cat]();
        return words.map((w) => ({ ...w, category: cat, passed: null as null, score: null as null, attempts: 0 }));
      })
    );
    let pool = loaded.flat() as SessionWord[];
    if (excludeLearned) {
      pool = pool.filter((w) => !learnedIds.has(`${w.category}-${w.id}`));
    }
    const picked = shuffle(pool).slice(0, SESSION_SIZE);
    setSessionWords(picked);
    setCurrentIndex(0);
    setPhase("session");
  }

  function handleStart() {
    buildSession(selectedCategories);
  }

  function handleResult(passed: boolean, score: number) {
    setSessionWords((prev) =>
      prev.map((w, i) =>
        i === currentIndex ? { ...w, passed, score, attempts: w.attempts + 1 } : w
      )
    );
  }

  function handleNext() {
    if (currentIndex >= sessionWords.length - 1) {
      setPhase("summary");
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  function handleSkip() {
    setSessionWords((prev) =>
      prev.map((w, i) => (i === currentIndex ? { ...w, passed: null, score: null } : w))
    );
    if (currentIndex >= sessionWords.length - 1) {
      setPhase("summary");
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  function handleToggleLearned(wordKey: string) {
    setLearnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(wordKey)) next.delete(wordKey);
      else next.add(wordKey);
      return next;
    });
  }

  function handleRetryMissed() {
    const missed = sessionWords.filter((w) => w.passed === false);
    buildSession(selectedCategories, missed);
  }

  function handleNewSession() {
    setPhase("onboarding");
  }

  const langConfig = languages[activeLang];

  return (
    <div className="min-h-screen bg-ink-900 relative">
      {/* Grain overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-50 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-3.5 bg-ink-900/80 backdrop-blur-md border-b border-ink-600/40 transition-opacity duration-300 ${phase === "landing" || phase === "coming-soon" ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
        <div className="flex items-center gap-2 select-none">
          <span className="font-display text-xl font-bold text-cream-100">Speeq</span>
          <span className="text-sm opacity-70">🇷🇺</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowLearnedView(!showLearnedView)}
            className="font-mono text-xs text-cream-400 hover:text-gold-500 tracking-wider transition-colors px-3 py-1.5 rounded-full hover:bg-ink-700"
          >
            ★ {learnedIds.size}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="font-mono text-xs text-cream-400 hover:text-cream-100 transition-colors px-3 py-1.5 rounded-lg hover:bg-ink-700 flex items-center gap-1.5"
            >
              {langConfig.flag} <span className="hidden sm:inline">{langConfig.name}</span>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <AnimatePresence>
              {showLangMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 bg-ink-700 border border-ink-500 rounded-xl overflow-hidden shadow-xl min-w-[160px]"
                >
                  {Object.entries(languages).map(([code, lang]) => (
                    <button
                      key={code}
                      onClick={() => {
                        if (lang.available) setActiveLang(code as LanguageCode);
                        setShowLangMenu(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-4 py-3 text-left font-sans text-sm transition-colors ${
                        lang.available
                          ? "text-cream-200 hover:bg-ink-600 cursor-pointer"
                          : "text-cream-400/40 cursor-not-allowed"
                      } ${code === activeLang ? "bg-ink-600" : ""}`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                      {!lang.available && (
                        <span className="ml-auto font-mono text-xs text-cream-400/30">{t("comingSoon")}</span>
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Learned words side panel */}
      <AnimatePresence>
        {showLearnedView && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLearnedView(false)}
              className="fixed inset-0 bg-ink-900/60 z-40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 right-0 w-full max-w-sm bg-ink-800 border-l border-ink-600 z-50 overflow-y-auto"
            >
              <div className="p-6 pt-20">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-2xl text-cream-100 font-bold">{t("learnedWords")}</h2>
                  <button onClick={() => setShowLearnedView(false)} className="text-cream-400 hover:text-cream-100 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center gap-3 mb-6 p-3 bg-ink-700 rounded-xl">
                  <button
                    onClick={() => setExcludeLearned(!excludeLearned)}
                    className={`relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0 ${excludeLearned ? "bg-crimson-500" : "bg-ink-500"}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${excludeLearned ? "left-4" : "left-0.5"}`} />
                  </button>
                  <span className="font-sans text-sm text-cream-300">{t("excludeLearned")}</span>
                </div>

                {learnedIds.size === 0 ? (
                  <p className="font-sans text-cream-400 text-sm">{t("noLearnedWords")}</p>
                ) : (
                  <div className="space-y-2">
                    {[...learnedIds].map((key) => {
                      const parts = key.split("-");
                      const cat = parts[0];
                      const id = parts[1];
                      return (
                        <div key={key} className="flex items-center justify-between p-3 bg-ink-700 rounded-xl">
                          <div>
                            <span className="font-mono text-xs text-cream-400 uppercase">{cat}</span>
                            <p className="font-display text-sm text-cream-200">word #{id}</p>
                          </div>
                          <button
                            onClick={() => handleToggleLearned(key)}
                            className="text-cream-400 hover:text-crimson-400 transition-colors p-1"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className={phase === "landing" ? "" : "pt-14"}>
        <AnimatePresence mode="wait">
          {phase === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <LandingPage
                onStart={() => setPhase("onboarding")}
                onComingSoon={(lang) => { setComingSoonLang(lang); setPhase("coming-soon"); }}
              />
            </motion.div>
          )}

          {phase === "coming-soon" && (
            <motion.div
              key="coming-soon"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              style={{
                minHeight: "100vh",
                background: "#0f0f0f",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Grid */}
              <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "80px 80px", pointerEvents: "none" }} />
              {/* Orb */}
              <motion.div
                style={{ position: "absolute", width: 480, height: 480, borderRadius: "50%", background: "radial-gradient(circle, #B06EFF 0%, transparent 70%)", opacity: 0.12, filter: "blur(90px)", top: -140, right: -140, pointerEvents: "none" }}
                animate={{ scale: [1, 1.1, 1], opacity: [0.12, 0.18, 0.12] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                style={{ position: "absolute", width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, #3B9EFF 0%, transparent 70%)", opacity: 0.1, filter: "blur(80px)", bottom: -100, left: -100, pointerEvents: "none" }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.16, 0.1] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              />

              <div style={{ position: "relative", zIndex: 10, textAlign: "center", padding: "0 24px" }}>
                {/* Small label */}
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.5 }}
                  style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, letterSpacing: "0.28em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 20 }}
                >
                  {comingSoonLang}
                </motion.p>

                {/* Headline */}
                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(52px, 9vw, 80px)", fontWeight: 700, color: "#ffffff", letterSpacing: "-0.02em", lineHeight: 1.05, marginBottom: 20 }}
                >
                  Coming Soon.
                </motion.h1>

                {/* Sub */}
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.32, duration: 0.5 }}
                  style={{ fontSize: 16, color: "rgba(255,255,255,0.4)", lineHeight: 1.7, maxWidth: 360, margin: "0 auto 40px" }}
                >
                  We're working hard to bring {comingSoonLang} pronunciation training to Speeq. Stay tuned!
                </motion.p>

                {/* Back button */}
                <motion.button
                  initial={{ opacity: 0, scale: 0.93 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.44, duration: 0.4 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setPhase("landing")}
                  style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 50, padding: "13px 32px", fontSize: 14, fontWeight: 600, cursor: "pointer", letterSpacing: "-0.01em", fontFamily: "'Syne', system-ui, sans-serif" }}
                >
                  ← Back to languages
                </motion.button>
              </div>
            </motion.div>
          )}

          {phase === "onboarding" && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CategorySelector
                selected={selectedCategories}
                onChange={setSelectedCategories}
                onStart={handleStart}
              />
            </motion.div>
          )}

          {phase === "session" && sessionWords.length > 0 && (
            <motion.div
              key="session"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative px-6 py-8 flex flex-col items-center overflow-hidden min-h-[calc(100vh-3.5rem)]"
              style={{ background: "#0f0f0f" }}
            >
              {/* Dark grid */}
              <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "60px 60px", opacity: 0.6 }} />
              {/* Ambient orbs */}
              <div className="absolute pointer-events-none" style={{ width: 360, height: 360, top: -100, right: -100, borderRadius: "50%", background: "radial-gradient(circle, #3B9EFF 0%, transparent 70%)", opacity: 0.08, filter: "blur(80px)" }} />
              <div className="absolute pointer-events-none" style={{ width: 280, height: 280, bottom: -60, left: -60, borderRadius: "50%", background: "radial-gradient(circle, #FF5CB8 0%, transparent 70%)", opacity: 0.08, filter: "blur(70px)" }} />
              <AnimatePresence mode="wait">
                <WordCard
                  key={`${sessionWords[currentIndex].category}-${sessionWords[currentIndex].id}`}
                  word={sessionWords[currentIndex]}
                  index={currentIndex}
                  total={sessionWords.length}
                  languageCode={langConfig.code}
                  learnedIds={learnedIds}
                  onResult={handleResult}
                  onNext={handleNext}
                  onSkip={handleSkip}
                  onToggleLearned={handleToggleLearned}
                />
              </AnimatePresence>
            </motion.div>
          )}

          {phase === "summary" && (
            <motion.div
              key="summary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <SessionSummary
                words={sessionWords}
                onRetryMissed={handleRetryMissed}
                onNewSession={handleNewSession}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
