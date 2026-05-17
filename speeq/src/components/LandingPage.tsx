import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

interface LandingPageProps {
  onStart: () => void;
  onComingSoon: (language: string) => void;
}

// Russian card is the CENTRE card (index 2 in a 5-card row)
// Order: English, Spanish, Russian (center), French, Japanese
const cards = [
  {
    id: "american",
    image: "/american.png",
    label: "English",
    sub: "Germanic language",
    color: "#3B9EFF",
    glow: "rgba(40,140,255,0.6)",
    rotate: -14,
    width: 210,
    height: 300,
    zBase: 1,
    floatDuration: 3.6,
    floatDelay: 0.3,
    comingSoon: true,
  },
  {
    id: "mexican",
    image: "/mexican.png",
    label: "Spanish",
    sub: "Romance language",
    color: "#00DF8A",
    glow: "rgba(0,210,120,0.6)",
    rotate: -6,
    width: 228,
    height: 320,
    zBase: 2,
    floatDuration: 3.4,
    floatDelay: 0.45,
    comingSoon: true,
  },
  {
    id: "russian",
    image: "/russian.png",
    label: "Russian",
    sub: "Slavic language",
    color: "#FF5CB8",
    glow: "rgba(255,60,160,0.6)",
    rotate: 0,
    width: 256,
    height: 356,
    zBase: 5,
    floatDuration: 3.2,
    floatDelay: 0,
    comingSoon: false,
  },
  {
    id: "french",
    image: "/french.png",
    label: "French",
    sub: "Romance language",
    color: "#B06EFF",
    glow: "rgba(160,80,255,0.6)",
    rotate: 6,
    width: 228,
    height: 320,
    zBase: 2,
    floatDuration: 3.0,
    floatDelay: 0.6,
    comingSoon: true,
  },
  {
    id: "japanese",
    image: "/japanese.png",
    label: "Japanese",
    sub: "Japonic language",
    color: "#FFD000",
    glow: "rgba(255,200,0,0.6)",
    rotate: 14,
    width: 210,
    height: 300,
    zBase: 1,
    floatDuration: 4.0,
    floatDelay: 0.15,
    comingSoon: true,
  },
];

type CardPhase = "enter" | "float" | "hover";

function LanguageCard({
  card,
  index,
  onClick,
}: {
  card: (typeof cards)[0];
  index: number;
  onClick: () => void;
}) {
  const [phase, setPhase] = useState<CardPhase>("enter");
  const isDark = card.color === "#FFD000";

  return (
    <motion.div
      initial={{ opacity: 0, y: 100, rotate: card.rotate }}
      animate={
        phase === "enter"
          ? { opacity: 1, y: 0, rotate: card.rotate, scale: 1 }
          : phase === "hover"
          ? { opacity: 1, y: -28, rotate: 0, scale: 1.08 }
          : { opacity: 1, y: [0, -14, 0], rotate: card.rotate, scale: 1 }
      }
      transition={
        phase === "enter"
          ? { delay: 0.3 + index * 0.1, duration: 0.75, ease: [0.22, 1, 0.36, 1] }
          : phase === "hover"
          ? { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
          : {
              opacity: { duration: 0 },
              rotate: { duration: 0 },
              scale: { duration: 0 },
              y: {
                duration: card.floatDuration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: card.floatDelay,
              },
            }
      }
      onAnimationComplete={() => {
        if (phase === "enter") setPhase("float");
      }}
      onHoverStart={() => setPhase("hover")}
      onHoverEnd={() => setPhase("float")}
      onClick={onClick}
      style={{
        zIndex: phase === "hover" ? 20 : card.zBase,
        position: "relative",
        originX: "50%",
        originY: "100%",
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "relative",
          width: card.width,
          height: card.height,
          borderRadius: 24,
          overflow: "hidden",
          background: card.color,
          boxShadow:
            phase === "hover"
              ? `0 0 48px 16px ${card.glow}, 0 24px 60px rgba(0,0,0,0.5), 0 0 0 1.5px rgba(255,255,255,0.25) inset`
              : `0 0 32px 8px ${card.glow}, 0 14px 36px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.15) inset`,
        }}
      >
        {/* Shine */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, transparent 55%)",
            pointerEvents: "none",
            borderRadius: 24,
          }}
        />

        {/* Coming Soon overlay */}
        {card.comingSoon && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.22)",
              borderRadius: 24,
              zIndex: 10,
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "flex-end",
              padding: 12,
              pointerEvents: "none",
            }}
          >
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                background: "rgba(255,255,255,0.15)",
                border: "1px solid rgba(255,255,255,0.3)",
                color: "#ffffff",
                borderRadius: 50,
                padding: "4px 10px",
                backdropFilter: "blur(8px)",
              }}
            >
              Soon
            </span>
          </div>
        )}

        {/* Character image */}
        <img
          src={card.image}
          alt={card.label}
          style={{
            position: "absolute",
            bottom: 52,
            left: "50%",
            transform: "translateX(-50%)",
            height: "130%",
            width: "110%",
            objectFit: "contain",
            objectPosition: "bottom center",
            pointerEvents: "none",
            filter: card.comingSoon
              ? "drop-shadow(0 8px 20px rgba(0,0,0,0.25)) grayscale(0.3)"
              : "drop-shadow(0 8px 20px rgba(0,0,0,0.25))",
          }}
        />

        {/* Bottom label */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "10px 14px 13px",
            background: "rgba(0,0,0,0.18)",
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: isDark ? "rgba(0,0,0,0.85)" : "#ffffff",
              lineHeight: 1.2,
            }}
          >
            {card.label}
          </div>
          <div
            style={{
              fontSize: 11,
              color: isDark ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.6)",
              marginTop: 2,
            }}
          >
            {card.sub}
          </div>
        </div>
      </div>
    </motion.div>
  );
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

