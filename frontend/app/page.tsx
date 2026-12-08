"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type ChatMessage = { role: "assistant" | "user"; content: string };
type Quota = { count: number; blockedUntil: number };

const API_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://ideal-source-api.vercel.app").replace(/\/$/, "");
const QUESTION_LIMIT = 4;
const COOLDOWN_MS = 6 * 60 * 60 * 1000;
const QUOTA_KEY = "digital-funter-quota-v1";
const THEME_KEY = "digital-funter-theme-v1";


function getStoredQuota(): Quota {
  if (typeof window === "undefined") return { count: 0, blockedUntil: 0 };
  try {
    const parsed = JSON.parse(localStorage.getItem(QUOTA_KEY) || "{}") as Partial<Quota>;
    const blockedUntil = Number(parsed.blockedUntil) || 0;
    if (blockedUntil && Date.now() >= blockedUntil) {
      localStorage.removeItem(QUOTA_KEY);
      return { count: 0, blockedUntil: 0 };
    }
    return { count: Math.min(QUESTION_LIMIT, Math.max(0, Number(parsed.count) || 0)), blockedUntil };
  } catch {
    return { count: 0, blockedUntil: 0 };
  }
}

function formatRemaining(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hours ? `${hours}h` : "", minutes ? `${minutes}m` : "", `${secs}s`].filter(Boolean).join(" ");
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [quota, setQuota] = useState<Quota>({ count: 0, blockedUntil: 0 });
  const [now, setNow] = useState(() => Date.now());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_KEY);
    const nextTheme = storedTheme === "dark" ? "dark" : "light";
    // Restore saved appearance and browser quota after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved browser appearance after hydration\n    setTheme(nextTheme);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore browser-local usage quota after hydration\n    setQuota(getStoredQuota());
    document.documentElement.dataset.theme = nextTheme;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const remaining = Math.max(0, quota.blockedUntil - now);
  const locked = remaining > 0 || quota.count >= QUESTION_LIMIT;
  const questionsLeft = Math.max(0, QUESTION_LIMIT - quota.count);
  const isWelcome = messages.length === 0;

  function startNewChat() {
    if (loading) return;
    setMessages([]);
    setInput("");
    setMenuOpen(false);
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt || loading || locked || questionsLeft <= 0) return;

    const nextCount = quota.count + 1;
    const nextQuota: Quota = {
      count: nextCount,
      blockedUntil: nextCount >= QUESTION_LIMIT ? Date.now() + COOLDOWN_MS : 0,
    };
    setQuota(nextQuota);
    localStorage.setItem(QUOTA_KEY, JSON.stringify(nextQuota));
    setMessages((current) => [...current, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt }),
      });
      const payload = await response.json().catch(() => ({})) as { reply?: string; detail?: string; status?: string };
      if (!response.ok) {
        if (response.status === 429) {
          const retryAfter = Number(response.headers.get("Retry-After")) || COOLDOWN_MS / 1000;
          const serverQuota: Quota = { count: QUESTION_LIMIT, blockedUntil: Date.now() + retryAfter * 1000 };
          setQuota(serverQuota);
          localStorage.setItem(QUOTA_KEY, JSON.stringify(serverQuota));
        }
        throw new Error(payload.detail || `Request failed (HTTP ${response.status}). Please try again later.`);
      }
      setMessages((current) => [...current, { role: "assistant", content: payload.reply || "The service returned an empty response." }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to connect. Please check your connection and try again.";
      setMessages((current) => [...current, { role: "assistant", content: `Sorry — ${message}` }]);
    } finally {
      setLoading(false);
      setNow(Date.now());
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <button className="menu-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span /><span /><span /><span className="menu-label">Menu</span>
        </button>
        <Link className="brand" href="/" aria-label="Digital Funter home">
          <Image className="brand-mark" src="/icon.svg" alt="Digital Funter logo" width={40} height={40} priority />
          <span className="brand-name"><strong>DIGITAL FUNTER</strong></span>
        </Link>
        <div className="top-actions">
          <button className="new-chat" type="button" onClick={startNewChat} aria-label="Start a new chat"><span className="new-chat-plus">+</span><span className="new-chat-label">New Chat</span></button>
          <button className="theme-toggle" type="button" onClick={() => setTheme((current) => current === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}>{theme === "light" ? "☾" : "☀"}</button>
        </div>
      </header>

      {menuOpen && <nav className="top-menu" aria-label="Main navigation">
        <Link href="/open-development" onClick={() => setMenuOpen(false)}>Open Development</Link>
        <Link href="/privacy" onClick={() => setMenuOpen(false)}>Privacy</Link>
        <Link href="/safety" onClick={() => setMenuOpen(false)}>Safety</Link>
        <Link href="/accessibility" onClick={() => setMenuOpen(false)}>Accessibility</Link>
        <a href="https://github.com/idealstyle/Digital-funter" target="_blank" rel="noreferrer">GitHub ↗</a>
      </nav>}

      <section className={`chat-card ${isWelcome ? "welcome-state" : "conversation-state"}`} aria-label="Digital Funter AI chat">
        {isWelcome && <div className="welcome-center">
          <Image className="welcome-logo" src="/icon.svg" alt="" width={92} height={92} priority />
          <h1>Welcome to Digital Funter</h1>
          <p>What would you like to explore today?</p>
        </div>}

        {!isWelcome && <div className="quota-panel" aria-live="polite">
          <span className="quota-dot" />
          {locked ? `Usage limit reached · Available in ${formatRemaining(remaining)}` : `${questionsLeft} of ${QUESTION_LIMIT} questions remaining · 6-hour cooldown after the fourth question`}
        </div>}

        <div className="messages" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
            <span className="message-label">{message.role === "assistant" ? "DIGITAL FUNTER" : "YOU"}</span>
            <p>{message.content}</p>
          </div>)}
          {loading && <div className="message assistant"><span className="message-label">DIGITAL FUNTER</span><p className="typing">Thinking…</p></div>}
        </div>

        <form className="composer" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="message">Write your message</label>
          <textarea id="message" value={input} onChange={(event) => setInput(event.target.value)} placeholder={locked ? `Limit reached. Wait ${formatRemaining(remaining)}` : "Ask anything…"} rows={2} maxLength={4000} disabled={loading || locked} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} />
          <button type="submit" disabled={!input.trim() || loading || locked}>{loading ? "Sending…" : locked ? "Wait" : "Send"}<span aria-hidden="true">↗</span></button>
        </form>
        <p className="note">AI-generated responses can be inaccurate. Avoid sharing sensitive personal or confidential information.</p>
      </section>

      <footer className="footer"><small>© {new Date().getFullYear()} Digital Funter · Open-source project</small></footer>
    </main>
  );
}
