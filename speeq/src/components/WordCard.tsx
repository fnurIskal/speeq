import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SessionWord } from "../types";
import { RecordButton } from "./RecordButton";
import { FeedbackBanner } from "./FeedbackBanner";
import { checkPronunciation } from "../utils/pronunciationCheck";
import { t } from "../i18n";

interface Props {
  word: SessionWord;
  index: number;
  total: number;
  languageCode: string;
  learnedIds: Set<string>;
  onResult: (passed: boolean, score: number) => void;
  onNext: () => void;
  onSkip: () => void;
  onToggleLearned: (wordKey: string) => void;
}

const SpeechRecognitionAPI =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export function WordCard({
  word, index, total, languageCode, learnedIds,
  onResult, onNext, onSkip, onToggleLearned,
}: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [feedback, setFeedback] = useState<{ passed: boolean; score: number; tip: string | null } | null>(null);
  const [attemptCount, setAttemptCount] = useState(0);

  const [fallbackText, setFallbackText] = useState("");
  const [useFallback, setUseFallback] = useState(!SpeechRecognitionAPI);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const wordKey = `${word.category}-${word.id}`;
  const isLearned = learnedIds.has(wordKey);
  const isWrong = feedback?.passed === false;

  useEffect(() => {
    setFeedback(null);
    return () => { window.speechSynthesis.cancel(); };
  }, [word.russian]);

  function speakWord() {
    window.speechSynthesis.cancel();
    setTimeout(() => {
      const utt = new SpeechSynthesisUtterance(word.russian);
      utt.lang = languageCode;
      utt.rate = 0.85;
      synthRef.current = utt;
      window.speechSynthesis.speak(utt);
    }, 50);
  }

  function startRecording() {
    if (!SpeechRecognitionAPI) {
      setUseFallback(true);
      return;
    }
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = languageCode;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    recognition.onresult = (e: any) => {
      const spoken = Array.from(e.results[0] as any)
        .map((alt: any) => alt.transcript)
        .join(" ");
      handleSpoken(spoken);
    };
    recognition.onerror = () => {
      setIsRecording(false);
      setUseFallback(true);
    };
    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }

  function handleSpoken(spoken: string) {
    const result = checkPronunciation(spoken, word.russian, word.tip);
    setAttemptCount((c) => c + 1);
    setFeedback(result);
    onResult(result.passed, result.score);
  }

  function handleFallbackSubmit() {
    if (!fallbackText.trim()) return;
    handleSpoken(fallbackText.trim());
    setFallbackText("");
  }

  function handleRetry() {
    setFeedback(null);
  }

  return (
    <motion.div
      key={word.id}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full max-w-xl mx-auto"
    >
      {/* Progress bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div
          style={{
            flex: 1,
            height: 4,
            borderRadius: 99,
            background: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
        >
          <motion.div
            style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg, #FF5CB8, #3B9EFF)" }}
            initial={{ width: `${(index / total) * 100}%` }}
            animate={{ width: `${((index + 1) / total) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 11,
            color: "rgba(255,255,255,0.3)",
          }}
        >
          {index + 1} / {total}
        </span>
      </div>

      {/* Card */}
      <div
        style={{
          position: "relative",
          borderRadius: 28,
          padding: 28,
          marginBottom: 16,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.09)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.06) inset",
        }}
      >
        {/* Shine overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 28,
            background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%)",
            pointerEvents: "none",
          }}
        />

        {/* Category + learned badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              padding: "4px 12px",
              borderRadius: 50,
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.45)",
            }}
          >
            {word.category}
          </span>
          <motion.button
            onClick={() => onToggleLearned(wordKey)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              letterSpacing: "0.12em",
              padding: "4px 12px",
              borderRadius: 50,
              border: isLearned ? "1px solid #FFD000" : "1px solid rgba(255,255,255,0.12)",
              color: isLearned ? "#FFD000" : "rgba(255,255,255,0.35)",
              background: isLearned ? "rgba(255,208,0,0.1)" : "transparent",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {isLearned ? "★ Learned" : "☆ Mark learned"}
          </motion.button>
        </div>

        {/* Russian word */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <motion.h2
            key={isWrong ? `w-wrong-${attemptCount}` : "w-idle"}
            animate={isWrong ? { x: [0, -6, 6, -6, 6, -3, 3, 0], transition: { duration: 0.5 } } : {}}
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: "#ffffff",
              lineHeight: 1.1,
              marginBottom: 12,
              fontSize: `clamp(2rem, ${Math.max(3, 10 - word.stressed.length * 0.35)}vw + 1rem, ${
                word.stressed.length <= 8  ? "4.5rem" :
                word.stressed.length <= 12 ? "3.5rem" :
                word.stressed.length <= 16 ? "2.75rem" : "2.25rem"
              })`,
              textShadow: "0 0 60px rgba(255,92,184,0.2)",
            }}
          >
            {word.stressed}
          </motion.h2>

          {/* Listen + phonetic */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, flexDirection: "column" }}>
            <motion.button
              onClick={speakWord}
              disabled={isRecording}
              whileHover={!isRecording ? { scale: 1.05 } : {}}
              whileTap={!isRecording ? { scale: 0.93 } : {}}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "'Space Mono', monospace",
                fontSize: 11,
                letterSpacing: "0.1em",
                padding: "6px 16px",
                borderRadius: 50,
                border: isRecording ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(255,92,184,0.4)",
                color: isRecording ? "rgba(255,255,255,0.2)" : "#FF5CB8",
                background: isRecording ? "transparent" : "rgba(255,92,184,0.08)",
                cursor: isRecording ? "not-allowed" : "pointer",
                transition: "all 0.2s",
              }}
              title={isRecording ? "Stop recording first" : "Listen to pronunciation"}
            >
              <svg style={{ width: 13, height: 13 }} fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
              </svg>
              {t("listen")}
            </motion.button>

            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 13,
                color: "rgba(255,255,255,0.3)",
                marginTop: 2,
              }}
            >
              /{word.phonetic}/
            </span>
          </div>
        </div>

        {/* Meaning */}
        <div
          style={{
            borderRadius: 16,
            padding: "12px 18px",
            marginBottom: 14,
            background: "rgba(59,158,255,0.07)",
            border: "1px solid rgba(59,158,255,0.15)",
          }}
        >
          <p style={{ fontSize: 14, textAlign: "center", color: "rgba(255,255,255,0.65)", margin: 0 }}>
            <span style={{ fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{t("meaning")}: </span>
            {word.meaning}
          </p>
        </div>

        {/* Tip */}
        <div
          style={{
            borderRadius: 16,
            padding: "12px 16px",
            marginBottom: 24,
            background: "rgba(255,208,0,0.06)",
            border: "1px solid rgba(255,208,0,0.18)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <svg
              style={{ width: 15, height: 15, flexShrink: 0, marginTop: 2, color: "#FFD000" }}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>
            </svg>
            <p style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(255,255,255,0.5)", margin: 0 }}>
              {word.tip}
            </p>
          </div>
        </div>

        {/* Recording / feedback area */}
        <AnimatePresence mode="wait">
          {!feedback ? (
            <motion.div
              key="record"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}
            >
              <RecordButton
                isRecording={isRecording}
                isSupported={!!SpeechRecognitionAPI}
                onStart={startRecording}
                onStop={stopRecording}
              />

              {(useFallback || !SpeechRecognitionAPI) && (
                <div style={{ width: "100%" }}>
                  <p
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 11,
                      textAlign: "center",
                      marginBottom: 8,
                      color: "rgba(255,255,255,0.3)",
                    }}
                  >
                    {t("fallbackMode")}
                  </p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="text"
                      value={fallbackText}
                      onChange={(e) => setFallbackText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleFallbackSubmit()}
                      placeholder={t("fallbackPlaceholder")}
                      style={{
                        flex: 1,
                        borderRadius: 14,
                        padding: "10px 16px",
                        fontSize: 14,
                        outline: "none",
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        color: "#ffffff",
                        fontFamily: "'Syne', system-ui, sans-serif",
                      }}
                    />
                    <button
                      onClick={handleFallbackSubmit}
                      style={{
                        padding: "10px 18px",
                        borderRadius: 14,
                        fontSize: 14,
                        fontWeight: 600,
                        background: "#FF5CB8",
                        color: "#0f0f0f",
                        border: "none",
                        cursor: "pointer",
                        fontFamily: "'Syne', system-ui, sans-serif",
                      }}
                    >
                      {t("fallbackSubmit")}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}
            >
              <FeedbackBanner key={attemptCount} passed={feedback.passed} score={feedback.score} tip={feedback.tip} />
              <div style={{ display: "flex", gap: 12, width: "100%" }}>
                <motion.button
                  onClick={handleRetry}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    flex: 1,
                    padding: "13px 20px",
                    borderRadius: 50,
                    border: "1px solid rgba(255,255,255,0.15)",
                    color: "rgba(255,255,255,0.65)",
                    background: "rgba(255,255,255,0.05)",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "'Syne', system-ui, sans-serif",
                  }}
                >
                  {t("retry")}
                </motion.button>
                <motion.button
                  onClick={onNext}
                  whileHover={{ scale: 1.02, boxShadow: "0 8px 24px rgba(255,255,255,0.15)" }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    flex: 1,
                    padding: "13px 20px",
                    borderRadius: 50,
                    border: "none",
                    background: "#ffffff",
                    color: "#0f0f0f",
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: "pointer",
                    fontFamily: "'Syne', system-ui, sans-serif",
                  }}
                >
                  {t("nextWord")} →
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Skip */}
      {!feedback && (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <motion.button
            onClick={onSkip}
            whileHover={{ color: "rgba(255,255,255,0.6)" }}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              padding: "8px 18px",
              borderRadius: 50,
              color: "rgba(255,255,255,0.25)",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              transition: "color 0.2s",
            }}
          >
            {t("skip")} →
          </motion.button>
        </div>
      )}
    </motion.div>
  );
}
