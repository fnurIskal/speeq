import { useState } from "react";
import { motion } from "framer-motion";

export interface AuthUser {
  name: string;
  email: string;
}

interface Props {
  onClose: () => void;
  onAuth: (user: AuthUser) => void;
}

const LS_USERS = "speeq_users";
export const LS_USER = "speeq_user";

function getUsers(): AuthUser[] {
  try { return JSON.parse(localStorage.getItem(LS_USERS) || "[]"); }
  catch { return []; }
}

export function AuthModal({ onClose, onAuth }: Props) {
  const [tab, setTab] = useState<"signup" | "login">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function handleSignUp() {
    if (!name.trim() || !email.trim()) { setError("Please fill in all fields."); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Please enter a valid email."); return; }
    const users = getUsers();
    if (users.find((u) => u.email === email.trim().toLowerCase())) {
      setError("An account with this email already exists. Log in instead.");
      return;
    }
    const user: AuthUser = { name: name.trim(), email: email.trim().toLowerCase() };
    localStorage.setItem(LS_USERS, JSON.stringify([...users, user]));
    localStorage.setItem(LS_USER, JSON.stringify(user));
    onAuth(user);
  }

  function handleLogin() {
    if (!email.trim()) { setError("Please enter your email."); return; }
    const users = getUsers();
    const user = users.find((u) => u.email === email.trim().toLowerCase());
    if (!user) { setError("No account found with that email. Sign up first."); return; }
    localStorage.setItem(LS_USER, JSON.stringify(user));
    onAuth(user);
  }

  function switchTab(t: "signup" | "login") {
    setTab(t);
    setError("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-ink-900/80 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative w-full max-w-sm bg-ink-800 border border-ink-600 rounded-2xl p-8 shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-cream-400 hover:text-cream-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="font-display text-2xl text-cream-100 font-bold mb-1">
          {tab === "signup" ? "Create account" : "Welcome back"}
        </h2>
        <p className="font-sans text-sm text-cream-400 mb-6">
          {tab === "signup"
            ? "Sign up to unlock audio playback."
            : "Log in to continue listening."}
        </p>

        <div className="flex gap-1 bg-ink-700 rounded-lg p-1 mb-6">
          {(["signup", "login"] as const).map((t) => (
            <button
              key={t}
              onClick={() => switchTab(t)}
              className={`flex-1 py-2 rounded-md font-sans text-sm font-semibold transition-all ${
                tab === t
                  ? "bg-crimson-500 text-cream-100"
                  : "text-cream-400 hover:text-cream-200"
              }`}
            >
              {t === "signup" ? "Sign up" : "Log in"}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {tab === "signup" && (
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(""); }}
              className="w-full bg-ink-700 border border-ink-500 rounded-xl px-4 py-3 font-sans text-cream-200 text-sm placeholder-cream-400/40 focus:outline-none focus:border-crimson-500/60"
            />
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && (tab === "signup" ? handleSignUp() : handleLogin())}
            className="w-full bg-ink-700 border border-ink-500 rounded-xl px-4 py-3 font-sans text-cream-200 text-sm placeholder-cream-400/40 focus:outline-none focus:border-crimson-500/60"
          />

          {error && (
            <p className="font-sans text-xs text-crimson-400">{error}</p>
          )}

          <button
            onClick={tab === "signup" ? handleSignUp : handleLogin}
            className="w-full py-3 bg-crimson-500 text-cream-100 rounded-xl font-sans font-semibold text-sm hover:bg-crimson-400 transition-colors"
          >
            {tab === "signup" ? "Create account" : "Log in"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