export function LandingPage({ onStart, onComingSoon }: LandingPageProps) {
  const [btnHovered, setBtnHovered] = useState(false);

  return (
    <div
      className="relative min-h-screen overflow-hidden flex flex-col items-center"
      style={{ background: "#0f0f0f" }}
    >
      {/* 3D perspective grid — left wing */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "58%",
          height: "720px",
          right: "50%",
          top: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.11) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.11) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          transformOrigin: "right center",
          transform: "perspective(640px) rotateY(52deg)",
          WebkitMaskImage: "radial-gradient(ellipse 140% 90% at right 45%, black 0%, black 18%, transparent 72%)",
          maskImage: "radial-gradient(ellipse 140% 90% at right 45%, black 0%, black 18%, transparent 72%)",
          opacity: 0.55,
          zIndex: 0,
        }}
      />

      {/* 3D perspective grid — right wing */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "58%",
          height: "720px",
          left: "50%",
          top: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.11) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.11) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          transformOrigin: "left center",
          transform: "perspective(640px) rotateY(-52deg)",
          WebkitMaskImage: "radial-gradient(ellipse 140% 90% at left 45%, black 0%, black 18%, transparent 72%)",
          maskImage: "radial-gradient(ellipse 140% 90% at left 45%, black 0%, black 18%, transparent 72%)",
          opacity: 0.55,
          zIndex: 0,
        }}
      />

      {/* Ambient blobs */}
      <Orb
        style={{
          width: 520,
          height: 520,
          top: -160,
          left: -160,
          background: "radial-gradient(circle, #ff3b3b 0%, transparent 70%)",
          opacity: 0.18,
          filter: "blur(80px)",
        }}
      />
      <Orb
        style={{
          width: 520,
          height: 520,
          bottom: -160,
          right: -160,
          background: "radial-gradient(circle, #00c97a 0%, transparent 70%)",
          opacity: 0.18,
          filter: "blur(80px)",
        }}
      />

      {/* Hero section */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-6 w-full"
        style={{ maxWidth: 900, paddingTop: 80 }}
      >
        {/* Blur backdrop behind headline */}
        <div
          style={{
            position: "absolute",
            top: 40,
            left: "50%",
            transform: "translateX(-50%)",
            width: "90%",
            height: 380,
            background: "rgba(10,10,10,0.72)",
            backdropFilter: "blur(120px)",
            WebkitBackdropFilter: "blur(120px)",
            borderRadius: 40,
            pointerEvents: "none",
            zIndex: -1,
          }}
        />

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "clamp(64px, 10vw, 96px)",
            fontWeight: 700,
            color: "#ffffff",
            letterSpacing: "-0.02em",
            lineHeight: 1.05,
            textAlign: "center",
          }}
        >
          Say it right,
          <br />
          every time.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{
            fontSize: 17,
            color: "rgba(255,255,255,0.45)",
            lineHeight: 1.7,
            textAlign: "center",
            maxWidth: 420,
            margin: "18px auto 0",
          }}
        >
          Real-time pronunciation feedback.
          <br />
          Pick a language, speak the words, hear the truth.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          style={{ marginTop: 32 }}
        >
          <motion.button
            onClick={onStart}
            onHoverStart={() => setBtnHovered(true)}
            onHoverEnd={() => setBtnHovered(false)}
            whileTap={{ scale: 0.97 }}
            style={{
              background: btnHovered ? "#ffffff" : "#f0f0f0",
              color: "#0f0f0f",
              border: "none",
              borderRadius: 50,
              padding: "15px 36px",
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer",
              transition: "background 0.2s ease, box-shadow 0.2s ease",
              boxShadow: btnHovered
                ? "0 8px 32px rgba(255,255,255,0.2)"
                : "0 4px 16px rgba(255,255,255,0.08)",
              letterSpacing: "-0.01em",
            }}
          >
            Start Practicing →
          </motion.button>
        </motion.div>
      </div>

      {/* Cards row */}
      <div
        className="relative z-10 flex items-end justify-center"
        style={{ gap: -52, marginTop: 64, paddingBottom: "4rem", overflow: "visible", width: "100%" }}
      >
        {cards.map((card, i) => (
          <LanguageCard
            key={card.id}
            card={card}
            index={i}
            onClick={() => {
              if (!card.comingSoon) {
                onStart();
              } else {
                onComingSoon(card.label);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
}
