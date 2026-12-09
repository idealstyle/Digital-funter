"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type ChatMessage = { role: "assistant" | "user"; content: string };

const API_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://ideal-source-api.vercel.app").replace(/\/$/, "");
const THEME_KEY = "digital-funter-theme-v1";


export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_KEY);
    const nextTheme = storedTheme === "dark" ? "dark" : "light";
    // Restore saved appearance after hydration.
    // eslint-disable-next-line react/hooks/set-state-in-effect -- restore saved browser appearance after hydration
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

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
    if (!prompt || loading) return;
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
        throw new Error(payload.detail || `Request failed (HTTP ${response.status}). Please try again later.`);
      }
      setMessages((current) => [...current, { role: "assistant", content: payload.reply || "The service returned an empty response." }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to connect. Please check your connection and try again.";
      setMessages((current) => [...current, { role: "assistant", content: `Sorry — ${message}` }]);
    } finally {
      setLoading(false);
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

        <div className="messages" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
            <span className="message-label">{message.role === "assistant" ? "DIGITAL FUNTER" : "YOU"}</span>
            <p>{message.content}</p>
          </div>)}
          {loading && <div className="message assistant"><span className="message-label">DIGITAL FUNTER</span><p className="typing">Thinking…</p></div>}
        </div>

        <form className="composer" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="message">Write your message</label>
          <textarea id="message" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask anything…" rows={2} maxLength={4000} disabled={loading} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} />
          <button type="submit" disabled={!input.trim() || loading}>{loading ? "Sending…" : "Send"}<span aria-hidden="true">↗</span></button>
        </form>
        <p className="note">AI-generated responses can be inaccurate. Avoid sharing sensitive personal or confidential information.</p>
      </section>

      <footer className="footer"><small>© {new Date().getFullYear()} Digital Funter · Open-source project</small></footer>
    </main>
  );
}
