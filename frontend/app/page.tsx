"use client";

import { FormEvent, useEffect, useState } from "react";

type ChatMessage = { role: "assistant" | "user"; content: string };
const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://ideal-source-api.vercel.app";
const LIMIT = 4;
const WINDOW_MS = 6 * 60 * 60 * 1000;
const STORE_KEY = "ideal-source-quota-v1";
type Quota = { count: number; blockedUntil: number };

function readQuota(): Quota {
  if (typeof window === "undefined") return { count: 0, blockedUntil: 0 };
  try {
    const value = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") as Partial<Quota>;
    if (value.blockedUntil && Date.now() >= value.blockedUntil) {
      localStorage.removeItem(STORE_KEY);
      return { count: 0, blockedUntil: 0 };
    }
    return { count: value.count || 0, blockedUntil: value.blockedUntil || 0 };
  } catch { return { count: 0, blockedUntil: 0 }; }
}

function remainingLabel(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours ? `${hours}h` : "", minutes ? `${minutes}m` : "", `${seconds}s`].filter(Boolean).join(" ");
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hello! I’m IDEAL SOURCE. Ask me a question to try the assistant." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [quota, setQuota] = useState<Quota>({ count: 0, blockedUntil: 0 });
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    const savedTheme = localStorage.getItem("ideal-source-theme");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    setQuota(readQuota());
    const tick = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ideal-source-theme", theme);
  }, [theme]);

  const locked = quota.blockedUntil > clock;
  const remaining = locked ? quota.blockedUntil - clock : 0;
  const questionsLeft = locked ? 0 : Math.max(0, LIMIT - quota.count);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading || locked || questionsLeft <= 0) return;
    setMessages((current) => [...current, { role: "user", content: message }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 429) {
        const retryMs = Number(response.headers.get("Retry-After") || data.retry_after_seconds || 21600) * 1000;
        const next = { count: LIMIT, blockedUntil: Date.now() + retryMs };
        setQuota(next); localStorage.setItem(STORE_KEY, JSON.stringify(next));
        setMessages((current) => [...current, { role: "assistant", content: "Your 4-question limit is reached. You can ask again after " + remainingLabel(retryMs) + "." }]);
        return;
      }
      if (!response.ok) throw new Error(data.detail || `API returned HTTP ${response.status}`);
      const nextCount = quota.count + 1;
      const next = nextCount >= LIMIT ? { count: LIMIT, blockedUntil: Date.now() + WINDOW_MS } : { count: nextCount, blockedUntil: 0 };
      setQuota(next); localStorage.setItem(STORE_KEY, JSON.stringify(next));
      setMessages((current) => [...current, { role: "assistant", content: data.reply || "The API returned an empty reply." }]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown network error";
      setMessages((current) => [...current, { role: "assistant", content: "API request failed: " + detail + ". Please check the backend connection and try again." }]);
    } finally { setLoading(false); }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="IDEAL SOURCE home">
          <img className="brand-mark" src="/icon.svg" alt="IS logo" width={46} height={46} />
          <span><strong>IDEAL SOURCE</strong><small>Intelligence for Everyone. Knowledge Without Borders.</small></span>
        </a>
        <div className="top-actions">
          <span className="status"><i /> Prototype</span>
          <button className="theme-toggle" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle light or dark mode">{theme === "light" ? "☾ Dark" : "☀ Light"}</button>
        </div>
      </header>
      <section className="hero">
        <p className="eyebrow">OPEN-SOURCE AI ASSISTANT</p>
        <h1>Knowledge should be <em>accessible to everyone.</em></h1>
        <p className="intro">A growing assistant for learning, research, planning, and everyday questions.</p>
      </section>
      <section className="chat-card" aria-label="IDEAL SOURCE chat">
        <div className="chat-heading"><div><h2>Conversation</h2><p>AI assistant · Early access</p></div><span className="secure-label">Foundation stage</span></div>
        <div className="quota-panel" aria-live="polite"><span className="quota-dot" />{locked ? `Limit reached · Available in ${remainingLabel(remaining)}` : `${questionsLeft} of 4 questions remaining · Resets after 6 hours once limit is reached`}</div>
        <div className="messages" aria-live="polite">
          {messages.map((message, index) => <div className={`message ${message.role}`} key={index}><span className="message-label">{message.role === "assistant" ? "IDEAL SOURCE" : "YOU"}</span><p>{message.content}</p></div>)}
          {loading && <div className="message assistant"><span className="message-label">IDEAL SOURCE</span><p className="typing">Thinking…</p></div>}
        </div>
        <form className="composer" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="message">Write your message</label>
          <textarea id="message" value={input} onChange={(event) => setInput(event.target.value)} placeholder={locked ? `Limit reached. Wait ${remainingLabel(remaining)}` : "Ask IDEAL SOURCE a question…"} rows={2} maxLength={4000} disabled={loading || locked || questionsLeft <= 0} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} />
          <button type="submit" disabled={!input.trim() || loading || locked || questionsLeft <= 0}>{loading ? "Sending…" : locked ? "Wait" : "Send"}<span aria-hidden="true">↗</span></button>
        </form>
        <p className="note">Messages are sent to the configured API. Please avoid sharing sensitive personal information.</p>
      </section>
      <footer className="footer">
        <div className="footer-brand"><strong>IDEAL SOURCE</strong></div>
        <nav aria-label="Footer pages"><a href="/open-development">Open Development</a><a href="/privacy">Privacy</a><a href="/safety">Safety</a><a href="/accessibility">Accessibility</a></nav>
        <small>Copyright © {new Date().getFullYear()} Ideal Source | Designed By Digital Funter</small>
      </footer>
    </main>
  );
}
