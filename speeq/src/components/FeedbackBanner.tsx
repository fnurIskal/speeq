import { motion } from "framer-motion";

interface Props {
  passed: boolean;
  score: number;
  tip: string | null;
}

export function FeedbackBanner({ passed, score, tip }: Props) {
  const pct = Math.round(score * 100);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="w-full rounded-2xl p-4 border"
      style={{
        background: passed ? "#f0faf4" : "#fdf4f2",
        borderColor: passed ? "#a8d8b8" : "#e8b4a4",
      }}
    >
      <div className="flex items-center gap-3 mb-2">
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
          style={{
            background: passed ? "#d4f0e0" : "#fde0d8",
            color: passed ? "#2d7a4e" : "#b0432a",
          }}
        >
          {passed ? "✓" : "✗"}
        </span>
        <div>
          <p
            className="font-sans font-semibold text-sm"
            style={{ color: passed ? "#2d7a4e" : "#b0432a" }}
          >
            {passed ? "Well done!" : "Keep practicing"}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <div
              className="w-24 h-1.5 rounded-full overflow-hidden"
              style={{ background: passed ? "#c8e8d4" : "#f0ccc0" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: passed ? "#3d9e60" : "#c06b50" }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.6, delay: 0.1 }}
              />
            </div>
            <span className="font-mono text-xs" style={{ color: "#9a8f85" }}>
              {pct}%
            </span>
          </div>
        </div>
      </div>
      {tip && (
        <p
          className="font-sans text-xs leading-relaxed border-l-2 pl-3 mt-1"
          style={{ color: "#7a6040", borderColor: "#f0c060" }}
        >
          {tip}
        </p>
      )}
    </motion.div>
  );
}
