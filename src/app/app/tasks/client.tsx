"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Archive, ArrowClockwise, Tag } from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  createTask,
  updateTaskStatus,
  deleteTask as deleteTaskAction,
  syncGoogleClassroom,
} from "@/lib/actions";
import { CanonicalTaskPriority, CanonicalTaskStatus } from "@/lib/validations";
import { IconCalendarBlank, IconChalkboardTeacher, IconCheckCircle, IconCheckSquare, IconCircle, IconClock, IconEye, IconEyeSlash, IconFlag, IconInfo, IconPlus, IconSpinner, IconTrash } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/form";
import { PriorityBadge, TaskRow } from "@/components/ui/rows";

interface Task {
  id: string;
  title: string;
  description?: string;
  due?: string;
  priority: CanonicalTaskPriority;
  status: CanonicalTaskStatus;
  subject?: string;
  sourceUrl?: string;
}

const tabs: { key: CanonicalTaskStatus; label: string; icon: any }[] = [
  { key: "TODO", label: "Inbox", icon: IconCheckSquare },
  { key: "IN_PROGRESS", label: "Dikerjakan", icon: IconClock },
  { key: "DONE", label: "Selesai", icon: IconCheckCircle },
];

const priorityConfig: Record<CanonicalTaskPriority, { label: string; color: string; bg: string }> = {
  HIGH: { label: "Tinggi", color: "var(--color-error)", bg: "color-mix(in srgb, var(--color-error) 5%, transparent)" },
  MEDIUM: { label: "Sedang", color: "var(--color-link)", bg: "color-mix(in srgb, var(--color-link) 5%, transparent)" },
  LOW: { label: "Rendah", color: "var(--color-text-muted)", bg: "var(--color-surface-hover)" },
};

