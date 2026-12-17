import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, X } from 'lucide-react';

const STORAGE_KEY = 'suman-ai-chat-v1';

const GREETING = {
  role: 'assistant',
  content:
    "Hi! 👋 I'm Suman AI, Suman's assistant. Ask me anything about his work, projects, skills, experience, or how to hire him.",
};

const suggestions = [
  'What does Suman do?',
  'Show me his best projects',
  'What skills does he have?',
  'How can I hire him?',
];

const loadMessages = () => {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) {
      return saved.filter((m) => m && typeof m.content === 'string' && (m.role === 'user' || m.role === 'assistant'));
    }
  } catch {
    /* ignore broken storage */
  }
  return [GREETING];
};

const TypingDots = () => (
  <span className="chat-dots" aria-label="Suman AI is typing">
    <i />
    <i />
    <i />
  </span>
);

const BotFace = ({ size = 18 }) => (
  <span className="chat-bot" style={{ width: size + 12, height: size + 12 }}>
    <span role="img" aria-hidden="true" style={{ fontSize: size }}>
      🤖
    </span>
  </span>
);

const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      /* storage may be full or blocked */
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 260);
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const send = async (text) => {
    const question = (text ?? input).trim();
    if (!question || loading) return;

    setError('');
    setInput('');
    const nextMessages = [...messages, { role: 'user', content: question }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(-12).map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) {
        const reason = data.error === 'not_configured' ? 'not_configured' : 'failed';
        throw new Error(reason);
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setError(
        err?.message === 'not_configured'
          ? "The AI chat is not switched on yet. Please email Suman at beingsuman10@gmail.com."
          : "Sorry, I could not answer right now. Please try again, or email Suman at beingsuman10@gmail.com.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    send();
  };

  return (
    <div className="chat-wrap">
      <AnimatePresence>
        {open && (
          <motion.section
            key="chat-panel"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="chat-panel"
            aria-label="Chat with Suman AI"
          >
            <header className="chat-head">
              <div className="flex items-center gap-3">
                <BotFace size={22} />
                <div className="leading-tight">
                  <p className="text-[1.02rem] font-bold tracking-[-0.01em] text-ink">Suman AI</p>
                  <p className="flex items-center gap-1.5 text-[0.74rem] text-[color:var(--text-2)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--success)]" />
                    Suman&rsquo;s AI assistant
                  </p>
                </div>
              </div>
              <button type="button" className="chat-close" aria-label="Close chat" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
            </header>

            <div className="chat-list" ref={listRef}>
              {messages.map((message, index) => (
                <motion.div
                  key={`${index}-${message.role}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`chat-row ${message.role === 'user' ? 'is-user' : 'is-bot'}`}
                >
                  <div className={`chat-bubble ${message.role === 'user' ? 'is-user' : 'is-bot'}`}>{message.content}</div>
                </motion.div>
              ))}

              {messages.length === 1 && !loading && (
                <div className="chat-suggest">
                  {suggestions.map((item) => (
                    <button key={item} type="button" className="chat-chip" onClick={() => send(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="chat-row is-bot">
                  <div className="chat-bubble is-bot">
                    <TypingDots />
                  </div>
                </div>
              )}

              {error && <p className="chat-error">{error}</p>}
            </div>

            <form className="chat-form" onSubmit={handleSubmit}>
              <div className="chat-input-row">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about Suman..."
                  aria-label="Ask about Suman"
                  maxLength={600}
                  autoComplete="off"
                />
                <button type="submit" className="chat-send" aria-label="Send message" disabled={loading || !input.trim()}>
                  <ArrowUp size={18} strokeWidth={2.4} />
                </button>
              </div>
              <p className="chat-note">AI answers from Suman&rsquo;s data — may be imperfect.</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.97 }}
        className="chat-fab"
        aria-label={open ? 'Close chat with Suman AI' : 'Chat with Suman AI'}
        aria-expanded={open}
      >
        <BotFace size={20} />
        <span>
          {open ? 'Close chat' : 'Chat with '}
          {!open && <b className="g-text">Suman AI</b>}
        </span>
      </motion.button>
    </div>
  );
};

export default ChatWidget;
