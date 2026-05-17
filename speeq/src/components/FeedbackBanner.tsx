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
      style={{
        width: "100%",
        borderRadius: 18,
        padding: 16,
        border: `1px solid ${passed ? "rgba(0,223,138,0.25)" : "rgba(255,92,184,0.25)"}`,
        background: passed ? "rgba(0,223,138,0.07)" : "rgba(255,92,184,0.07)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: tip ? 10 : 0 }}>
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 700,
            background: passed ? "rgba(0,223,138,0.18)" : "rgba(255,92,184,0.18)",
            color: passed ? "#00DF8A" : "#FF5CB8",
            flexShrink: 0,
          }}
        >
          {passed ? "✓" : "✗"}
        </span>
        <div style={{ flex: 1 }}>
          <p
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: passed ? "#00DF8A" : "#FF5CB8",
              margin: 0,
              fontFamily: "'Syne', system-ui, sans-serif",
            }}
          >
            {passed ? "Well done!" : "Keep practicing"}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
            <div
              style={{
                flex: 1,
                height: 4,
                borderRadius: 99,
                background: "rgba(255,255,255,0.08)",
                overflow: "hidden",
                maxWidth: 100,
              }}
            >
              <motion.div
                style={{
                  height: "100%",
                  borderRadius: 99,
                  background: passed ? "#00DF8A" : "#FF5CB8",
                }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.6, delay: 0.1 }}
              />
            </div>
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 11,
                color: "rgba(255,255,255,0.35)",
              }}
            >
              {pct}%
            </span>
          </div>
        </div>
      </div>
      {tip && (
        <p
          style={{
            fontSize: 12,
            lineHeight: 1.6,
            borderLeft: "2px solid rgba(255,208,0,0.5)",
            paddingLeft: 10,
            marginTop: 4,
            color: "rgba(255,255,255,0.45)",
            fontFamily: "'Syne', system-ui, sans-serif",
          }}
        >
          {tip}
        </p>
      )}
    </motion.div>
  );
}
