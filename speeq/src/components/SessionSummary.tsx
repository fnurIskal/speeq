import { motion } from "framer-motion";
import type { SessionWord } from "../types";
import { t } from "../i18n";

interface Props {
  words: SessionWord[];
  onRetryMissed: () => void;
  onNewSession: () => void;
}

export function SessionSummary({ words, onRetryMissed, onNewSession }: Props) {
  const passed = words.filter((w) => w.passed === true);
  const failed = words.filter((w) => w.passed === false);
  const skipped = words.filter((w) => w.passed === null);
  const pct = words.length > 0 ? Math.round((passed.length / words.length) * 100) : 0;

  const grades = [
    { min: 90, label: "Excellent", color: "text-emerald-400", icon: "🏆" },
    { min: 70, label: "Good", color: "text-gold-400", icon: "⭐" },
    { min: 50, label: "Fair", color: "text-amber-400", icon: "📈" },
    { min: 0, label: "Keep going", color: "text-crimson-400", icon: "💪" },
  ];
  const grade = grades.find((g) => pct >= g.min)!;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl"
      >
        {/* Score ring */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            className="inline-flex flex-col items-center justify-center w-36 h-36 rounded-full border-4 border-crimson-500/40 bg-ink-800 mb-6 relative"
          >
            <span className="text-4xl mb-0.5">{grade.icon}</span>
            <span className="font-display text-3xl text-cream-100 font-bold">{pct}%</span>
          </motion.div>

          <h1 className="font-display text-4xl text-cream-100 font-bold mb-1">
            {t("sessionComplete")}
          </h1>
          <p className={`font-sans text-lg font-semibold ${grade.color}`}>{grade.label}</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: "Correct", count: passed.length, color: "text-emerald-400", border: "border-emerald-500/30" },
            { label: "Missed", count: failed.length, color: "text-crimson-400", border: "border-crimson-500/30" },
            { label: "Skipped", count: skipped.length, color: "text-cream-400", border: "border-ink-500" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              className={`bg-ink-800 border ${s.border} rounded-xl p-4 text-center`}
            >
              <p className={`font-display text-3xl font-bold ${s.color}`}>{s.count}</p>
              <p className="font-mono text-xs text-cream-400 uppercase tracking-wider mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Missed words list */}
        {failed.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-ink-800 border border-ink-600 rounded-xl p-5 mb-6"
          >
            <p className="font-mono text-xs text-cream-400 uppercase tracking-widest mb-3">
              Words to review
            </p>
            <div className="space-y-2">
              {failed.map((w) => (
                <div key={`${w.category}-${w.id}`} className="flex items-center justify-between">
                  <span className="font-display text-xl text-cream-100">{w.stressed}</span>
                  <span className="font-sans text-xs text-cream-400">{w.meaning}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col gap-3"
        >
          {failed.length > 0 && (
            <button
              onClick={onRetryMissed}
              className="w-full py-4 rounded-xl bg-crimson-500 font-sans font-semibold text-cream-100 hover:bg-crimson-400 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(196,18,48,0.4)] transition-all duration-200"
            >
              {t("retryMissed")} ({failed.length})
            </button>
          )}
          <button
            onClick={onNewSession}
            className="w-full py-4 rounded-xl border border-ink-500 font-sans font-semibold text-cream-300 hover:border-cream-300/40 hover:text-cream-100 transition-all"
          >
            {t("newSession")}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
