import { motion, AnimatePresence } from "framer-motion";

interface Props {
  isRecording: boolean;
  isSupported: boolean;
  onStart: () => void;
  onStop: () => void;
}

export function RecordButton({ isRecording, isSupported, onStart, onStop }: Props) {
  if (!isSupported) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* Ambient glow ring — idle */}
        <motion.span
          style={{
            position: "absolute",
            width: 94,
            height: 94,
            borderRadius: "50%",
            background: isRecording
              ? "rgba(255,92,184,0.22)"
              : "rgba(255,255,255,0.08)",
          }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.8, 0, 0.8] }}
          transition={{ duration: isRecording ? 1.0 : 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.span
          style={{
            position: "absolute",
            width: 94,
            height: 94,
            borderRadius: "50%",
            background: isRecording
              ? "rgba(255,92,184,0.12)"
              : "rgba(255,255,255,0.05)",
          }}
          animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: isRecording ? 1.0 : 2.2, repeat: Infinity, ease: "easeInOut", delay: isRecording ? 0.35 : 0.7 }}
        />

        {/* Extra burst ring while recording */}
        <AnimatePresence>
          {isRecording && (
            <motion.span
              key="rec-ring"
              style={{
                position: "absolute",
                width: 94,
                height: 94,
                borderRadius: "50%",
                background: "rgba(255,92,184,0.28)",
              }}
              initial={{ scale: 1, opacity: 0.9 }}
              animate={{ scale: 2.4, opacity: 0 }}
              exit={{}}
              transition={{ duration: 1.0, repeat: Infinity, ease: "easeOut" }}
            />
          )}
        </AnimatePresence>

        <motion.button
          onClick={isRecording ? onStop : onStart}
          whileTap={{ scale: 0.91 }}
          animate={isRecording ? { scale: [1, 1.05, 1] } : { scale: 1 }}
          transition={isRecording ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.25 }}
          style={{
            width: 90,
            height: 90,
            borderRadius: "50%",
            border: "none",
            cursor: "pointer",
            position: "relative",
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: isRecording
              ? "linear-gradient(145deg, #e8609a, #c94080)"
              : "linear-gradient(145deg, #1e1e1e, #141414)",
            boxShadow: isRecording
              ? "0 0 0 3px rgba(255,92,184,0.35), 0 10px 40px rgba(255,92,184,0.5), 0 4px 12px rgba(0,0,0,0.3)"
              : "0 6px 28px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.1) inset",
          }}
        >
          {/* Inner shine */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 55%)",
              pointerEvents: "none",
            }}
          />
          {isRecording ? (
            <motion.span
              style={{
                width: 22,
                height: 22,
                borderRadius: 5,
                background: "#ffffff",
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 420 }}
            />
          ) : (
            <svg
              style={{ width: 36, height: 36, color: "#ffffff" }}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 15c1.66 0 3-1.34 3-3V6c0-1.66-1.34-3-3-3S9 4.34 9 6v6c0 1.66 1.34 3 3 3z" />
              <path d="M17 12c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-2.08c3.39-.49 6-3.39 6-6.92h-2z" />
            </svg>
          )}
        </motion.button>
      </div>

      <p
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 11,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: isRecording ? "#FF5CB8" : "rgba(255,255,255,0.3)",
          margin: 0,
        }}
      >
        {isRecording ? "● Recording — tap to stop" : "Tap to record"}
      </p>
    </div>
  );
}
