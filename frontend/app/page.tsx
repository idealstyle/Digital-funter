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
  const welcomeMessage: ChatMessage = { role: "assistant", content: "Welcome to IDEAL SOURCE ✨\n\nI’m glad you’re here. What would you like to explore today?" };
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [quota, setQuota] = useState<Quota>({ count: 0, blockedUntil: 0 });
  const [clock, setClock] = useState(Date.now());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("ideal-source-theme");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    setQuota(readQuota());
    const tick = window.setInterval(() => setClock(Date.now()), 1000);
    const isWelcome = messages.length === 1 && messages[0].role === "assistant" && messages[0].content === welcomeMessage.content;

  return (
    <main className="shell">
      <header className="topbar">
        <button className="menu-toggle" type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span></span><span></span><span></span><span className="menu-label">Menu</span>
        </button>
        <a className="brand" href="/" aria-label="IDEAL SOURCE home">
          <img className="brand-mark" src="/icon.svg" alt="IDEAL SOURCE logo" width={40} height={40} />
          <span className="brand-name"><strong>IDEAL SOURCE</strong></span>
        </a>
        <div className="top-actions">
          <button className="new-chat" type="button" onClick={() => { if (!loading) { setMessages([welcomeMessage]); setInput(""); setMenuOpen(false); } }} aria-label="New chat"><span className="new-chat-plus">+</span><span className="new-chat-label">New Chat</span></button>
          <button className="theme-toggle" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle light or dark mode">{theme === "light" ? "☾" : "☀"}</button>
        </div>
      </header>
      {menuOpen && <nav className="top-menu" aria-label="Main menu">
        <a href="/open-development">Open Development</a><a href="/privacy">Privacy</a><a href="/safety">Safety</a><a href="/accessibility">Accessibility</a>
      </nav>}
      <section className={`chat-card ${isWelcome ? "welcome-state" : "conversation-state"}`} aria-label="IDEAL SOURCE chat">
        {isWelcome && <div className="welcome-center">
          <img className="welcome-logo" src="/icon.svg" alt="IDEAL SOURCE logo" width={92} height={92} />
          <h1>Welcome to IDEAL SOURCE</h1>
          <p>I’m glad you’re here. What would you like to explore today?</p>
        </div>}
        {!isWelcome && <div className="quota-panel" aria-live="polite"><span className="quota-dot" />{locked ? `Limit reached · Available in ${remainingLabel(remaining)}` : `${questionsLeft} of 4 questions remaining · Resets after 6 hours once limit is reached`}</div>}
        <div className="messages" aria-live="polite">
          {!isWelcome && messages.map((message, index) => <div className={`message ${message.role}`} key={index}><span className="message-label">{message.role === "assistant" ? "IDEAL SOURCE" : "YOU"}</span><p>{message.content}</p></div>)}
          {loading && <div className="message assistant"><span className="message-label">IDEAL SOURCE</span><p className="typing">Thinking…</p></div>}
        </div>
        <form className="composer" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="message">Write your message</label>
          <textarea id="message" value={input} onChange={(event) => setInput(event.target.value)} placeholder={locked ? `Limit reached. Wait ${remainingLabel(remaining)}` : "Ask anything…"} rows={2} maxLength={4000} disabled={loading || locked || questionsLeft <= 0} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} />
          <button type="submit" disabled={!input.trim() || loading || locked || questionsLeft <= 0}>{loading ? "Sending…" : locked ? "Wait" : "Send"}<span aria-hidden="true">↗</span></button>
        </form>
        <p className="note">Messages are sent to the configured API. Please avoid sharing sensitive personal information.</p>
      </section>
      <footer className="footer"><small>Copyright © {new Date().getFullYear()} Ideal Source | Designed By Digital Funter</small></footer>
    </main>
  );}
