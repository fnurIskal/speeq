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
    // Chrome bug: cancel() + immediate speak() often fails; small delay fixes it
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
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 rounded-full overflow-hidden" style={{ height: 8, background: "#d4c5b5" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: "#c06b50" }}
            initial={{ width: `${(index / total) * 100}%` }}
            animate={{ width: `${((index + 1) / total) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <span className="font-mono text-[11px]" style={{ color: "#c9b9a8" }}>
          {index + 1} / {total}
        </span>
      </div>

      {/* Card */}
      <div
        className="relative rounded-3xl p-7 mb-4"
        style={{
          background: "#fffdf9",
          boxShadow: "0 12px 48px rgba(0,0,0,0.13), 0 3px 10px rgba(0,0,0,0.07)",
        }}
      >
        {/* Category + learned badge */}
        <div className="flex items-center justify-between mb-6">
          <span
            className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full"
            style={{ background: "#f0e8df", color: "#9a8f85" }}
          >
            {word.category}
          </span>
          <button
            onClick={() => onToggleLearned(wordKey)}
            className="font-mono text-[10px] tracking-wide px-3 py-1 rounded-full border transition-all duration-200"
            style={isLearned
              ? { borderColor: "#d4a845", color: "#b08a30", background: "#fdf3d4" }
              : { borderColor: "#d8cfc8", color: "#9a8f85" }
            }
          >
            {isLearned ? "★ Learned" : "☆ Mark learned"}
          </button>
        </div>

        {/* Russian word */}
        <div className="text-center mb-6">
          <h2
            className="font-display font-bold leading-none mb-3 break-words"
            style={{
              color: "#2d1f14",
              fontSize: `clamp(2rem, ${Math.max(3, 10 - word.stressed.length * 0.35)}vw + 1rem, ${
                word.stressed.length <= 8  ? "4.5rem" :
                word.stressed.length <= 12 ? "3.5rem" :
                word.stressed.length <= 16 ? "2.75rem" : "2.25rem"
              })`,
            }}
          >
            {word.stressed}
          </h2>

          {/* Listen + phonetic toggle row */}
          <motion.div
            key={isWrong ? `au-wrong-${attemptCount}` : "au-idle"}
            animate={isWrong ? { x: [0, -5, 5, -5, 5, -3, 3, 0], transition: { duration: 0.5 } } : {}}
            className="flex items-center justify-center gap-3"
          >
            <motion.button
              onClick={speakWord}
              disabled={isRecording}
              whileTap={isRecording ? {} : { scale: 0.9 }}
              className="flex items-center gap-1.5 font-mono text-xs px-3 py-1 rounded-full border transition-all duration-200"
              style={isRecording
                ? { borderColor: "#e0d0c8", color: "#c8b5a8", cursor: "not-allowed" }
                : { borderColor: "#e0cfc5", color: "#c06b50" }
              }
              title={isRecording ? "Stop recording first" : "Listen to pronunciation"}
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
              </svg>
              {t("listen")}
            </motion.button>
          </motion.div>

          {/* Phonetic — always visible */}
          <motion.span
            key={isWrong ? `ph-wrong-${attemptCount}` : "ph-idle"}
            animate={isWrong ? { x: [0, -5, 5, -5, 5, -3, 3, 0], transition: { duration: 0.5 } } : {}}
            className="font-mono text-sm mt-2 block"
            style={{ color: "#9a8f85" }}
          >
            /{word.phonetic}/
          </motion.span>
        </div>

        {/* Meaning */}
        <div
          className="rounded-2xl px-5 py-3.5 mb-4"
          style={{ background: "#f5ede5" }}
        >
          <p className="font-sans text-sm text-center" style={{ color: "#6b5040" }}>
            <span className="font-semibold" style={{ color: "#4a3020" }}>{t("meaning")}: </span>
            {word.meaning}
          </p>
        </div>

        {/* Tip — always visible */}
        <div
          className="rounded-2xl px-4 py-3.5 mb-6 border"
          style={{ background: "#fdf3e3", borderColor: "#f0d9a8" }}
        >
          <div className="flex items-start gap-2.5">
            <svg
              className="w-4 h-4 flex-shrink-0 mt-0.5"
              style={{ color: "#d4a030" }}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/>
            </svg>
            <p className="font-sans text-sm leading-relaxed" style={{ color: "#7a6040" }}>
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
              className="flex flex-col items-center gap-5"
            >
              <RecordButton
                isRecording={isRecording}
                isSupported={!!SpeechRecognitionAPI}
                onStart={startRecording}
                onStop={stopRecording}
              />

              {(useFallback || !SpeechRecognitionAPI) && (
                <div className="w-full">
                  <p className="font-mono text-xs text-center mb-2" style={{ color: "#9a8f85" }}>
                    {t("fallbackMode")}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={fallbackText}
                      onChange={(e) => setFallbackText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleFallbackSubmit()}
                      placeholder={t("fallbackPlaceholder")}
                      className="flex-1 rounded-xl px-4 py-2.5 font-sans text-sm focus:outline-none border"
                      style={{
                        background: "#f5ede5",
                        borderColor: "#e0cfc5",
                        color: "#4a3020",
                      }}
                    />
                    <button
                      onClick={handleFallbackSubmit}
                      className="px-4 py-2.5 rounded-xl font-sans text-sm font-semibold transition-colors"
                      style={{ background: "#c06b50", color: "#fffdf9" }}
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
              className="flex flex-col items-center gap-4"
            >
              <FeedbackBanner key={attemptCount} passed={feedback.passed} score={feedback.score} tip={feedback.tip} />
              <div className="flex gap-3 w-full">
                <button
                  onClick={handleRetry}
                  className="flex-1 py-3 px-5 rounded-full border font-sans text-sm font-semibold transition-all"
                  style={{ borderColor: "#d8cfc8", color: "#6b5a4e" }}
                >
                  {t("retry")}
                </button>
                <button
                  onClick={onNext}
                  className="flex-1 py-3 px-5 rounded-full font-sans text-sm font-semibold transition-all"
                  style={{ background: "#2d1f14", color: "#fffdf9" }}
                >
                  {t("nextWord")} →
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Skip */}
      {!feedback && (
        <div className="flex justify-center">
          <button
            onClick={onSkip}
            className="font-mono text-[11px] tracking-widest uppercase px-4 py-2 rounded-full transition-colors"
            style={{ color: "#9e9189" }}
          >
            {t("skip")} →
          </button>
        </div>
      )}
    </motion.div>
  );
}
