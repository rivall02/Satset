"use client";

import { motion } from "motion/react";
import { useState, useEffect, useRef } from "react";
import { askAI, getAIModelsList } from "@/lib/actions";
import type { AIModelId, AIModelOption } from "@/lib/ai";
import { Select } from "@/components/ui/form";
import { IconInfo, IconPaperPlaneRight, IconSparkle } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";

type Message = { role: "user" | "ai"; content: string; modelName?: string };

export default function AIPage() {
  const [query, setQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [models, setModels] = useState<AIModelOption[]>([]);
  const [selectedModel, setSelectedModel] = useState<AIModelId>("groq-gpt-oss-20b");

  useEffect(() => {
    async function loadModels() {
      try {
        const available = await getAIModelsList();
        setModels(available);
      } catch {
        // Fallback default models
      }
    }
    loadModels();
  }, []);

  const suggestions = [
    "Rangkum materi Struktur Data & Algoritma",
    "Bantu breakdown tugas proyek pemrograman ke to-do list",
    "Carikan jadwal belajar 2 jam fokus hari ini",
  ];
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (messages.length > 0) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping]);

  const modelTabs = [
    {
      id: "groq-gpt-oss-20b" as AIModelId,
      name: "GPT-OSS 20B",
      badge: "Super Cepat",
    },
    {
      id: "gemini-2.5-flash" as AIModelId,
      name: "Gemini 2.5 Flash",
      badge: "Multimodal",
    },
    {
      id: "mimo-v2.5" as AIModelId,
      name: "Mimo v2.5",
      badge: "Deep Reasoning",
    },
  ];

  const aiOff = models.length > 0 && models.every((m) => !m.isAvailable);

  return (
    <PageShell title="Tanya Satset" desc="Tanya soal tugas dan catatanmu." narrow>
      <Select label="Model" value={selectedModel} onChange={(e) => setSelectedModel(e.target.value as AIModelId)}>
        {modelTabs.map((m) => (
          <option key={m.id} value={m.id}>{m.name} ({m.badge})</option>
        ))}
      </Select>

      <div className="flex flex-col gap-3" aria-live="polite">
        {aiOff && (
          <div className="flex flex-col items-center gap-2 rounded-md border border-line bg-surface p-5 text-center">
            <IconInfo size={28} />
            <p className="t-title">Asisten AI belum tersedia saat ini.</p>
            <p className="t-body text-text-secondary">Tugas, jadwal, dan catatan tetap bisa dipakai seperti biasa.</p>
          </div>
        )}
        {messages.length === 0 && (
          <div className="flex flex-col gap-3">
            <p className="t-label text-text-secondary">Coba mulai dari sini</p>
            {suggestions.map((item, i) => (
              <motion.button
                key={item}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
                onClick={() => handleSend(item)}
                className="flex items-center gap-2.5 rounded-md border border-line bg-surface p-3.5 text-left font-semibold transition-colors hover:border-text-secondary"
              >
                <IconSparkle size={20} className="shrink-0" />
                {item}
              </motion.button>
            ))}
          </div>
        )}
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={
              msg.role === "user"
                ? "ml-auto max-w-[85%] rounded-[18px_18px_4px_18px] bg-accent px-4 py-3 text-on-accent"
                : "mr-auto max-w-[88%] rounded-[18px_18px_18px_4px] bg-surface px-4 py-3"
            }
          >
            <p className="t-body whitespace-pre-wrap">{msg.content}</p>
            {msg.modelName && <p className="t-label mt-2 text-text-secondary">Satset · {msg.modelName}</p>}
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex w-fit items-center gap-2 rounded-[18px_18px_18px_4px] bg-surface px-4 py-3">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2 animate-bounce rounded-full bg-text-secondary" style={{ animationDelay: `${d * 150}ms` }} />
            ))}
            <span className="t-label text-text-secondary">Satset sedang mengetik...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(query);
        }}
        className="sticky bottom-24 flex items-center gap-2 rounded-full border-[1.5px] border-text-secondary bg-surface p-1 pl-4 md:bottom-6"
      >
        <input
          type="text"
          aria-label="Pertanyaan"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tanya apa saja soal belajarmu..."
          className="h-12 min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:text-text-secondary"
        />
        <button
          type="submit"
          aria-label="Kirim"
          disabled={!query.trim() || isTyping}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-transform active:scale-95 disabled:opacity-40"
        >
          <IconPaperPlaneRight size={22} />
        </button>
      </form>
    </PageShell>
  );

  async function handleSend(text: string) {
    if (!text.trim() || isTyping) return;
    if (text.trim().length < 2) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Silakan masukkan pertanyaan yang lebih spesifik (minimal 2 karakter)." },
      ]);
      return;
    }

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setQuery("");
    setIsTyping(true);

    try {
      const response = await askAI(text, selectedModel);
      const activeModelLabel =
        selectedModel === "groq-gpt-oss-20b"
          ? "Groq / GPT-OSS 20B"
          : selectedModel === "gemini-2.5-flash"
          ? "Google Gemini 2.5 Flash"
          : "Mimo v2.5";

      setMessages((prev) => [...prev, { role: "ai", content: response, modelName: activeModelLabel }]);
    } catch (e: any) {
      const errorMsg = e?.message || "Terjadi kendala koneksi AI.";
      setMessages((prev) => [...prev, { role: "ai", content: `Pemberitahuan: ${errorMsg}` }]);
    } finally {
      setIsTyping(false);
    }
  }
}
