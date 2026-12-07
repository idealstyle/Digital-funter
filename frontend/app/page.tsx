"use client";

import { FormEvent, useState } from "react";

type ChatMessage = {
  role: "assistant" | "user";
  content: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://ideal-source-api.vercel.app";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I’m IDEAL SOURCE. Ask me a question to try the assistant. Responses require the API server and a configured AI model to be available.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading) return;

    setMessages((current) => [...current, { role: "user", content: message }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(`API returned HTTP ${response.status}`);
      }

      const data: { reply: string } = await response.json();
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "I could not reach the API. Please make sure the backend is running at " +
            API_URL +
            " and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="IDEAL SOURCE home">
          <img className="brand-mark" src="/icon.svg" alt="IS logo" width={46} height={46} />
          <span>
            <strong>IDEAL SOURCE</strong>
            <small>Intelligence for Everyone. Knowledge Without Borders.</small>
          </span>
        </a>
        <span className="status"><i /> Prototype</span>
      </header>

      <section className="hero">
        <p className="eyebrow">OPEN-SOURCE AI ASSISTANT</p>
        <h1>Knowledge should be <em>accessible to everyone.</em></h1>
        <p className="intro">
          A growing assistant for learning, research, planning, and everyday questions.
        </p>
      </section>

      <section className="chat-card" aria-label="IDEAL SOURCE chat">
        <div className="chat-heading">
          <div>
            <h2>Conversation</h2>
            <p>Local AI chat</p>
          </div>
          <span className="secure-label">Foundation stage</span>
        </div>

        <div className="messages" aria-live="polite">
          {messages.map((message, index) => (
            <div className={`message ${message.role}`} key={index}>
              <span className="message-label">
                {message.role === "assistant" ? "IDEAL SOURCE" : "YOU"}
              </span>
              <p>{message.content}</p>
            </div>
          ))}
          {loading && (
            <div className="message assistant">
              <span className="message-label">IDEAL SOURCE</span>
              <p className="typing">Contacting API…</p>
            </div>
          )}
        </div>

        <form className="composer" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="message">Write your message</label>
          <textarea
            id="message"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask IDEAL SOURCE a question…"
            rows={2}
            maxLength={4000}
            disabled={loading}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <button type="submit" disabled={!input.trim() || loading}>
            {loading ? "Sending…" : "Send"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>
        <p className="note">
          Early-access build: messages are sent to your configured API server. Availability depends on your backend and model setup.
        </p>
      </section>

      <footer>
        <span>IDEAL SOURCE</span>
        <span>Open development · Privacy · Safety · Accessibility</span>
      </footer>
    </main>
  );
}
