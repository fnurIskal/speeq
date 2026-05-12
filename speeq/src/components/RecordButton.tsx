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
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center">
        {/* Idle attention pulse — always visible, slows down when recording */}
        <motion.span
          className="absolute rounded-full"
          style={{ width: 90, height: 90, background: "rgba(192,107,80,0.18)" }}
          animate={{ scale: [1, 1.28, 1], opacity: [0.7, 0, 0.7] }}
          transition={{ duration: isRecording ? 1.1 : 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.span
          className="absolute rounded-full"
          style={{ width: 90, height: 90, background: "rgba(192,107,80,0.10)" }}
          animate={{ scale: [1, 1.55, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: isRecording ? 1.1 : 2.2, repeat: Infinity, ease: "easeInOut", delay: isRecording ? 0.35 : 0.7 }}
        />

        {/* Extra rings while recording */}
        <AnimatePresence>
          {isRecording && (
            <motion.span
              key="rec-ring"
              className="absolute rounded-full"
              style={{ width: 90, height: 90, background: "rgba(192,107,80,0.22)" }}
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 2.2, opacity: 0 }}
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
            background: isRecording
              ? "linear-gradient(145deg, #c87a62, #b05840)"
              : "linear-gradient(145deg, #ce7a60, #c06b50)",
            boxShadow: isRecording
              ? "0 0 0 4px rgba(192,107,80,0.25), 0 8px 28px rgba(192,107,80,0.55), 0 3px 8px rgba(0,0,0,0.12)"
              : "0 6px 24px rgba(192,107,80,0.45), 0 2px 6px rgba(0,0,0,0.10)",
          }}
          className="relative z-10 flex items-center justify-center"
        >
          {isRecording ? (
            <motion.span
              style={{
                width: 22,
                height: 22,
                borderRadius: 5,
                background: "#fffdf9",
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 420 }}
            />
          ) : (
            <svg
              style={{ width: 36, height: 36, color: "#fffdf9" }}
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
        className="font-mono text-xs tracking-wider uppercase"
        style={{ color: isRecording ? "#c06b50" : "#9a8f85" }}
      >
        {isRecording ? "● Recording — tap to stop" : "Tap to record"}
      </p>
    </div>
  );
}
