"use client";

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { toast } from "sonner";
import {
  getRandomNoteSummary,
  getUserProfile,
  getUpcomingTasks,
  getTodaySchedule,
  getRecentNotes,
  updateContextMode,
  getStudySessions,
  createStudySession,
  setActiveSession,
  deleteStudySession,
  getDashboardInsight,
} from "@/lib/actions";
import {
  Lightning,
  CheckSquare,
  CalendarDots,
  Notebook,
  Brain,
  ArrowRight,
  Clock,
  Trophy,
  Plus,
  CaretDown,
  CaretUp,
  Stack,
  Trash,
  Check,
  GraduationCap,
} from "@phosphor-icons/react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Sticker } from "@/components/ui/decor";
import { Modal } from "@/components/ui/dialog";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { ArrowBadge, FolderCard } from "@/components/ui/folder-card";
import { Checkbox, Input } from "@/components/ui/form";
import { DisplayHeading, KeyWord } from "@/components/ui/heading";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ScheduleRow, TaskRow } from "@/components/ui/rows";

export default function DashboardPage() {
  const greeting = getGreeting();
  const [aiInsight, setAiInsight] = useState<{ title: string; summary: string; source?: string } | null>(null);
  const [userProfile, setUserProfile] = useState<{
    name: string | null;
    email: string | null;
    xp: number;
    level: number;
    contextMode: string;
    subscriptionPlan: string;
    activeSessionId: string | null;
  } | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiInsightExpanded, setAiInsightExpanded] = useState(true);
  // Study Session State
  const [sessions, setSessions] = useState<any[]>([]);
  const [activeSession, setActiveSessionState] = useState<any>(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showNewSession, setShowNewSession] = useState(false);
  const [newSessionName, setNewSessionName] = useState("");
  const [newSessionStart, setNewSessionStart] = useState("");
  const [newSessionEnd, setNewSessionEnd] = useState("");
  const [newSessionAllTime, setNewSessionAllTime] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [insight, profile, upcoming, today, recent, studySessions] = await Promise.all([
          getDashboardInsight(),
          getUserProfile(),
          getUpcomingTasks(),
          getTodaySchedule(),
          getRecentNotes(),
          getStudySessions(),
        ]);

        setAiInsight(insight as any);
        if (profile) {
          setUserProfile(profile as any);
          // Find active session
          const activeId = (profile as any).activeSessionId;
          if (activeId && studySessions) {
            const active = studySessions.find((s: any) => s.id === activeId);
            setActiveSessionState(active || null);
          }
        }
        setTasks(upcoming || []);
        setSchedule(today || []);
        setNotes(recent || []);
        setSessions(studySessions || []);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const level = userProfile?.level || 1;
  const xp = userProfile?.xp || 0;
  const xpForNextLevel = 1000;
  const xpProgress = Math.min(100, Math.round(((xp % xpForNextLevel) / xpForNextLevel) * 100));
  const contextMode = userProfile?.contextMode || "NORMAL";
  const displayName = userProfile?.name || "Mahasiswa";

  const handleSetContext = async (mode: string) => {
    setUserProfile((prev) => (prev ? { ...prev, contextMode: mode } : null));
    try {
      await updateContextMode(mode);
      toast.success(`Mode perkuliahan diubah ke: ${mode}`);
    } catch (e: any) {
      toast.error(e.message || "Gagal mengubah mode perkuliahan.");
    }
  };

  // Session handlers
  const handleCreateSession = async () => {
    if (!newSessionName.trim()) {
      toast.error("Nama sesi tidak boleh kosong.");
      return;
    }
    try {
      const newSession = await createStudySession({
        name: newSessionName.trim(),
        startDate: newSessionStart || undefined,
        endDate: newSessionAllTime ? undefined : newSessionEnd || undefined,
        isAllTime: newSessionAllTime,
      });
      setSessions((prev) => [newSession, ...prev]);
      if (!activeSession) {
        setActiveSessionState(newSession);
        await setActiveSession(newSession.id);
      }
      setShowNewSession(false);
      setNewSessionName("");
      setNewSessionStart("");
      setNewSessionEnd("");
      setNewSessionAllTime(false);
      toast.success(`Sesi "${newSession.name}" berhasil dibuat!`);
    } catch (e: any) {
      toast.error(e.message || "Gagal membuat sesi.");
    }
  };

  const handleSwitchSession = async (sessionId: string) => {
    try {
      await setActiveSession(sessionId);
      const session = sessions.find((s) => s.id === sessionId);
      setActiveSessionState(session);
      setShowSessionModal(false);
      toast.success(`Berpindah ke sesi "${session?.name}"`);
      setTimeout(() => window.location.reload(), 500);
    } catch (e: any) {
      toast.error(e.message || "Gagal berpindah sesi.");
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      await deleteStudySession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSession?.id === sessionId) {
        setActiveSessionState(sessions.find((s) => s.id !== sessionId) || null);
      }
      toast.success("Sesi berhasil dihapus.");
      setTimeout(() => window.location.reload(), 500);
    } catch (e: any) {
      toast.error(e.message || "Gagal menghapus sesi.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" role="status">
        <p className="sr-only">Sebentar, lagi disiapkan...</p>
        <Skeleton className="h-28" />
        <Skeleton className="h-52" />
        <Skeleton className="h-24" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  const nextTask = tasks[0];
  const firstName = displayName.split(" ")[0];
  const formatDue = (due: string | Date | null) =>
    due ? new Date(due).toLocaleDateString("id-ID") : "Fleksibel";

  const insightCard = (
    <section className="rounded-[22px] border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold text-[var(--color-text)]">
          <Brain size={20} weight="bold" />
          Saran Satset
        </h2>
        <button
          type="button"
          onClick={() => setAiInsightExpanded(!aiInsightExpanded)}
          className="flex size-9 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
          aria-label={aiInsightExpanded ? "Ciutkan saran" : "Tampilkan saran"}
          aria-expanded={aiInsightExpanded}
        >
          {aiInsightExpanded ? <CaretUp size={16} weight="bold" /> : <CaretDown size={16} weight="bold" />}
        </button>
      </div>
      {aiInsightExpanded && (
        <>
          {aiInsight && aiInsight.title && (
            <p className="mt-3 text-sm font-bold text-[var(--color-text)]">{aiInsight.title}</p>
          )}
          <p className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {aiInsight ? aiInsight.summary : "Menganalisis jadwal dan catatan belajarmu..."}
          </p>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-line)] pt-3">
            <ButtonLink href="/app/ai" variant="secondary" size="sm">
              <Lightning size={14} weight="fill" />
              Tanya Satset
            </ButtonLink>
            <Link href="/app/notes" className="text-xs font-semibold text-[var(--color-link)] hover:underline">
              Lihat Catatan
            </Link>
          </div>
        </>
      )}
    </section>
  );

  const sectionHeader = (title: string, href: string, linkLabel: string) => (
    <div className="mb-4 flex items-end justify-between gap-3">
      <h2 className="type-headline text-[var(--color-text)]">{title}</h2>
      <Link href={href} className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--color-link)] hover:underline">
        {linkLabel} <ArrowRight size={12} weight="bold" />
      </Link>
    </div>
  );

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Sapaan */}
      <motion.header
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative"
      >
        <span aria-hidden="true" className="absolute right-0 top-1 md:right-16">
          <Sticker shape="star" size={26} />
        </span>
        <DisplayHeading className="max-w-3xl pr-8 text-[var(--color-text)]">
          {greeting}, <KeyWord>{firstName}</KeyWord>
        </DisplayHeading>
        <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
          {activeSession
            ? `Sesi aktif: ${activeSession.name}${activeSession.isAllTime ? " (Aktif selamanya)" : activeSession.startDate ? ` (Berlaku sejak ${new Date(activeSession.startDate).toLocaleDateString("id-ID")})` : ""}`
            : `Kamu punya ${tasks.length} tugas aktif dan ${schedule.length} jadwal hari ini.`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => setShowSessionModal(true)}>
            <Stack size={14} weight="bold" />
            {activeSession ? activeSession.name : "Buat Sesi"}
          </Button>
          <Link
            href="/app/gamification"
            className="flex min-h-9 items-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-1.5"
          >
            <Trophy size={16} weight="fill" className="text-[var(--color-primary-text)]" />
            <span className="text-xs font-bold text-[var(--color-text)]">Level {level}</span>
            <ProgressBar value={xpProgress} label="Kemajuan XP" showValue={false} className="w-20 [&>div]:h-2" />
            <span className="text-[11px] font-semibold tabular-nums text-[var(--color-text-secondary)]">
              {xp % xpForNextLevel}/{xpForNextLevel} XP
            </span>
          </Link>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-6">
        <div className="space-y-8 lg:col-span-2 lg:space-y-10">
          {/* Kartu map utama: tugas terdekat */}
          <FolderCard tone="green" tab={nextTask ? "Lanjutkan tugas" : "Tugas"}>
            <p className="type-headline break-words">{nextTask ? nextTask.title : "Semua tugas beres"}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
              {nextTask ? (
                <>
                  {nextTask.subject && <span>{nextTask.subject}</span>}
                  <span className="inline-flex items-center gap-1">
                    <Clock size={14} weight="bold" />
                    {formatDue(nextTask.dueDate)}
                  </span>
                </>
              ) : (
                <span>Tidak ada tugas yang menunggu saat ini.</span>
              )}
            </p>
            <div className="mt-5 flex items-center justify-between gap-3">
              <ButtonLink href="/app/tasks" variant="dark">
                {nextTask ? "Kerjakan sekarang" : "Tambah tugas"}
              </ButtonLink>
              <Link href="/app/tasks" aria-label="Buka halaman Tugas">
                <ArrowBadge />
              </Link>
            </div>
          </FolderCard>

          {/* Pintasan */}
          <nav aria-label="Pintasan" className="grid grid-cols-3 gap-3 sm:gap-4">
            <FolderCard tone="blue" size="sm" href="/app/notes">
              <Notebook size={24} weight="bold" />
              <span className="mt-3 block text-sm font-bold">Catatan</span>
              <span className="block text-xs">{notes.length > 0 ? "Buka catatan" : "Buat catatan"}</span>
            </FolderCard>
            <FolderCard tone="mint" size="sm" href="/app/courses">
              <GraduationCap size={24} weight="bold" />
              <span className="mt-3 block text-sm font-bold">Belajar</span>
              <span className="block text-xs">Mata kuliah</span>
            </FolderCard>
            <FolderCard tone="green" size="sm" href="/app/ai">
              <Brain size={24} weight="bold" />
              <span className="mt-3 block text-sm font-bold">Tanya</span>
              <span className="block text-xs">Satset</span>
            </FolderCard>
          </nav>

          {/* Jadwal di mobile berada sebelum daftar tugas */}
          <section className="lg:hidden">
            {sectionHeader("Jadwal hari ini", "/app/schedule", "Buka Kalender")}
            <ScheduleList schedule={schedule} />
          </section>

          <section>
            {sectionHeader("Tugas kamu", "/app/tasks", "Lihat Semua")}
            {tasks.length > 0 ? (
              <ul className="space-y-3">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <TaskRow
                      title={task.title}
                      meta={
                        <>
                          {task.subject && <span className="font-semibold text-[var(--color-primary-text)]">{task.subject}</span>}
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} />
                            {formatDue(task.dueDate)}
                          </span>
                        </>
                      }
                      trailing={
                        <span className="shrink-0 rounded-full border border-[var(--color-line)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-text-secondary)]">
                          {PRIORITY_LABEL[task.priority] ?? "Sedang"}
                        </span>
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<CheckSquare size={36} weight="bold" />}
                title="Semua tugas beres!"
                description="Tidak ada tugas yang menunggu saat ini."
              />
            )}
            <div className="mt-4">
              <ButtonLink href="/app/tasks" variant="secondary" size="sm">
                <Plus size={14} weight="bold" />
                Tambah Tugas Baru
              </ButtonLink>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="hidden lg:block">
            {sectionHeader("Jadwal hari ini", "/app/schedule", "Buka Kalender")}
            <ScheduleList schedule={schedule} />
          </section>
          {insightCard}
        </div>

        <section className="lg:col-span-3">
          {sectionHeader("Catatan terkini", "/app/notes", "Semua Catatan")}
          {notes.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {notes.map((note) => (
                <Link
                  key={note.id}
                  href="/app/notes"
                  className="flex flex-col justify-between rounded-[18px] border border-[var(--color-line)] bg-[var(--color-surface)] p-4 transition-transform active:scale-[0.98]"
                >
                  <div>
                    <h3 className="truncate text-sm font-bold text-[var(--color-text)]">{note.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[var(--color-text-secondary)]">
                      {note.content || "Belum ada konten."}
                    </p>
                  </div>
                  <span className="mt-3 block text-[11px] text-[var(--color-text-secondary)]">
                    Diperbarui {new Date(note.updatedAt).toLocaleDateString("id-ID")}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Notebook size={36} weight="bold" />} title="Belum ada catatan materi kuliah." />
          )}
        </section>
      </div>

      {/* Kelola Sesi */}
      <Modal open={showSessionModal} onClose={() => setShowSessionModal(false)} title="Kelola Sesi">
        <ul className="mb-4 space-y-2">
          {sessions.map((session) => (
            <li
              key={session.id}
              className={`flex items-center gap-3 rounded-[18px] border p-3 ${
                activeSession?.id === session.id ? "border-[var(--color-green)]" : "border-[var(--color-line)]"
              }`}
            >
              <button type="button" onClick={() => handleSwitchSession(session.id)} className="flex-1 text-left">
                <span className="block text-sm font-semibold text-[var(--color-text)]">{session.name}</span>
                <span className="block text-xs text-[var(--color-text-secondary)]">
                  {session.isAllTime
                    ? "Aktif selamanya"
                    : session.startDate
                    ? `Dari ${new Date(session.startDate).toLocaleDateString("id-ID")}`
                    : "Tanpa batas waktu"}
                </span>
              </button>
              {activeSession?.id === session.id && (
                <Check size={18} className="text-[var(--color-primary-text)]" weight="bold" />
              )}
              <button
                type="button"
                onClick={() => handleDeleteSession(session.id)}
                aria-label={`Hapus sesi ${session.name}`}
                className="flex size-9 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-error)]"
              >
                <Trash size={16} />
              </button>
            </li>
          ))}
          {sessions.length === 0 && (
            <li className="py-4 text-center text-sm text-[var(--color-text-secondary)]">
              Belum ada sesi. Buat sesi pertama kamu.
            </li>
          )}
        </ul>

        {showNewSession ? (
          <div className="space-y-3 rounded-[18px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4">
            <Input
              label="Nama sesi"
              placeholder="Contoh: Semester 5"
              value={newSessionName}
              onChange={(e) => setNewSessionName(e.target.value)}
              autoFocus
            />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Dari Tanggal" type="date" value={newSessionStart} onChange={(e) => setNewSessionStart(e.target.value)} />
              <Input
                label="Sampai Tanggal"
                type="date"
                value={newSessionEnd}
                onChange={(e) => setNewSessionEnd(e.target.value)}
                disabled={newSessionAllTime}
              />
            </div>
            <Checkbox
              label="Aktif selamanya (tanpa batas akhir)"
              checked={newSessionAllTime}
              onChange={(e) => setNewSessionAllTime(e.target.checked)}
            />
            <div className="flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={() => setShowNewSession(false)}>
                Batal
              </Button>
              <Button className="flex-1" onClick={handleCreateSession}>
                Buat Sesi
              </Button>
            </div>
          </div>
        ) : (
          <Button className="w-full" onClick={() => setShowNewSession(true)}>
            <Plus size={16} weight="bold" />
            Buat Sesi Baru
          </Button>
        )}
      </Modal>
    </div>
  );
}

const PRIORITY_LABEL: Record<string, string> = { HIGH: "Tinggi", MEDIUM: "Sedang", LOW: "Rendah" };

function ScheduleList({ schedule }: { schedule: any[] }) {
  if (schedule.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDots size={36} weight="bold" />}
        title="Hari ini kosong"
        description="Pas untuk mencicil tugas minggu ini."
      />
    );
  }
  const tones = ["blue", "green", "mint"] as const;
  return (
    <ul className="space-y-3">
      {schedule.map((item, i) => (
        <li key={item.id}>
          <ScheduleRow
            time={item.startTime || "--:--"}
            tone={tones[i % tones.length]}
            title={item.title}
            detail={item.startTime && item.endTime ? `${item.startTime} - ${item.endTime}` : "Hari ini"}
          />
        </li>
      ))}
    </ul>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Pagi";
  if (hour < 17) return "Siang";
  if (hour < 20) return "Sore";
  return "Malam";
}
