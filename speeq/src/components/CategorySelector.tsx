import { motion } from "framer-motion";
import type { Category, CategoryMeta } from "../types";
import { t } from "../i18n";

interface FeaturedMeta extends CategoryMeta {
  description: string;
  examples: string;
}

const FEATURED: FeaturedMeta[] = [
  {
    id: "countries",
    label: t("categories.countries"),
    icon: "🌍",
    color: "",
    description: "Explore world capitals & nations",
    examples: "Россия, Америка, Германия",
  },
  {
    id: "food",
    label: t("categories.food"),
    icon: "🍽️",
    color: "",
    description: "Dining, cooking & ingredients",
    examples: "хлеб, молоко, курица",
  },
  {
    id: "body",
    label: t("categories.body"),
    icon: "🫀",
    color: "",
    description: "Human anatomy & body parts",
    examples: "голова, глаз, язык",
  },
];

const FEATURED_IDS = new Set<string>(FEATURED.map((f) => f.id));

const CHIPS: CategoryMeta[] = ([
  { id: "family",    label: t("categories.family"),    icon: "👨‍👩‍👧", color: "" },
  { id: "home",      label: t("categories.home"),      icon: "🏠",   color: "" },
  { id: "nature",    label: t("categories.nature"),    icon: "🌿",   color: "" },
  { id: "animals",   label: t("categories.animals"),   icon: "🐾",   color: "" },
  { id: "transport", label: t("categories.transport"), icon: "🚌",   color: "" },
  { id: "city",      label: t("categories.city"),      icon: "🏙️",  color: "" },
  { id: "shopping",  label: t("categories.shopping"),  icon: "🛍️",  color: "" },
  { id: "weather",   label: t("categories.weather"),   icon: "⛅",   color: "" },
  { id: "work",      label: t("categories.work"),      icon: "💼",   color: "" },
  { id: "time",      label: t("categories.time"),      icon: "🕐",   color: "" },
  { id: "numbers",   label: t("categories.numbers"),   icon: "🔢",   color: "" },
  { id: "colors",    label: t("categories.colors"),    icon: "🎨",   color: "" },
  { id: "clothes",   label: t("categories.clothes"),   icon: "👕",   color: "" },
] as CategoryMeta[]).filter((c) => !FEATURED_IDS.has(c.id));

interface Props {
  selected: Category[];
  onChange: (cats: Category[]) => void;
  onStart: () => void;
}

