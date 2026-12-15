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
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [selectedModel, setSelectedModel] = useState<AIModelId>("groq-gpt-oss-20b");

  useEffect(() => {
    async function loadModels() {
      try {
        const available = await getAIModelsList();
        setModels(available);
        const firstAvailable = available.find((model) => model.isAvailable);
        if (firstAvailable) setSelectedModel(firstAvailable.id);
      } catch {
        setModels([]);
      } finally {
        setModelsLoaded(true);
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

  const aiOff = modelsLoaded && !models.some((model) => model.isAvailable);

  return (
    <PageShell title="Tanya Satset" desc="Tanya soal tugas dan catatanmu." narrow>
      <Select label="Model" value={selectedModel} disabled={!modelsLoaded || aiOff} onChange={(e) => setSelectedModel(e.target.value as AIModelId)}>
        {models.map((m) => (
          <option key={m.id} value={m.id} disabled={!m.isAvailable}>{m.name}{m.isAvailable ? "" : " (tidak tersedia)"}</option>
        ))}
      </Select>
      {!aiOff && modelsLoaded && <p className="t-label text-text-secondary">Jika model pilihan gagal, Satset dapat memakai model cadangan.</p>}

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
              <span key={d} className="size-2 rounded-full bg-text-secondary motion-safe:animate-pulse" style={{ animationDelay: `${d * 150}ms` }} />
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
          disabled={!query.trim() || isTyping || !modelsLoaded || aiOff}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-transform active:scale-95 disabled:opacity-40"
        >
          <IconPaperPlaneRight size={22} />
        </button>
      </form>
    </PageShell>
  );

  async function handleSend(text: string) {
    if (!text.trim() || isTyping || !modelsLoaded || aiOff) return;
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
      const selectedName = models.find((model) => model.id === selectedModel)?.name;
      setMessages((prev) => [...prev, { role: "ai", content: response, modelName: selectedName ? `Pilihan: ${selectedName}` : undefined }]);
    } catch (e: any) {
      const errorMsg = e?.message || "Terjadi kendala koneksi AI.";
      setMessages((prev) => [...prev, { role: "ai", content: `Pemberitahuan: ${errorMsg}` }]);
    } finally {
      setIsTyping(false);
    }
  }
}