export default function TasksClient({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTab, setActiveTab] = useState<CanonicalTaskStatus>("TODO");
  const [showCreate, setShowCreate] = useState(false);

  // Form State
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<CanonicalTaskPriority>("MEDIUM");
  const [newDueDate, setNewDueDate] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ connected: boolean; count: number } | null>(null);
  const [showCourseSelect, setShowCourseSelect] = useState(false);
  const [availableCourses, setAvailableCourses] = useState<any[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const filtered = tasks.filter((t) => {
    if (t.status !== activeTab) return false;
    return true;
  });

  async function toggleComplete(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const previousStatus = task.status;
    const nextStatus: CanonicalTaskStatus = task.status === "DONE" ? "TODO" : "DONE";

    // Optimistic UI update
    setTasks((current) =>
      current.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
    );

    if (nextStatus === "DONE") {
      toast.success("Selesai. Satu lagi beres. +15 XP");
    }

    try {
      await updateTaskStatus(id, nextStatus);
    } catch (err: any) {
      // Rollback
      setTasks((current) =>
        current.map((t) => (t.id === id ? { ...t, status: previousStatus } : t))
      );
      toast.error(err.message || "Gagal memperbarui status tugas.");
    }
  }

  async function moveToInProgress(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const previousStatus = task.status;
    setTasks((current) =>
      current.map((t) => (t.id === id ? { ...t, status: "IN_PROGRESS" } : t))
    );

    try {
      await updateTaskStatus(id, "IN_PROGRESS");
      toast.info("Tugas dipindahkan ke status Dikerjakan.");
    } catch (err: any) {
      setTasks((current) =>
        current.map((t) => (t.id === id ? { ...t, status: previousStatus } : t))
      );
      toast.error(err.message || "Gagal mengubah status tugas.");
    }
  }

  async function deleteTask(id: string) {
    const previousTasks = [...tasks];
    setTasks((current) => current.filter((t) => t.id !== id));

    try {
      await deleteTaskAction(id);
      toast.success("Tugas berhasil dihapus.");
    } catch (err: any) {
      setTasks(previousTasks);
      toast.error(err.message || "Gagal menghapus tugas.");
    }
  }

  async function handleAddTask() {
    if (!newTitle.trim()) {
      toast.error("Judul tugas tidak boleh kosong.");
      return;
    }

    setIsSubmitting(true);
    const tempId = `temp-${Date.now()}`;
    const newTask: Task = {
      id: tempId,
      title: newTitle.trim(),
      priority: newPriority,
      status: "TODO",
      due: newDueDate ? new Date(newDueDate).toISOString() : undefined,
      subject: newSubject.trim() || undefined,
    };

    setTasks([newTask, ...tasks]);
    setNewTitle("");
    setNewSubject("");
    setNewDueDate("");
    setShowCreate(false);

    try {
      const saved = await createTask({
        title: newTask.title,
        priority: newTask.priority,
        status: newTask.status,
        dueDate: newTask.due,
        subject: newTask.subject,
      });

      setTasks((current) =>
        current.map((t) => (t.id === tempId ? { ...t, id: saved.id } : t))
      );
      toast.success("Tugas baru berhasil ditambahkan!");
    } catch (err: any) {
      setTasks((current) => current.filter((t) => t.id !== tempId));
      toast.error(err.message || "Gagal menambahkan tugas.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSyncClassroom() {
    // First, show course selection modal
    if (!showCourseSelect) {
      setLoadingCourses(true);
      try {
        const res = await fetch("/api/classroom/courses");
        if (res.ok) {
          const data = await res.json();
          setAvailableCourses(data.courses || []);
          if (data.courses?.length === 0) {
            toast.info("Tidak ada kelas yang ditemukan di Google Classroom.");
            return;
          }
        } else {
          const { signIn } = await import("next-auth/react");
          await signIn("google", { callbackUrl: "/app/tasks" });
          return;
        }
      } catch (e) {
        toast.error("Gagal mengambil daftar kelas dari Google Classroom.");
        return;
      } finally {
        setLoadingCourses(false);
      }
    }
    setShowCourseSelect(!showCourseSelect);
  }

  async function executeClassroomSync() {
    if (selectedCourses.length === 0) {
      toast.error("Pilih minimal satu kelas untuk disinkronkan.");
      return;
    }

    setShowCourseSelect(false);
    setIsSyncing(true);
    try {
      const result = await syncGoogleClassroom(selectedCourses.join(","));
      setSyncStatus({ connected: result.connected, count: result.count });
      if (result.success) {
        toast.success(result.message || `Berhasil menyinkronkan ${result.count} tugas dari Google Classroom.`);
        window.location.reload();
      } else if (!result.connected) {
        toast.info("Menghubungkan akun Google Classroom...");
        const { signIn } = await import("next-auth/react");
        await signIn("google", { callbackUrl: "/app/tasks" });
      } else {
        toast.info(result.message || "Tidak ada tugas baru dari Google Classroom.");
      }
    } catch (e: any) {
      toast.error(e.message || "Gagal menyinkronkan tugas.");
    } finally {
      setIsSyncing(false);
      setSelectedCourses([]);
    }
  }

  function toggleCourseSelection(courseId: string) {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:pr-28">
        <div>
          <h1 className="type-headline text-[var(--color-text)]">Tugas</h1>
          <p className="mt-2 text-[15px] font-medium leading-[1.55] text-[var(--color-text-secondary)]">
            Kelola tugas kuliah, PR, dan proyek kelompok.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 md:flex">
          <Button variant="secondary" onClick={handleSyncClassroom} disabled={isSyncing}>
            {isSyncing && <IconSpinner size={20} className="animate-spin" />}
            {isSyncing ? "Menyinkronkan..." : "Sync Classroom"}
          </Button>
          <Button onClick={() => setShowCreate(true)}>Tugas Baru</Button>
        </div>
      </header>

      {syncStatus && (
        <p
          className={cn(
            "flex items-center gap-1.5 text-xs font-semibold",
            syncStatus.connected ? "text-[var(--color-success-text)]" : "text-[var(--color-text-secondary)]"
          )}
        >
          {syncStatus.connected ? <IconCheckCircle size={16} /> : <IconInfo size={16} />}
          {syncStatus.connected
            ? "Classroom terhubung" + (syncStatus.count > 0 ? " · " + syncStatus.count + " baru" : "")
            : "Classroom belum terhubung"}
        </p>
      )}

      {/* Tabs */}
      <div role="group" aria-label="Status tugas" className="flex gap-1 rounded-full bg-[var(--color-surface)] p-1 lg:max-w-3xl">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          const count = tasks.filter((t) => t.status === tab.key).length;
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative h-10 flex-1 rounded-full text-xs font-semibold transition-colors",
                active ? "text-[var(--color-navy)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="task-tab"
                  className="absolute inset-0 rounded-full bg-[var(--color-green)]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">
                {tab.label} <span className="tabular-nums">{count}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Tasks List */}
      <div className="flex flex-col gap-3 lg:max-w-3xl">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.28 }}
            >
              <TaskRow
                title={task.title}
                done={task.status === "DONE"}
                meta={[
                  task.subject,
                  task.due
                    ? new Date(task.due).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
                    : "Fleksibel",
                ]
                  .filter(Boolean)
                  .join(" · ")}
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
                onToggle={() => toggleComplete(task.id)}
                action={
                  task.status === "TODO" ? (
                    <Button variant="secondary" onClick={() => moveToInProgress(task.id)}>
                      Kerjakan
                    </Button>
                  ) : null
                }
                onDelete={() => deleteTask(task.id)}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <EmptyState
            icon={<IconCheckSquare />}
            title={activeTab === "DONE" ? "Belum ada tugas selesai." : activeTab === "IN_PROGRESS" ? "Belum ada yang dikerjakan." : "Inbox kosong."}
            description={
              activeTab === "DONE"
                ? "Tugas yang dicentang pindah ke sini. +15 XP tiap tugas."
                : activeTab === "IN_PROGRESS"
                ? "Pilih tugas di Inbox lalu tekan Kerjakan."
                : "Tugas baru dan tugas dari Classroom masuk ke sini."
            }
            action={
              activeTab === "TODO" ? (
                <Button variant="secondary" onClick={() => setShowCreate(true)}>Tugas Baru</Button>
              ) : (
                <Button variant="secondary" onClick={() => setActiveTab("TODO")}>Buka Inbox</Button>
              )
            }
          />
        )}
      </div>

      {/* Tugas Baru */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Tugas Baru">
        <div className="space-y-3">
          <Input
            label="Judul tugas"
            placeholder="Contoh: Rangkuman Bab 4"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
            autoFocus
          />
          <Select label="Prioritas" value={newPriority} onChange={(e) => setNewPriority(e.target.value as CanonicalTaskPriority)}>
            <option value="LOW">Rendah</option>
            <option value="MEDIUM">Sedang</option>
            <option value="HIGH">Tinggi</option>
          </Select>
          <Input label="Mata kuliah" placeholder="Contoh: Kalkulus 2" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} />
          <Input label="Tenggat" type="datetime-local" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setShowCreate(false)}>Batal</Button>
          <Button onClick={handleAddTask} disabled={isSubmitting || !newTitle.trim()}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </Modal>

      {/* Course Selection Modal for Classroom Sync */}
      <AnimatePresence>
        {showCourseSelect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowCourseSelect(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--color-surface)] rounded-[18px] border border-[var(--color-border)] p-6 w-full max-w-md max-h-[80vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-[var(--color-text)] mb-2">
                Pilih Kelas untuk Sinkronisasi
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] mb-4">
                Pilih kelas yang ingin disinkronkan. Hanya tugas dari kelas yang dipilih yang akan masuk.
              </p>

              {loadingCourses ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto space-y-2 mb-4">
                    {availableCourses.map((course) => (
                      <label
                        key={course.id}
                        className="flex items-center gap-3 p-3 rounded-xl border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCourses.includes(course.id)}
                          onChange={() => toggleCourseSelection(course.id)}
                          className="w-5 h-5 rounded border-[var(--color-border)] text-[var(--color-primary-text)]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[var(--color-text)] truncate">
                            {course.name}
                          </p>
                          {course.section && (
                            <p className="text-xs text-[var(--color-text-muted)]">
                              {course.section}
                            </p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {selectedCourses.length} kelas dipilih
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowCourseSelect(false)}
                        className="px-4 min-h-11 py-2 rounded-full text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)]"
                      >
                        Batal
                      </button>
                      <button
                        onClick={executeClassroomSync}
                        disabled={selectedCourses.length === 0 || isSyncing}
                        className="px-4 min-h-11 py-2 rounded-full text-sm font-medium bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
                      >
                        {isSyncing ? "Menyinkronkan..." : "Sinkronkan"}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
