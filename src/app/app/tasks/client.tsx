"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Archive, ArrowClockwise, Tag } from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask as deleteTaskAction,
  syncGoogleClassroom,
} from "@/lib/actions";
import { CanonicalTaskPriority, CanonicalTaskStatus } from "@/lib/validations";
import { IconCalendarBlank, IconChalkboardTeacher, IconCheckCircle, IconCheckSquare, IconCircle, IconClock, IconEye, IconEyeSlash, IconFlag, IconInfo, IconPlus, IconSpinner, IconTrash } from "@/components/ui/icons";
import { IconCheck } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/feedback";
import { Input, Select } from "@/components/ui/form";
import { PriorityBadge, TaskRow } from "@/components/ui/rows";
import { formatDateTime, type TimeFormat } from "@/lib/date-format";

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

export default function TasksClient({ initialTasks, timeFormat, timezone }: { initialTasks: Task[]; timeFormat: TimeFormat; timezone: string }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTab, setActiveTab] = useState<CanonicalTaskStatus>("TODO");
  const [showCreate, setShowCreate] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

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

  function openEditTask(task: Task) {
    setEditingTask(task);
    setNewTitle(task.title);
    setNewPriority(task.priority);
    setNewSubject(task.subject ?? "");
    if (task.due) {
      const date = new Date(task.due);
      const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
      setNewDueDate(local.toISOString().slice(0, 16));
    } else {
      setNewDueDate("");
    }
  }

  function openCreateTask() {
    setNewTitle("");
    setNewPriority("MEDIUM");
    setNewSubject("");
    setNewDueDate("");
    setShowCreate(true);
  }

  async function handleSaveTask() {
    if (!editingTask || !newTitle.trim()) return;
    setIsSubmitting(true);
    try {
      const saved = await updateTask(editingTask.id, {
        title: newTitle.trim(),
        priority: newPriority,
        status: editingTask.status,
        dueDate: newDueDate ? new Date(newDueDate).toISOString() : undefined,
        subject: newSubject,
        description: editingTask.description ?? "",
      });
      setTasks((current) => current.map((task) => task.id === saved.id ? {
        ...task,
        title: saved.title,
        priority: saved.priority as CanonicalTaskPriority,
        due: saved.dueDate?.toISOString(),
        subject: saved.subject ?? undefined,
      } : task));
      setEditingTask(null);
      toast.success("Tugas berhasil diperbarui.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui tugas.");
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
      <header className="flex flex-col gap-5 md:pr-28">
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
          <Button onClick={openCreateTask}>Tugas Baru</Button>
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
      <div role="group" aria-label="Status tugas" className="flex gap-1 rounded-full bg-[var(--color-surface)] p-1 lg:max-w-3xl xl:max-w-[calc(100%-412px)]">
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
      <div className="flex flex-col gap-3 lg:max-w-3xl xl:max-w-[calc(100%-412px)]">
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
                    ? formatDateTime(task.due, timeFormat, timezone)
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
                action={<div className="flex flex-wrap gap-2">
                  {task.status === "TODO" && <Button variant="secondary" onClick={() => moveToInProgress(task.id)}>Kerjakan</Button>}
                  <Button variant="secondary" onClick={() => openEditTask(task)}>Edit</Button>
                </div>}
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
                <Button variant="secondary" onClick={openCreateTask}>Tugas Baru</Button>
              ) : (
                <Button variant="secondary" onClick={() => setActiveTab("TODO")}>Buka Inbox</Button>
              )
            }
          />
        )}
      </div>

      {/* Tugas Baru */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Tugas Baru"
        className="w-[calc(100%-3rem)] xl:ml-auto xl:mr-[max(48px,calc((100vw-var(--sidebar-width)-1180px)/2+48px))] xl:mt-[115px] xl:max-w-[380px] xl:backdrop:bg-transparent"
      >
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
          <Button className="xl:hidden" variant="secondary" onClick={() => setShowCreate(false)}>Batal</Button>
          <Button className="xl:w-full" onClick={handleAddTask} disabled={isSubmitting || !newTitle.trim()}>
            {isSubmitting ? "Menyimpan..." : <>Simpan<span className="hidden xl:inline">&nbsp;Tugas</span></>}
          </Button>
        </div>
      </Modal>

      <Modal open={editingTask !== null} onClose={() => setEditingTask(null)} title="Edit Tugas" className="w-[calc(100%-3rem)]">
        <div className="space-y-3">
          <Input label="Judul tugas" value={newTitle} onChange={(event) => setNewTitle(event.target.value)} maxLength={200} />
          <Select label="Prioritas" value={newPriority} onChange={(event) => setNewPriority(event.target.value as CanonicalTaskPriority)}>
            <option value="LOW">Rendah</option><option value="MEDIUM">Sedang</option><option value="HIGH">Tinggi</option>
          </Select>
          <Input label="Mata kuliah" value={newSubject} onChange={(event) => setNewSubject(event.target.value)} />
          <Input label="Tenggat" type="datetime-local" value={newDueDate} onChange={(event) => setNewDueDate(event.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditingTask(null)}>Batal</Button>
            <Button onClick={handleSaveTask} disabled={isSubmitting || !newTitle.trim()}>{isSubmitting ? "Menyimpan..." : "Simpan perubahan"}</Button>
          </div>
        </div>
      </Modal>

      {/* Course Selection Modal for Classroom Sync */}
      <Modal open={showCourseSelect} onClose={() => setShowCourseSelect(false)} title="Pilih Kelas" className="w-[calc(100%-3rem)]">
        <div className="flex flex-col gap-3">
          <p className="t-body text-text-secondary">Pilih kelas Classroom yang tugasnya mau disinkronkan.</p>
          {loadingCourses ? (
            <p role="status" className="t-body flex items-center justify-center gap-2 py-6">
              <IconSpinner size={20} className="animate-spin" aria-hidden="true" /> Memuat kelas...
            </p>
          ) : (
            <>
              {availableCourses.map((course) => (
                <label key={course.id} className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-[14px] border border-line bg-bg p-3">
                  <span className="relative size-6 shrink-0">
                    <input
                      type="checkbox"
                      checked={selectedCourses.includes(course.id)}
                      onChange={() => toggleCourseSelection(course.id)}
                      className="peer size-full cursor-pointer appearance-none rounded-[8px] border-2 border-text-secondary checked:border-accent checked:bg-accent"
                    />
                    <IconCheck size={16} aria-hidden="true" className="pointer-events-none absolute inset-1 hidden text-on-accent peer-checked:block" />
                  </span>
                  <span className="t-title min-w-0 break-words">
                    {course.name}{course.section ? ` ${course.section}` : ""}
                  </span>
                </label>
              ))}
              <p className="t-label text-text-secondary" aria-live="polite">{selectedCourses.length} kelas dipilih</p>
            </>
          )}
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => setShowCourseSelect(false)}>Batal</Button>
            <Button
              loading={isSyncing}
              disabled={loadingCourses || selectedCourses.length === 0}
              onClick={executeClassroomSync}
            >
              {isSyncing ? "Menyinkronkan..." : "Sinkronkan"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
