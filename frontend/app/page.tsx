"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Citation = { title: string; url: string; source: string };
type ChatMessage = { role: "assistant" | "user"; content: string; citations?: Citation[] };

const API_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://ideal-source-api.vercel.app").replace(/\/$/, "");
const THEME_KEY = "digital-funter-theme-v1";


export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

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
      const payload = await response.json().catch(() => ({})) as { reply?: string; detail?: string; status?: string; citations?: Citation[] };
      if (!response.ok) {
        throw new Error(payload.detail || `Request failed (HTTP ${response.status}). Please try again later.`);
      }
      setMessages((current) => [...current, { role: "assistant", content: payload.reply || "The service returned an empty response.", citations: payload.citations || [] }]);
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
          <Image className="brand-mark" src="/digital-funter-mark.svg" alt="Digital Funter logo" width={40} height={40} priority />
          <span className="brand-name"><strong>DIGITAL FUNTER</strong></span>
        </Link>
        <div className="top-actions">
          <button className="new-chat" type="button" onClick={startNewChat} aria-label="Start a new chat"><span className="new-chat-plus">+</span><span className="new-chat-label">New Chat</span></button>
          <button className="theme-toggle" type="button" onClick={() => setTheme((current) => current === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}>{theme === "light" ? "☾" : "☀"}</button>
        </div>
      </header>

      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)}>
        <aside className="app-sidebar" aria-label="Digital Funter navigation" onClick={(event) => event.stopPropagation()}>
          <div className="sidebar-top"><Link href="/" className="sidebar-brand" onClick={() => setMenuOpen(false)}><Image src="/digital-funter-mark.svg" alt="" width={32} height={32}/><strong>Digital Funter</strong></Link><button type="button" className="sidebar-close" aria-label="Close sidebar" onClick={() => setMenuOpen(false)}>×</button></div>
          <button className="sidebar-new-chat" type="button" onClick={() => { startNewChat(); setMenuOpen(false); }}>＋ <span>New Chat</span></button>
          <nav className="sidebar-nav">
            <Link className={pathname === "/account" ? "active" : ""} href="/account" onClick={() => setMenuOpen(false)}>♙ <span>Sign in / Account</span></Link>
            <p className="sidebar-section-label">AI ASSISTANT</p>
            <Link className={pathname === "/" ? "active" : ""} href="/" onClick={() => setMenuOpen(false)}>⌂ <span>Chat Assistant</span></Link>
            <Link className={pathname === "/features" ? "active" : ""} href="/features" onClick={() => setMenuOpen(false)}>✦ <span>All Features</span></Link>
            <Link className={pathname === "/research" ? "active" : ""} href="/research" onClick={() => setMenuOpen(false)}>⌕ <span>Deep Research</span></Link>
            <Link className={pathname === "/api-integrations" ? "active" : ""} href="/api-integrations" onClick={() => setMenuOpen(false)}>⌘ <span>API Integrations</span></Link>
            <Link className={pathname === "/roadmap" ? "active" : ""} href="/roadmap" onClick={() => setMenuOpen(false)}>▤ <span>Roadmap</span></Link>
            <p className="sidebar-section-label">PLATFORM</p>
            <Link className={pathname === "/advertise" ? "active" : ""} href="/advertise" onClick={() => setMenuOpen(false)}>▣ <span>Advertise with us</span></Link>
            <Link className={pathname === "/pricing" ? "active" : ""} href="/pricing" onClick={() => setMenuOpen(false)}>◈ <span>Plans & Pricing</span></Link>
            <Link className={pathname === "/about" ? "active" : ""} href="/about" onClick={() => setMenuOpen(false)}>ⓘ <span>About Digital Funter</span></Link>
            <Link className={pathname === "/help" ? "active" : ""} href="/help" onClick={() => setMenuOpen(false)}>？ <span>Help Center</span></Link>
            <p className="sidebar-section-label">POLICIES & COMMUNITY</p>
            <Link href="/open-development" onClick={() => setMenuOpen(false)}>⌘ <span>Open Development</span></Link>
            <Link href="/privacy" onClick={() => setMenuOpen(false)}>♧ <span>Privacy</span></Link>
            <Link href="/safety" onClick={() => setMenuOpen(false)}>◇ <span>Safety</span></Link>
            <Link href="/accessibility" onClick={() => setMenuOpen(false)}>◎ <span>Accessibility</span></Link>
            <a href="https://github.com/idealstyle/Digital-funter" target="_blank" rel="noreferrer">↗ <span>GitHub Repository</span></a>
          </nav>
          <div className="sidebar-bottom"><span>Pakistan-first AI platform</span><small>© {new Date().getFullYear()} Digital Funter</small></div>
        </aside>
      </div>}

      <section className={`chat-card ${isWelcome ? "welcome-state" : "conversation-state"}`} aria-label="Digital Funter AI chat">
        {isWelcome && <div className="welcome-center">
          <Image className="welcome-logo" src="/digital-funter-mark.svg" alt="" width={92} height={92} priority />
          <h1>Welcome to Digital Funter</h1>
          <p>What would you like to explore today?</p>
        </div>}

        <div className="messages" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
            <span className="message-label">{message.role === "assistant" ? "DIGITAL FUNTER" : "YOU"}</span>
            <p>{message.content}</p>{message.citations && message.citations.length > 0 && <div className="message-citations"><strong>Sources consulted</strong><ul>{message.citations.map((citation, citationIndex) => <li key={`${citation.url}-${citationIndex}`}><a href={citation.url} target="_blank" rel="noreferrer">{citation.title}</a> <small>({citation.source})</small></li>)}</ul></div>}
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
