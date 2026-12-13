"use client";

import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  getSessionDeletionImpact,
  getDashboardInsight,
} from "@/lib/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Sticker } from "@/components/ui/decor";
import { Modal } from "@/components/ui/dialog";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { ArrowBadge, FolderCard } from "@/components/ui/folder-card";
import { Checkbox, Input } from "@/components/ui/form";
import { HighlightPill, SectionHeader } from "@/components/ui/heading";
import {
  IconCalendarBlank,
  IconCaretDown,
  IconCaretRight,
  IconCaretUp,
  IconChalkboardTeacher,
  IconCheckSquare,
  IconGlobe,
  IconLightning,
  IconLock,
  IconNotePencil,
  IconSpinner,
  IconTrash,
  IconTrophy,
} from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PriorityBadge, ScheduleRow, TaskRow, rowCard } from "@/components/ui/rows";

export default function DashboardPage() {
  const router = useRouter();
  const greeting = getGreeting();
  const reduceMotion = useReducedMotion();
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
  const [choosingSession, setChoosingSession] = useState(false);
  const [aiInsightExpanded, setAiInsightExpanded] = useState(true);
  // Study Session State
  const [sessions, setSessions] = useState<any[]>([]);
  const [activeSession, setActiveSessionState] = useState<any>(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showNewSession, setShowNewSession] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<{ id: string; name: string } | null>(null);
  const [sessionImpact, setSessionImpact] = useState<Awaited<ReturnType<typeof getSessionDeletionImpact>> | null>(null);
  const [deletingSession, setDeletingSession] = useState(false);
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
          const active = studySessions?.find((s) => s.id === profile.activeSessionId) ?? null;
          setActiveSessionState(active);
          if (!active) {
            setChoosingSession(true);
            router.replace("/app/sessions");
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
  }, [router]);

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

  const openSessionDelete = async (session: { id: string; name: string }) => {
    setShowSessionModal(false);
    setSessionToDelete(session);
    setSessionImpact(null);
    try {
      setSessionImpact(await getSessionDeletionImpact(session.id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memuat dampak penghapusan sesi.");
      setSessionToDelete(null);
      setShowSessionModal(true);
    }
  };

  const handleDeleteSession = async () => {
    if (!sessionToDelete || !sessionImpact) return;
    setDeletingSession(true);
    try {
      const result = await deleteStudySession(sessionToDelete.id);
      setSessionToDelete(null);
      if (result.cleanupFailed) {
        toast.warning(`Sesi dihapus, tetapi ${result.cleanupFailed} file belum terhapus dari penyimpanan. Hubungi dukungan.`);
      } else {
        toast.success("Sesi dan file terkait berhasil dihapus.");
      }
      setTimeout(() => window.location.reload(), 1200);
    } catch (e: any) {
      toast.error(e.message || "Gagal menghapus sesi.");
    } finally {
      setDeletingSession(false);
    }
  };

  if (loading || choosingSession) {
    return (
      <div className="space-y-6" role="status">
        <p className="flex items-center gap-2 text-base font-bold text-[var(--color-text)]">
          <IconSpinner size={20} className="animate-spin" />
          Sebentar, lagi disiapkan...
        </p>
        <Skeleton className="h-[76px] w-2/3" />
        <Skeleton className="h-[180px]" />
        <Skeleton className="h-[74px]" />
        <Skeleton className="h-[74px]" />
        <Skeleton className="h-[74px]" />
      </div>
    );
  }

  const nextTask = tasks[0];
  const firstName = displayName.split(" ")[0];
  const hasTasks = tasks.length > 0;
  const isNewUser = !hasTasks && schedule.length === 0 && notes.length === 0 && xp === 0 && level === 1;
  const headline = hasTasks
    ? { lead: "Ada " + (tasks.length >= 5 ? "5+" : tasks.length), word: "Tugas." }
    : isNewUser
    ? { lead: "Ayo", word: "Mulai." }
    : { lead: "Semua", word: "Beres." };
  const subtitle = hasTasks
    ? describeNearest(nextTask.dueDate)
    : isNewUser
    ? "Mulai dari satu hal dulu: catatan, tugas, atau jadwal kuliah."
    : schedule.length === 0
    ? "Hari ini kosong. Pas untuk mencicil tugas minggu ini."
    : "Tidak ada tugas yang menunggu saat ini.";

  const sessionBlock = (
    <div className="flex items-center justify-between gap-4 md:justify-start">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[var(--color-text-secondary)]">Sesi aktif</p>
        <p className="truncate text-base font-bold text-[var(--color-text)]">
          {activeSession ? activeSession.name : "Belum ada sesi"}
        </p>
      </div>
      <Button variant="secondary" onClick={() => setShowSessionModal(true)}>
        {activeSession ? "Ganti Sesi" : "Buat Sesi"}
      </Button>
    </div>
  );

  const levelCard = (
    <Link href="/app/gamification" className={cn(rowCard, "flex items-center gap-3 p-3.5")}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--color-green)] text-[var(--color-navy)]">
        <IconTrophy />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-base font-bold text-[var(--color-text)]">Level {level}</span>
        <ProgressBar value={xpProgress} label="Kemajuan XP" className="text-[var(--color-text)]" />
        <span className="text-xs font-semibold tabular-nums text-[var(--color-text-secondary)]">
          {xp % xpForNextLevel}/{xpForNextLevel} XP
        </span>
      </span>
      <IconCaretRight className="shrink-0 text-[var(--color-text)]" />
    </Link>
  );

  const mainCard = hasTasks && (
    <FolderCard tone="green" tab="Lanjutkan tugas">
      <span className="flex h-full flex-col gap-4">
        <span className="type-headline break-words">{nextTask.title}</span>
        <span className="text-[15px] font-medium leading-[1.55]">
          {[nextTask.subject, describeDue(nextTask.dueDate)].filter(Boolean).join(" · ")}
        </span>
        <span className="mt-auto flex items-center justify-between gap-3">
          <ButtonLink href="/app/tasks" variant="dark">
            Kerjakan sekarang
          </ButtonLink>
          <Link href="/app/tasks" aria-label="Buka halaman Tugas">
            <ArrowBadge />
          </Link>
        </span>
      </span>
    </FolderCard>
  );

  const shortcuts = [
    { href: "/app/tasks", tone: "green" as const, icon: IconCheckSquare, title: "Tugas", info: isNewUser ? "Tambah tugas" : (tasks.length >= 5 ? "5+" : tasks.length) + " aktif" },
    { href: "/app/schedule", tone: "blue" as const, icon: IconCalendarBlank, title: "Jadwal", info: isNewUser ? "Isi jadwal" : schedule.length ? schedule.length + " hari ini" : "Kosong" },
    { href: "/app/notes", tone: "mint" as const, icon: IconNotePencil, title: "Catatan", info: isNewUser ? "Tulis catatan" : notes.length ? notes.length + " terbaru" : "0 catatan" },
  ];
  const shortcutRow = (
    <nav aria-label="Pintasan" className="grid grid-cols-3 gap-3">
      {shortcuts.map(({ href, tone, icon: Icon, title, info }) => (
        <FolderCard key={href} tone={tone} size="sm" href={href}>
          <span className="flex size-10 items-center justify-center rounded-[12px] border-2 border-[var(--color-navy)] bg-[var(--color-white)] text-[var(--color-navy)]">
            <Icon />
          </span>
          <span className="mt-2 block text-base font-bold leading-[1.3]">{title}</span>
          <span className="mt-2 block text-xs font-semibold">{info}</span>
        </FolderCard>
      ))}
    </nav>
  );

  const sectionLink = (href: string, label: string) => (
    <Link href={href} className="flex min-h-11 shrink-0 items-center gap-1 text-xs font-semibold text-[var(--color-link)]">
      {label}
      <IconCaretRight size={16} className="text-[var(--color-text)]" />
    </Link>
  );

  const scheduleSection = (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Jadwal hari ini" action={sectionLink("/app/schedule", "Buka Kalender")} />
      {schedule.length > 0 ? (
        <ul className="space-y-3">
          {schedule.map((item, i) => (
            <li key={item.id}>
              <ScheduleRow
                time={clock(item.startTime) || "--.--"}
                tone={(["blue", "green", "mint"] as const)[i % 3]}
                title={item.title}
                detail={item.startTime && item.endTime ? clock(item.startTime) + " sampai " + clock(item.endTime) : "Hari ini"}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<IconCalendarBlank />}
          title="Belum ada jadwal hari ini."
          description="Tambah jadwal kuliah atau impor dari PDF."
          action={<ButtonLink href="/app/schedule" variant="secondary">Tambah Jadwal</ButtonLink>}
        />
      )}
    </section>
  );

  const insightCard = (
    <section className={cn(rowCard, "flex flex-col gap-3 !rounded-[22px] p-4")}>
      <div className="flex min-h-11 items-center gap-2.5 text-[var(--color-text)]">
        <IconLightning />
        <h2 className="flex-1 text-base font-bold">Saran Satset</h2>
        <button
          type="button"
          onClick={() => setAiInsightExpanded(!aiInsightExpanded)}
          className="flex size-11 items-center justify-center rounded-full hover:bg-[var(--color-surface-hover)]"
          aria-label={aiInsightExpanded ? "Ciutkan saran" : "Tampilkan saran"}
          aria-expanded={aiInsightExpanded}
        >
          {aiInsightExpanded ? <IconCaretUp /> : <IconCaretDown />}
        </button>
      </div>
      {aiInsightExpanded && (
        <>
          <div className="flex flex-col gap-2">
            {aiInsight?.title && <p className="text-base font-bold leading-[1.3] text-[var(--color-text)]">{aiInsight.title}</p>}
            <p className="max-h-52 overflow-y-auto whitespace-pre-wrap text-[15px] font-medium leading-[1.55] text-[var(--color-text-secondary)]">
              {aiInsight ? aiInsight.summary : "Menganalisis jadwal dan catatan belajarmu..."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/app/ai" variant="secondary">Tanya Satset</ButtonLink>
            <ButtonLink href="/app/notes" variant="ghost">Lihat Catatan</ButtonLink>
          </div>
        </>
      )}
    </section>
  );

  const tasksSection = (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Tugas mendatang" action={sectionLink("/app/tasks", "Lihat Semua")} />
      {hasTasks ? (
        <>
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li key={task.id}>
                <TaskRow
                  title={task.title}
                  meta={[task.subject, formatWhen(task.dueDate)].filter(Boolean).join(" · ")}
                  badges={
                    <>
                      <PriorityBadge priority={task.priority} />
                      {task.sourceUrl && (
                        <a href={task.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-link)]">
                          <IconChalkboardTeacher size={14} />
                          Dari Classroom
                        </a>
                      )}
                    </>
                  }
                  toggleHref="/app/tasks"
                  action={<ButtonLink href="/app/tasks" variant="secondary">Kerjakan</ButtonLink>}
                  deleteHref="/app/tasks"
                />
              </li>
            ))}
          </ul>
          <ButtonLink href="/app/tasks" variant="secondary" className="w-full">Tambah Tugas</ButtonLink>
        </>
      ) : (
        <EmptyState
          icon={<IconCheckSquare />}
          title="Semua tugas beres."
          description="Tambah tugas baru kalau ada yang masuk."
          action={<ButtonLink href="/app/tasks" variant="secondary">Tambah Tugas</ButtonLink>}
        />
      )}
    </section>
  );

  const notesSection = (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Catatan terkini" action={sectionLink("/app/notes", "Lihat Catatan")} />
      {notes.length > 0 ? (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id}>
              <Link href="/app/notes" className={cn(rowCard, "flex flex-col gap-1.5 p-3.5 transition-transform active:scale-[0.98]")}>
                <span className="truncate text-base font-bold text-[var(--color-text)]">{note.title}</span>
                <span className="line-clamp-2 text-[15px] font-medium leading-[1.55] text-[var(--color-text-secondary)]">
                  {note.content || "Belum ada konten."}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  {note.visibility === "public" ? <IconGlobe size={14} /> : <IconLock size={14} />}
                  {note.visibility === "public" ? "Publik, dibagikan ke Komunitas" : "Privat"} · {relativeDay(note.updatedAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<IconNotePencil />}
          title="Belum ada catatan."
          description="Tulis rangkuman kuliah pertamamu."
          action={<ButtonLink href="/app/notes" variant="secondary">Tulis Catatan</ButtonLink>}
        />
      )}
    </section>
  );

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      {/* Sapaan */}
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative flex flex-col gap-2 md:gap-3 md:pr-28"
      >
        <h1 className="type-display relative w-fit max-w-full !text-[44px] !leading-[0.95] text-[var(--color-text)] lg:!text-[64px]">
          <span className="block md:inline">
            {greeting}, {firstName}.
          </span>{" "}
          <span className="mt-1 inline-flex flex-wrap items-center gap-x-2.5 md:mt-0 md:gap-x-4">
            {headline.lead} <HighlightPill>{headline.word}</HighlightPill>
          </span>
          <span aria-hidden="true" className="absolute -right-8 top-1 lg:-right-14">
            <Sticker shape="star" size={28} />
          </span>
          {hasTasks && (
            <span aria-hidden="true" className="absolute -right-[72px] top-11 hidden min-[390px]:max-md:block lg:-right-[108px] lg:top-9 lg:block">
              <Sticker shape="planet" size={60} />
            </span>
          )}
        </h1>
        <p className="max-w-[40ch] text-[15px] font-medium leading-[1.55] text-[var(--color-text-secondary)]">{subtitle}</p>
      </motion.header>

      <div className="flex flex-col gap-6 md:hidden">
        {sessionBlock}
        {levelCard}
        {mainCard}
        {shortcutRow}
        {!isNewUser && (
          <>
            {scheduleSection}
            {insightCard}
            {tasksSection}
            {notesSection}
          </>
        )}
      </div>

      {/* Jadwal dan level pindah ke kolom kanan pada desktop. */}
      <div className="hidden items-start gap-8 md:grid lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          {sessionBlock}
          <div className={cn("grid items-start gap-6", hasTasks && "min-[820px]:max-lg:grid-cols-[minmax(0,1fr)_minmax(0,1.28fr)] xl:grid-cols-[288px_minmax(0,1fr)]")}>
            {mainCard}
            {shortcutRow}
          </div>
          {!isNewUser && (
            <>
              {insightCard}
              <div className="grid items-start gap-6 min-[820px]:max-lg:grid-cols-2 xl:grid-cols-2">
                {tasksSection}
                {notesSection}
              </div>
            </>
          )}
        </div>
        <div className="flex flex-col gap-6">
          {levelCard}
          {!isNewUser && scheduleSection}
        </div>
      </div>

      {/* Kelola Sesi */}
      <Modal open={showSessionModal} onClose={() => setShowSessionModal(false)} title="Kelola Sesi" className="max-md:mt-[min(120px,14dvh)] max-md:w-[calc(100%-3rem)]">
        <ul className="space-y-3">
          {sessions.map((session) => {
            const isActive = activeSession?.id === session.id;
            const range = session.isAllTime
              ? "Aktif selamanya"
              : session.startDate
              ? shortDate(session.startDate) + (session.endDate ? " sampai " + shortDate(session.endDate) : "")
              : "Tanpa batas waktu";
            return (
              <li
                key={session.id}
                className={cn(
                  "flex items-center gap-2 rounded-[14px] border-[1.5px] bg-[var(--color-bg)] py-2.5 pl-3.5 pr-1.5",
                  isActive ? "border-[var(--color-green)]" : "border-line"
                )}
              >
                <button type="button" onClick={() => handleSwitchSession(session.id)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-base font-bold text-[var(--color-text)]">{session.name}</span>
                  <span className={cn("block text-xs font-semibold", isActive ? "text-[var(--color-success-text)]" : "text-[var(--color-text-secondary)]")}>
                    {isActive ? "Aktif · " + range : range + " · ketuk untuk memilih"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openSessionDelete(session)}
                  aria-label={"Hapus sesi " + session.name}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]"
                >
                  <IconTrash />
                </button>
              </li>
            );
          })}
          {sessions.length === 0 && (
            <li className="py-4 text-center text-sm text-[var(--color-text-secondary)]">Belum ada sesi. Buat sesi pertama kamu.</li>
          )}
        </ul>
        {sessions.length > 0 && (
          <p className="mt-3 text-xs font-semibold text-[var(--color-text-secondary)]">
            Menghapus sesi ikut menghapus tugas, catatan, jadwal, dan mata kuliah di dalamnya.
          </p>
        )}

        {showNewSession ? (
          <div className="mt-4 space-y-3">
            <Input label="Nama sesi" placeholder="Contoh: Semester Genap 2026" value={newSessionName} onChange={(e) => setNewSessionName(e.target.value)} autoFocus />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Dari Tanggal" type="date" value={newSessionStart} onChange={(e) => setNewSessionStart(e.target.value)} />
              <Input label="Sampai Tanggal" type="date" value={newSessionEnd} onChange={(e) => setNewSessionEnd(e.target.value)} disabled={newSessionAllTime} />
            </div>
            <Checkbox label="Aktif selamanya (tanpa batas akhir)" checked={newSessionAllTime} onChange={(e) => setNewSessionAllTime(e.target.checked)} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowNewSession(false)}>Batal</Button>
              <Button onClick={handleCreateSession}>Buat Sesi</Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowSessionModal(false)}>Tutup</Button>
            <Button onClick={() => setShowNewSession(true)}>Buat Sesi Baru</Button>
          </div>
        )}
      </Modal>
      <Modal open={Boolean(sessionToDelete)} onClose={() => { if (!deletingSession) setSessionToDelete(null); }} title="Hapus Sesi?">
        {sessionImpact ? (
          <div className="space-y-4">
            <p className="t-body">Sesi <strong>{sessionImpact.name}</strong> akan dihapus bersama data di dalamnya:</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-text-secondary">
              <li>{sessionImpact.courses} modul dan {sessionImpact.flashcards} kartu belajar</li>
              <li>{sessionImpact.tasks} tugas, {sessionImpact.notes} catatan, dan {sessionImpact.events} jadwal</li>
              <li>{sessionImpact.documents} dokumen; file yang tersimpan ikut dihapus</li>
            </ul>
            <p className="text-sm text-text-secondary">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" disabled={deletingSession} onClick={() => setSessionToDelete(null)}>Batal</Button>
              <Button variant="danger" loading={deletingSession} onClick={handleDeleteSession}>Hapus Sesi</Button>
            </div>
          </div>
        ) : <p role="status" className="t-body">Menghitung data yang akan dihapus...</p>}
      </Modal>
    </div>
  );
}

