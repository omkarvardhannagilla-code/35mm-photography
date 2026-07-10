"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ChatMessage } from "@/types";
import {
  EngineState,
  handleMessage,
  initialEngineState,
  submitBooking,
  welcome,
} from "@/lib/ai/engine";

interface Props {
  open: boolean;
  onClose: () => void;
}

let idSeq = 0;
const nextId = () => `m${Date.now()}-${idSeq++}`;

/** Minimal safe markdown: **bold**, *italic*, newlines. No raw HTML injection. */
function renderMd(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("*") && p.endsWith("*")) return <em key={i}>{p.slice(1, -1)}</em>;
    return <span key={i}>{p}</span>;
  });
}

export default function ChatInterface({ open, onClose }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quick, setQuick] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const engine = useRef<EngineState>(initialEngineState);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const booted = useRef(false);

  const push = useCallback((msgs: Omit<ChatMessage, "id">[]) => {
    setMessages((prev) => [...prev, ...msgs.map((m) => ({ ...m, id: nextId() }))]);
  }, []);

  useEffect(() => {
    if (open && !booted.current) {
      booted.current = true;
      const w = welcome();
      engine.current = w.state;
      setTimeout(() => {
        push(w.messages);
        setQuick(w.quickReplies ?? []);
      }, 500);
    }
    if (open) setTimeout(() => inputRef.current?.focus(), 900);
  }, [open, push]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || thinking) return;
      setInput("");
      setQuick([]);
      push([{ role: "user", content: text }]);
      setThinking(true);

      const reply = await handleMessage(text, engine.current);
      engine.current = reply.state;

      // human-feeling delay
      await new Promise((r) => setTimeout(r, 450 + Math.random() * 400));
      setThinking(false);
      push(reply.messages);
      setQuick(reply.quickReplies ?? []);

      // booking flow finished → submit to the studio
      const submitMsg = reply.messages.find(
        (m) => m.kind === "booking-card" && (m.payload as { submit?: boolean })?.submit
      );
      if (submitMsg) {
        setThinking(true);
        const done = await submitBooking(submitMsg.payload as Record<string, string>);
        engine.current = done.state;
        setThinking(false);
        push(done.messages);
        setQuick(done.quickReplies ?? []);
      }
    },
    [push, thinking]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-center justify-center p-0 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          role="dialog"
          aria-label="35mm AI assistant"
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full sm:h-[85vh] sm:max-h-[760px] sm:w-full sm:max-w-xl flex-col overflow-hidden sm:rounded-3xl border border-film-amber/15 bg-[#100e0b] shadow-[0_40px_120px_rgba(0,0,0,.7)]"
          >
            {/* header — aperture motif */}
            <header className="flex items-center gap-3 border-b border-white/5 px-5 py-4">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-film-amber/40">
                <span className="h-3 w-3 rounded-full bg-film-red animate-pulse" />
              </span>
              <div className="flex-1">
                <p className="font-display text-lg text-film-cream leading-none">35mm Assistant</p>
                <p className="font-mono text-[10px] uppercase tracking-widest2 text-film-smoke mt-1">
                  Bookings · Estimates · History
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close assistant"
                className="rounded-full p-2 text-film-smoke transition hover:bg-white/5 hover:text-film-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            {/* messages */}
            <div ref={scroller} className="chat-scroll flex-1 space-y-4 overflow-y-auto px-5 py-6">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={
                      m.role === "user"
                        ? "max-w-[82%] rounded-2xl rounded-br-md bg-film-red/90 px-4 py-3 text-sm text-film-ivory"
                        : "chat-md max-w-[86%] whitespace-pre-wrap rounded-2xl rounded-bl-md border border-white/5 bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-film-smoke"
                    }
                  >
                    {renderMd(m.content)}
                  </div>
                </motion.div>
              ))}

              {thinking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-1.5 rounded-2xl border border-white/5 bg-white/[0.04] px-4 py-3 w-fit"
                  aria-label="Assistant is typing"
                >
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-film-amber"
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.18 }}
                    />
                  ))}
                </motion.div>
              )}

              {quick.length > 0 && !thinking && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {quick.map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="rounded-full border border-film-amber/30 px-4 py-1.5 font-mono text-[11px] text-film-amber transition hover:bg-film-amber/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* composer */}
            <div className="border-t border-white/5 p-4">
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2 focus-within:border-film-amber/50">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send(input)}
                  placeholder="Type a message…"
                  aria-label="Message the assistant"
                  className="flex-1 bg-transparent py-1.5 text-sm text-film-cream placeholder:text-film-smoke/50 focus:outline-none"
                  maxLength={400}
                />
                <button
                  onClick={() => send(input)}
                  disabled={!input.trim() || thinking}
                  aria-label="Send message"
                  className="rounded-full bg-film-red p-2 text-film-ivory transition enabled:hover:scale-105 disabled:opacity-30 focus:outline-none focus-visible:ring-2 focus-visible:ring-film-amber"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
              <p className="mt-2 text-center font-mono text-[10px] text-film-smoke/50">
                Bookings are stored only on this device · Served across South India
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