export function CategorySelector({ selected, onChange, onStart }: Props) {
  const toggle = (id: Category) =>
    onChange(selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id]);

  return (
    <div className="relative flex flex-col items-center min-h-[calc(100vh-4rem)] px-6 py-12 pb-28 overflow-hidden">

      {/* Background textures */}
      <div className="absolute inset-0 bg-grid opacity-[0.18] pointer-events-none" />
      <div className="absolute -top-28 -left-28 w-96 h-96 rounded-full bg-gold-400 opacity-25 blur-[90px] pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-crimson-400 opacity-15 blur-[70px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col items-center">

        {/* Social proof pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex items-center gap-2.5 mb-10 bg-[#ecdfd0] border border-[#c8b59a] rounded-full px-4 py-2 shadow-sm"
        >
          <div className="flex -space-x-1.5">
            {["🇷🇺", "🎓", "💬", "⭐"].map((emoji, i) => (
              <div
                key={i}
                className="w-6 h-6 rounded-full bg-[#ddd0b8] border border-[#c8b59a] flex items-center justify-center text-[11px]"
              >
                {emoji}
              </div>
            ))}
          </div>
          <span className="font-sans text-xs text-cream-300 font-medium">20,000+ words to master</span>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="text-center mb-10 relative"
        >
          <svg className="absolute -top-6 -left-8 md:-left-14 w-8 h-8 text-gold-500 opacity-75" viewBox="0 0 32 32">
            <path d="M16 3l2.6 9.4L28 16l-9.4 2.6L16 28l-2.6-9.4L4 16l9.4-2.6z" fill="currentColor" />
          </svg>
          <svg className="absolute -top-3 -right-6 md:-right-12 w-5 h-5 text-crimson-400 opacity-55" viewBox="0 0 24 24">
            <path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="currentColor" />
          </svg>
          <svg className="absolute -bottom-2 -right-4 md:-right-8 w-4 h-4 text-gold-400 opacity-50" viewBox="0 0 24 24">
            <path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="currentColor" />
          </svg>

          <p className="font-mono text-crimson-500 text-[10px] tracking-[0.32em] uppercase mb-4">
            Russian Pronunciation
          </p>
          <h1 className="font-display text-5xl md:text-[3.75rem] text-cream-100 font-bold leading-[1.07] mb-5">
            Speak Russian,<br />
            <span className="italic text-crimson-500">naturally.</span>
          </h1>
          <p className="font-sans text-cream-300 text-sm max-w-xs mx-auto leading-relaxed">
            Pick topics you love. Hear native pronunciation,<br className="hidden sm:block" />
            record yourself, get instant feedback.
          </p>
        </motion.div>

        {/* Section label */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28 }}
          className="self-start font-mono text-[10px] tracking-[0.22em] uppercase text-cream-400 mb-3"
        >
          Popular topics
        </motion.p>

        {/* Featured cards */}
        <div className="flex flex-row gap-3 w-full mb-6">
          {FEATURED.map((cat, i) => {
            const isSelected = selected.includes(cat.id);
            return (
              <motion.button
                key={cat.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.32 + i * 0.07, duration: 0.35 }}
                onClick={() => toggle(cat.id)}
                className={`
                  relative flex flex-col items-start gap-2 flex-1 px-4 py-4 rounded-2xl border-2
                  transition-all duration-200 cursor-pointer text-left
                  bg-[#ecdfd0]
                  ${isSelected
                    ? "border-crimson-500 ring-2 ring-crimson-500/20 ring-offset-2 ring-offset-[#f5ede0] shadow-[0_10px_28px_rgba(184,90,50,0.18)]"
                    : "border-[#c8b59a] hover:border-crimson-400/70 hover:shadow-md"
                  }
                `}
                style={{ minHeight: "120px" }}
              >
                {/* Popular badge */}
                <span className="font-mono text-[9px] tracking-widest uppercase bg-gold-400/30 text-gold-600 border border-gold-400/50 rounded-full px-2 py-0.5 self-start">
                  Popular
                </span>

                {/* Icon */}
                <span className="text-3xl leading-none select-none">{cat.icon}</span>

                {/* Text */}
                <div className="flex flex-col gap-0.5 min-w-0 w-full">
                  <span className="font-display text-sm text-cream-100 font-bold leading-none">{cat.label}</span>
                  <span className="font-sans text-[11px] text-cream-300 leading-snug">{cat.description}</span>
                  <span className="font-mono text-[9px] text-cream-400 truncate w-full">{cat.examples}</span>
                </div>

                {/* Check */}
                {isSelected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="absolute bottom-3 right-3 w-5 h-5 bg-crimson-500 rounded-full flex items-center justify-center"
                  >
                    <svg className="w-2.5 h-2.5 text-[#f5ede0]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Section label */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="self-start font-mono text-[10px] tracking-[0.22em] uppercase text-cream-400 mb-3"
        >
          More topics
        </motion.p>

        {/* Chip row */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap gap-2 w-full"
        >
          {CHIPS.map((cat) => {
            const isSelected = selected.includes(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => toggle(cat.id)}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2
                  font-sans text-xs font-medium transition-all duration-150 cursor-pointer
                  bg-[#ecdfd0]
                  ${isSelected
                    ? "border-crimson-500 text-cream-100 shadow-[0_2px_10px_rgba(184,90,50,0.2)]"
                    : "border-[#c8b59a] text-cream-300 hover:border-crimson-400/60 hover:text-cream-200"
                  }
                `}
              >
                <span className="text-base leading-none">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </motion.div>

      </div>

      {/* Fixed bottom bar with Start Session */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-ink-900/90 backdrop-blur-md border-t border-ink-700 px-6 py-4 flex items-center justify-between">
        <span className="font-mono text-[11px] text-cream-400">
          {selected.length === 0
            ? t("minOneCategory")
            : `${selected.length} ${selected.length === 1 ? "topic" : "topics"} selected`
          }
        </span>
        <button
          onClick={onStart}
          disabled={selected.length === 0}
          className={`
            px-8 py-3 rounded-full font-sans font-bold text-sm tracking-wide
            transition-all duration-200
            ${selected.length > 0
              ? "bg-cream-100 text-ink-900 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(30,18,8,0.22)] active:translate-y-0"
              : "bg-ink-600 text-cream-400 cursor-not-allowed opacity-55"
            }
          `}
        >
          {t("startSession")} →
        </button>
      </div>
    </div>
  );
}