/** "08:00" menjadi "08.00" */
function clock(value?: string | null): string {
  return value ? value.replace(":", ".") : "";
}

function daysFromToday(date: string | Date): number {
  const a = new Date(date);
  const b = new Date();
  a.setHours(0, 0, 0, 0);
  b.setHours(0, 0, 0, 0);
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

function shortDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function relativeDay(date: string | Date): string {
  const d = daysFromToday(date);
  if (d === 0) return "Hari ini";
  if (d === -1) return "Kemarin";
  if (d === 1) return "Besok";
  if (d < 0 && d > -7) return -d + " hari lalu";
  if (d > 1 && d < 7) return new Date(date).toLocaleDateString("id-ID", { weekday: "long" });
  return new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function dueTime(date: string | Date): string {
  const d = new Date(date);
  return String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");
}

function formatWhen(due?: string | Date | null): string {
  return due ? relativeDay(due) + ", " + dueTime(due) : "Fleksibel";
}

function describeDue(due?: string | Date | null): string {
  return due ? "Kumpul " + relativeDay(due).toLowerCase() + " pukul " + dueTime(due) : "Tanpa tenggat";
}

function describeNearest(due?: string | Date | null): string {
  if (!due) return "Pilih satu untuk mulai dikerjakan.";
  const d = daysFromToday(due);
  if (d < 0) return "Ada yang sudah lewat tenggat.";
  return "Yang paling dekat deadline-nya " + relativeDay(due).toLowerCase() + ".";
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Pagi";
  if (hour < 17) return "Siang";
  if (hour < 20) return "Sore";
  return "Malam";
}
