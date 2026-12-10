"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Citation = { title: string; url: string; source: string };
type ChatMessage = { role: "assistant" | "user"; content: string; citations?: Citation[] };
type SavedChat = { id: string; title: string; messages: ChatMessage[] };

const API_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://ideal-source-api.vercel.app").replace(/\/$/, "");
const THEME_KEY = "digital-funter-theme-v1";


export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountPanel, setAccountPanel] = useState<"auth" | "profile" | "settings">("auth");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [signedIn, setSignedIn] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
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

  const isWelcome = messages.length === 0;\n\n  useEffect(() => { localStorage.setItem("digital-funter-chats-v1", JSON.stringify(savedChats)); }, [savedChats]);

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
    const chatId = activeChatId || `${Date.now()}`;\n    const updatedMessages = [...messages, { role: "user" as const, content: prompt }];\n    setActiveChatId(chatId);\n    setSavedChats((items) => { const existing = items.find((chat) => chat.id === chatId); return existing ? items.map((chat) => chat.id === chatId ? { ...chat, messages: updatedMessages } : chat) : [{ id: chatId, title: prompt.slice(0, 60), messages: updatedMessages }, ...items]; });\n    setMessages(updatedMessages);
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
      const assistantMessage: ChatMessage = { role: "assistant", content: payload.reply || "The service returned an empty response.", citations: payload.citations || [] };\n      setMessages((current) => { const combined = [...current, assistantMessage]; setSavedChats((items) => items.map((chat) => chat.id === chatId ? { ...chat, messages: combined } : chat)); return combined; });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to connect. Please check your connection and try again.";
      const errorMessage: ChatMessage = { role: "assistant", content: `Sorry — ${message}` };\n      setMessages((current) => { const combined = [...current, errorMessage]; setSavedChats((items) => items.map((chat) => chat.id === chatId ? { ...chat, messages: combined } : chat)); return combined; });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className={`topbar ${isWelcome ? "welcome-topbar" : "conversation-topbar"}`}>
        <button className="menu-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span /><span /><span /><span className="menu-label">Menu</span>
        </button>
        <Link className="brand conversation-brand" href="/" aria-label="Digital Funter home">
          <Image className="brand-mark" src="/Firefly.png" alt="Digital Funter logo" width={40} height={40} priority />
          <span className="brand-name"><strong>DIGITAL FUNTER</strong></span>
        </Link>
        <div className="top-actions">\n          <button className="header-account-button" type="button" aria-label={signedIn ? "User profile" : "Sign up or log in"} title={signedIn ? "Profile" : "Sign up / Log in"} onClick={() => {setAccountPanel(signedIn ? "profile" : "auth");setAuthMode("login");setAccountOpen(true);}}>♙</button>\n          <button className="header-settings-button" type="button" aria-label="App settings" title="Settings" onClick={() => {setAccountPanel("settings");setAccountOpen(true);}}>⚙</button>
          <button className="new-chat" type="button" onClick={startNewChat} aria-label="Start a new chat"><span className="new-chat-plus">+</span><span className="new-chat-label">New Chat</span></button>
          <button className="theme-toggle" type="button" onClick={() => setTheme((current) => current === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}>{theme === "light" ? "☾" : "☀"}</button>
        </div>
      </header>

      <div className={`sidebar-backdrop ${menuOpen ? "sidebar-open" : "sidebar-closed"}`} onClick={() => setMenuOpen(false)}>
        <aside className="app-sidebar" aria-label="Digital Funter navigation" onClick={(event) => event.stopPropagation()}>
          <div className="sidebar-top"><span className="sidebar-heading">MENU</span><button type="button" className="sidebar-close" aria-label="Close sidebar" onClick={() => setMenuOpen(false)}>×</button></div>
          <button className="auth-entry" type="button" onClick={() => {setAccountPanel(signedIn ? "profile" : "auth");setAuthMode("login");setAccountOpen(true);setMenuOpen(false);}}><span className="auth-entry-icon">♙</span><span>{signedIn ? "User Profile" : "Sign up / Log in"}</span></button>
          {signedIn && <div className="sidebar-account-tools"><button className="account-icon-button" type="button" title="Profile" aria-label="Profile" onClick={() => {setAccountPanel("profile");setAccountOpen(true);setMenuOpen(false);}}>♙</button><button className="account-icon-button" type="button" title="App Settings" aria-label="App Settings" onClick={() => {setAccountPanel("settings");setAccountOpen(true);setMenuOpen(false);}}>⚙ <span>Settings</span></button></div>}
          <button className="sidebar-new-chat" type="button" onClick={startNewChat}>＋ <span>New Chat</span></button>
          <button className="upgrade-button" type="button" onClick={() => { window.location.href = "/pricing"; }}>✦ <span>Upgrade</span></button>
          <nav className="sidebar-nav chat-history-nav" aria-label="Previous chats">
            <p className="sidebar-section-label">PREVIOUS CHATS</p>
            {savedChats.length === 0 ? <p className="history-empty">Your previous chats will appear here.</p> : savedChats.map((chat) => <button type="button" className={activeChatId === chat.id ? "history-item active" : "history-item"} key={chat.id} onClick={() => { if (messages.length && activeChatId) setSavedChats((items) => items.map((saved) => saved.id === activeChatId ? { ...saved, messages } : saved)); setMessages(chat.messages); setActiveChatId(chat.id); setMenuOpen(false); }}>{chat.title}</button>)}
          </nav>
        </aside>
      </div>

      <section className={`chat-card ${isWelcome ? "welcome-state" : "conversation-state"}`} aria-label="Digital Funter AI chat">
        {isWelcome && <div className="welcome-center">
          <Image className="welcome-logo" src="/Firefly.png" alt="" width={92} height={92} priority />
          <h1>Welcome to Digital Funter</h1>
          <p>What would you like to explore today?</p>\n          <div className="welcome-intro"><h2>Meet Digital Funter — Your AI Assistant</h2><p>Digital Funter is an open-source AI assistant designed to help you explore knowledge, research topics, learn new skills, and turn ideas into action. Ask in natural language to get explanations, creative support, and research-backed responses with source links when available.</p><div className="welcome-capabilities"><span>✦ Everyday questions</span><span>⌕ Research with sources</span><span>▤ Learning & explanations</span><span>✧ Ideas & creativity</span></div><p className="welcome-howto"><strong>How to get started:</strong> Type your question in the box below and press Enter or tap Send. Be as specific as you like; you can ask follow-up questions to explore further.</p></div>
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

      </section>

      {accountOpen && <div className="account-modal-backdrop" role="presentation" onClick={() => setAccountOpen(false)}><section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-modal-title" onClick={(event) => event.stopPropagation()}><button className="account-modal-close" type="button" aria-label="Close" onClick={() => setAccountOpen(false)}>×</button>{accountPanel === "auth" ? <><div className="account-modal-mark">DF</div><h2 id="account-modal-title">{authMode === "login" ? "Welcome back" : "Create your account"}</h2><p className="account-modal-subtitle">{authMode === "login" ? "Log in to Digital Funter" : "Sign up to personalize your experience"}</p><form className="account-form" onSubmit={(event) => {event.preventDefault();setSignedIn(true);setAccountOpen(false);}}>{authMode === "signup" && <label>Full name<input required autoComplete="name" value={profileName} onChange={(event) => setProfileName(event.target.value)} placeholder="Your name" /></label>}<label>Email address<input required type="email" autoComplete="email" value={profileEmail} onChange={(event) => setProfileEmail(event.target.value)} placeholder="you@example.com" /></label><label>Password<input required type="password" minLength={8} autoComplete={authMode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" /></label><button className="account-primary-button" type="submit">{authMode === "login" ? "Log in" : "Create account"}</button></form><p className="account-switch">{authMode === "login" ? "Don't have an account?" : "Already have an account?"} <button type="button" onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>{authMode === "login" ? "Sign up" : "Log in"}</button></p><p className="account-terms">By continuing, you agree to our Terms and Privacy Policy.</p></> : accountPanel === "profile" ? <><h2 id="account-modal-title">Your profile</h2><p className="account-modal-subtitle">Manage your personal details</p><form className="account-form" onSubmit={(event) => {event.preventDefault();setAccountOpen(false);}}><label>Full name<input value={profileName} onChange={(event) => setProfileName(event.target.value)} placeholder="Your name" /></label><label>Email address<input type="email" value={profileEmail} onChange={(event) => setProfileEmail(event.target.value)} placeholder="you@example.com" /></label><label>Country / Region<input defaultValue="Pakistan" /></label><label>Preferred language<select defaultValue="English"><option>English</option><option>Urdu</option></select></label><button className="account-primary-button" type="submit">Save profile</button><button className="account-secondary-button" type="button" onClick={() => {setSignedIn(false);setAccountPanel("auth");setAuthMode("login");}}>Log out</button></form></> : <><h2 id="account-modal-title">App settings</h2><p className="account-modal-subtitle">Customize Digital Funter</p><div className="settings-list"><label className="setting-row"><span><strong>Appearance</strong><small>Choose light or dark theme</small></span><select value={theme} onChange={(event) => setTheme(event.target.value as "light" | "dark")}><option value="light">Light</option><option value="dark">Dark</option></select></label><label className="setting-row"><span><strong>Language</strong><small>Interface and preferred response language</small></span><select defaultValue="English"><option>English</option><option>Urdu</option></select></label><label className="setting-row"><span><strong>Personalized responses</strong><small>Allow preferences to tailor answers</small></span><input type="checkbox" defaultChecked /></label><label className="setting-row"><span><strong>Chat history</strong><small>Save conversations to your account</small></span><input type="checkbox" defaultChecked /></label><label className="setting-row"><span><strong>Notifications</strong><small>Product updates and announcements</small></span><input type="checkbox" /></label><label className="setting-row"><span><strong>Privacy</strong><small>Review data and privacy controls</small></span><Link href="/privacy" onClick={() => setAccountOpen(false)}>Review ↗</Link></label><label className="setting-row"><span><strong>Safety</strong><small>Safety standards and controls</small></span><Link href="/safety" onClick={() => setAccountOpen(false)}>Review ↗</Link></label><label className="setting-row"><span><strong>Accessibility</strong><small>Accessibility information</small></span><Link href="/accessibility" onClick={() => setAccountOpen(false)}>Review ↗</Link></label></div><button className="account-primary-button settings-done" type="button" onClick={() => setAccountOpen(false)}>Done</button></>}</section></div>}

    </main>
  );
}
