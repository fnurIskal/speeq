import { motion } from "framer-motion";
import type { Category, CategoryMeta } from "../types";
import { t } from "../i18n";

interface FeaturedMeta extends CategoryMeta {
  description: string;
  examples: string;
  accentColor: string;
  glow: string;
}

const FEATURED: FeaturedMeta[] = [
  {
    id: "countries",
    label: t("categories.countries"),
    icon: "🌍",
    color: "",
    description: "Explore world capitals & nations",
    examples: "Россия · Америка · Германия",
    accentColor: "#3B9EFF",
    glow: "rgba(59,158,255,0.35)",
  },
  {
    id: "food",
    label: t("categories.food"),
    icon: "🍽️",
    color: "",
    description: "Dining, cooking & ingredients",
    examples: "хлеб · молоко · курица",
    accentColor: "#FF5CB8",
    glow: "rgba(255,92,184,0.35)",
  },
  {
    id: "body",
    label: t("categories.body"),
    icon: "🫀",
    color: "",
    description: "Human anatomy & body parts",
    examples: "голова · глаз · язык",
    accentColor: "#00DF8A",
    glow: "rgba(0,223,138,0.35)",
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

function Orb({ style }: { style?: React.CSSProperties }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={style}
      animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.75, 0.5] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export function CategorySelector({ selected, onChange, onStart }: Props) {
  const toggle = (id: Category) =>
    onChange(selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id]);

  return (
    <div
      className="relative flex flex-col items-center min-h-screen pb-28 overflow-hidden"
      style={{ background: "#0f0f0f" }}
    >
      {/* 3D perspective grid — left wing */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "55%",
          height: "600px",
          right: "50%",
          top: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          transformOrigin: "right center",
          transform: "perspective(640px) rotateY(52deg)",
          WebkitMaskImage: "radial-gradient(ellipse 140% 90% at right 45%, black 0%, black 18%, transparent 72%)",
          maskImage: "radial-gradient(ellipse 140% 90% at right 45%, black 0%, black 18%, transparent 72%)",
          opacity: 0.45,
          zIndex: 0,
        }}
      />

      {/* 3D perspective grid — right wing */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "55%",
          height: "600px",
          left: "50%",
          top: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          transformOrigin: "left center",
          transform: "perspective(640px) rotateY(-52deg)",
          WebkitMaskImage: "radial-gradient(ellipse 140% 90% at left 45%, black 0%, black 18%, transparent 72%)",
          maskImage: "radial-gradient(ellipse 140% 90% at left 45%, black 0%, black 18%, transparent 72%)",
          opacity: 0.45,
          zIndex: 0,
        }}
      />

      {/* Ambient orbs */}
      <Orb
        style={{
          width: 480,
          height: 480,
          top: -180,
          left: -180,
          background: "radial-gradient(circle, #FF5CB8 0%, transparent 70%)",
          opacity: 0.12,
          filter: "blur(90px)",
        }}
      />
      <Orb
        style={{
          width: 420,
          height: 420,
          bottom: 0,
          right: -140,
          background: "radial-gradient(circle, #3B9EFF 0%, transparent 70%)",
          opacity: 0.12,
          filter: "blur(90px)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col items-center px-6 pt-10">

        {/* Badge pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 28,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 50,
            padding: "7px 16px",
          }}
        >
          <span style={{ fontSize: 13 }}>🇷🇺</span>
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.55)",
            }}
          >
            Russian
          </span>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          style={{ textAlign: "center", marginBottom: 40 }}
        >
          {/* Blur backdrop */}
          <div
            style={{
              position: "absolute",
              top: -20,
              left: "50%",
              transform: "translateX(-50%)",
              width: "110%",
              height: 280,
              background: "rgba(10,10,10,0.6)",
              backdropFilter: "blur(80px)",
              WebkitBackdropFilter: "blur(80px)",
              borderRadius: 32,
              pointerEvents: "none",
              zIndex: -1,
            }}
          />
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              color: "rgba(255,92,184,0.9)",
              marginBottom: 12,
            }}
          >
            Russian Pronunciation
          </p>
          <h1
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "clamp(42px, 8vw, 68px)",
              fontWeight: 700,
              color: "#ffffff",
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              marginBottom: 16,
            }}
          >
            Speak Russian,
            <br />
            <span style={{ fontStyle: "italic", color: "#FF5CB8" }}>naturally.</span>
          </h1>
          <p
            style={{
              fontSize: 15,
              color: "rgba(255,255,255,0.42)",
              lineHeight: 1.7,
              maxWidth: 340,
              margin: "0 auto",
            }}
          >
            Pick topics you love. Hear native pronunciation,
            record yourself, get instant feedback.
          </p>
        </motion.div>

        {/* Section label */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 10,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.3)",
            alignSelf: "flex-start",
            marginBottom: 12,
          }}
        >
          Popular topics
        </motion.p>

        {/* Featured cards */}
        <div style={{ display: "flex", flexDirection: "row", gap: 12, width: "100%", marginBottom: 24 }}>
          {FEATURED.map((cat, i) => {
            const isSelected = selected.includes(cat.id);
            return (
              <motion.button
                key={cat.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + i * 0.08, duration: 0.4 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => toggle(cat.id)}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: 8,
                  padding: "14px 14px",
                  borderRadius: 20,
                  border: isSelected
                    ? `1.5px solid ${cat.accentColor}`
                    : "1.5px solid rgba(255,255,255,0.1)",
                  background: isSelected
                    ? `rgba(${cat.accentColor === "#3B9EFF" ? "59,158,255" : cat.accentColor === "#FF5CB8" ? "255,92,184" : "0,223,138"},0.1)`
                    : "rgba(255,255,255,0.04)",
                  cursor: "pointer",
                  textAlign: "left",
                  minHeight: 130,
                  position: "relative",
                  boxShadow: isSelected ? `0 0 28px 4px ${cat.glow}` : "none",
                  transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
                }}
              >
                {/* Popular badge */}
                <span
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 9,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: cat.accentColor,
                    background: `${cat.accentColor}18`,
                    border: `1px solid ${cat.accentColor}40`,
                    borderRadius: 50,
                    padding: "2px 8px",
                  }}
                >
                  Popular
                </span>

                <span style={{ fontSize: 28, lineHeight: 1 }}>{cat.icon}</span>

                <div style={{ display: "flex", flexDirection: "column", gap: 2, width: "100%" }}>
                  <span
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#ffffff",
                      lineHeight: 1.1,
                    }}
                  >
                    {cat.label}
                  </span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.4 }}>
                    {cat.description}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 9,
                      color: "rgba(255,255,255,0.25)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {cat.examples}
                  </span>
                </div>

                {/* Check */}
                {isSelected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    style={{
                      position: "absolute",
                      bottom: 10,
                      right: 10,
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      background: cat.accentColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg style={{ width: 10, height: 10, color: "#0f0f0f" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* More topics label */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 10,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.3)",
            alignSelf: "flex-start",
            marginBottom: 12,
          }}
        >
          More topics
        </motion.p>

        {/* Chip row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          style={{ display: "flex", flexWrap: "wrap", gap: 8, width: "100%" }}
        >
          {CHIPS.map((cat) => {
            const isSelected = selected.includes(cat.id);
            return (
              <motion.button
                key={cat.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggle(cat.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 50,
                  border: isSelected
                    ? "1.5px solid rgba(255,255,255,0.5)"
                    : "1.5px solid rgba(255,255,255,0.1)",
                  background: isSelected
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(255,255,255,0.04)",
                  cursor: "pointer",
                  fontSize: 12,
                  color: isSelected ? "#ffffff" : "rgba(255,255,255,0.45)",
                  transition: "all 0.15s",
                  fontFamily: "'Syne', system-ui, sans-serif",
                  fontWeight: 500,
                  boxShadow: isSelected ? "0 0 12px rgba(255,255,255,0.1)" : "none",
                }}
              >
                <span style={{ fontSize: 14, lineHeight: 1 }}>{cat.icon}</span>
                <span>{cat.label}</span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Fixed bottom bar */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          background: "rgba(15,15,15,0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 11,
            color: "rgba(255,255,255,0.35)",
            letterSpacing: "0.05em",
          }}
        >
          {selected.length === 0
            ? t("minOneCategory")
            : `${selected.length} ${selected.length === 1 ? "topic" : "topics"} selected`}
        </span>
        <motion.button
          onClick={onStart}
          disabled={selected.length === 0}
          whileHover={selected.length > 0 ? { scale: 1.03, y: -1 } : {}}
          whileTap={selected.length > 0 ? { scale: 0.97 } : {}}
          style={{
            background: selected.length > 0 ? "#ffffff" : "rgba(255,255,255,0.12)",
            color: selected.length > 0 ? "#0f0f0f" : "rgba(255,255,255,0.25)",
            border: "none",
            borderRadius: 50,
            padding: "13px 32px",
            fontSize: 14,
            fontWeight: 700,
            cursor: selected.length > 0 ? "pointer" : "not-allowed",
            letterSpacing: "-0.01em",
            boxShadow: selected.length > 0 ? "0 8px 28px rgba(255,255,255,0.15)" : "none",
            transition: "background 0.2s, box-shadow 0.2s, color 0.2s",
            fontFamily: "'Syne', system-ui, sans-serif",
          }}
        >
          {t("startSession")} →
        </motion.button>
      </div>
    </div>
  );
}
