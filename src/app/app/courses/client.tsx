"use client";

import { motion, AnimatePresence } from "motion/react";
import { FloppyDisk } from "@phosphor-icons/react";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  createCourse,
  deleteCourse,
  getCourseDeletionImpact,
  createNote,
  updateNote,
  deleteNote as deleteNoteAction,
  toggleNoteVisibility,
  summarizeContent,
} from "@/lib/actions";
import { toast } from "sonner";
import { validateDocumentSize } from "@/lib/document-upload";
import { Button, buttonClass } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/feedback";
import { Tabs } from "@/components/ui/filters";
import { Input, Textarea } from "@/components/ui/form";
import { PageShell } from "@/components/ui/page-shell";
import { IconArrowSquareOut, IconCaretRight, IconChalkboardTeacher, IconFilePdf, IconLink, IconNotePencil } from "@/components/ui/icons";
import { IconArrowLeft, IconArrowsClockwise, IconBookOpen, IconCheckCircle, IconClock, IconEye, IconEyeSlash, IconFileText, IconGoogleLogo, IconGraduationCap, IconMagnifyingGlass, IconNotebook, IconPlus, IconSparkle, IconTrash, IconWarningCircle, IconX } from "@/components/ui/icons";

type CourseDocument = {
  id: string;
  title: string;
  fileUrl: string | null;
  mimeType: string | null;
  fileSize: number | null;
  classroomId: string | null;
  classroomUrl: string | null;
  createdAt: Date;
  createdAtFormatted: string;
};

type Course = {
  id: string;
  title: string;
  description: string | null;
  courseId: string | null; // Google Classroom course ID
  createdAt: Date;
  documentCount: number;
  documents: CourseDocument[];
};

type Note = {
  id: string;
  title: string;
  content: string;
  preview: string;
  subject: string;
  visibility?: "public" | "private";
  updatedAt: string;
  courseId: string | null;
};

type SaveStatus = "idle" | "saving" | "saved" | "error";
type ActiveTab = "modul" | "catatan";
const learnTabs = [
  { value: "modul", label: "Modul" },
  { value: "catatan", label: "Catatan" },
] as const;

const sizeFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

function formatMaterialSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${sizeFormatter.format(bytes / 1024)} KB`
    : `${sizeFormatter.format(bytes / (1024 * 1024))} MB`;
}

export default function CoursesClient({
  initialCourses,
  initialNotes,
}: {
  initialCourses: Course[];
  initialNotes: Note[];
}) {
  // Tab state
  const [activeTab, setActiveTab] = useState<ActiveTab>("modul");

  // Course state
  const [courses, setCourses] = useState(initialCourses);
  const [createOpen, setCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [courseImpact, setCourseImpact] = useState<Awaited<ReturnType<typeof getCourseDeletionImpact>> | null>(null);
  const [isDeletingCourse, setIsDeletingCourse] = useState(false);

  // Note state
  const [notes, setNotes] = useState(initialNotes);
  const [selectedNote, setSelectedNote] = useState<Note | null>(
    initialNotes.length > 0 ? initialNotes[0] : null
  );
  const [editorTitle, setEditorTitle] = useState(
    initialNotes.length > 0 ? initialNotes[0].title : ""
  );
  const [editorContent, setEditorContent] = useState(
    initialNotes.length > 0 ? initialNotes[0].content : ""
  );
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [noteSearch, setNoteSearch] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "public" | "private">("all");
  const [noteCourseFilter, setNoteCourseFilter] = useState<string>("all");

  // Classroom sync state
  const [showClassroomSelect, setShowClassroomSelect] = useState(false);
  const [classroomCourses, setClassroomCourses] = useState<any[]>([]);
  const [selectedClassroomCourses, setSelectedClassroomCourses] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);

  // Course document viewer state
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Save timeout
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const filteredNotes = notes.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(noteSearch.toLowerCase()) ||
      n.content.toLowerCase().includes(noteSearch.toLowerCase());
    if (!matchesSearch) return false;
    if (visibilityFilter !== "all" && (n.visibility || "private") !== visibilityFilter) return false;
    if (noteCourseFilter !== "all" && n.courseId !== noteCourseFilter) return false;
    return true;
  });

  const performSave = useCallback(
    async (id: string, titleToSave: string, contentToSave: string) => {
      if (!id || id.startsWith("temp-")) return;
      setSaveStatus("saving");

      try {
        await updateNote(id, {
          title: titleToSave.trim() || "Catatan Tanpa Judul",
          content: contentToSave,
        });

        setNotes((current) =>
          current.map((n) =>
            n.id === id
              ? {
                  ...n,
                  title: titleToSave.trim() || "Catatan Tanpa Judul",
                  content: contentToSave,
                  preview: contentToSave.slice(0, 100),
                  updatedAt: "Baru saja",
                }
              : n
          )
        );

        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 2500);
      } catch (err: any) {
        setSaveStatus("error");
        toast.error(err.message || "Gagal menyimpan catatan.");
      }
    },
    []
  );

  const triggerDebouncedSave = (newTitle: string, newContent: string) => {
    if (!selectedNote || selectedNote.id.startsWith("temp-")) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    setSaveStatus("saving");
    saveTimeoutRef.current = setTimeout(() => {
      performSave(selectedNote.id, newTitle, newContent);
    }, 750);
  };

  function openNote(note: Note) {
    if (selectedNote && saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      performSave(selectedNote.id, editorTitle, editorContent);
    }

    setSelectedNote(note);
    setEditorTitle(note.title);
    setEditorContent(note.content);
    setSaveStatus("idle");
  }

  async function createNewNote() {
    const tempId = `temp-${Date.now()}`;
    const newNote: Note = {
      id: tempId,
      title: "Catatan Baru",
      content: "",
      preview: "",
      subject: "Umum",
      updatedAt: "Baru saja",
      courseId: null,
    };

    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
    setEditorTitle(newNote.title);
    setEditorContent("");
    setSaveStatus("idle");

    try {
      const saved = await createNote({ title: newNote.title, content: "" });
      setNotes((curr) =>
        curr.map((n) => (n.id === tempId ? { ...n, id: saved.id } : n))
      );
      setSelectedNote((curr) =>
        curr?.id === tempId ? { ...curr, id: saved.id } : curr
      );
      toast.success("Catatan baru dibuat!");
    } catch (e: any) {
      setNotes((curr) => curr.filter((n) => n.id !== tempId));
      toast.error(e.message || "Gagal membuat catatan.");
    }
  }

  async function handleDeleteNote(id: string) {
    const previous = [...notes];
    setNotes(notes.filter((n) => n.id !== id));

    if (selectedNote?.id === id) {
      const remaining = notes.filter((n) => n.id !== id);
      if (remaining.length > 0) {
        openNote(remaining[0]);
      } else {
        setSelectedNote(null);
        setEditorTitle("");
        setEditorContent("");
      }
    }

    try {
      await deleteNoteAction(id);
      toast.success("Catatan berhasil dihapus.");
    } catch (err: any) {
      setNotes(previous);
      toast.error(err.message || "Gagal menghapus catatan.");
    }
  }

  async function handleToggleVisibility(id: string) {
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    const previousVisibility = note.visibility;
    const newVisibility = previousVisibility === "public" ? "private" : "public";

    setNotes((current) =>
      current.map((n) => (n.id === id ? { ...n, visibility: newVisibility } : n))
    );
    if (selectedNote?.id === id) {
      setSelectedNote((prev) => prev ? { ...prev, visibility: newVisibility } : null);
    }

    try {
      await toggleNoteVisibility(id);
      toast.success(`Catatan sekarang ${newVisibility === "public" ? "publik" : "privat"}.`);
    } catch (err: any) {
      setNotes((current) =>
        current.map((n) => (n.id === id ? { ...n, visibility: previousVisibility } : n))
      );
      toast.error(err.message || "Gagal mengubah visibilitas.");
    }
  }

  async function handleSummarize() {
    if (!editorContent.trim()) {
      toast.error("Tulis konten catatan terlebih dahulu sebelum membuat ringkasan AI.");
      return;
    }

    setIsSummarizing(true);
    try {
      const summary = await summarizeContent(editorContent);
      const updatedContent = `${editorContent}\n\n---\n### AI Summary\n${summary}`;
      setEditorContent(updatedContent);

      if (selectedNote) {
        await performSave(selectedNote.id, editorTitle, updatedContent);
      }
      toast.success("Ringkasan AI berhasil dibuat dan disimpan!");
    } catch (e: any) {
      toast.error(e.message || "Gagal membuat ringkasan.");
    } finally {
      setIsSummarizing(false);
    }
  }

  // Course handlers
  const handleCreate = async () => {
    if (!title.trim()) {
      toast.error("Nama topik / modul belajar tidak boleh kosong.");
      return;
    }

    setIsCreating(true);
    const tempId = `temp-${Date.now()}`;
    const newCourse: Course = {
      id: tempId,
      title: title.trim(),
      description: desc.trim() || null,
      courseId: null,
      createdAt: new Date(),
      documentCount: 0,
      documents: [],
    };

    setCourses([newCourse, ...courses]);
    setTitle("");
    setDesc("");

    try {
      const saved = await createCourse(newCourse.title, newCourse.description || undefined);
      setCourses((curr) => curr.map((c) => (c.id === tempId ? { ...c, id: saved.id } : c)));
      setCreateOpen(false);
      toast.success("Modul belajar berhasil ditambahkan!");
    } catch (e: any) {
      setCourses((curr) => curr.filter((c) => c.id !== tempId));
      toast.error(e.message || "Gagal membuat modul belajar.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (course: Course, e: React.MouseEvent) => {
    e.stopPropagation();
    setCourseToDelete(course);
    setCourseImpact(null);
    try {
      setCourseImpact(await getCourseDeletionImpact(course.id));
    } catch (error) {
      setCourseToDelete(null);
      toast.error(error instanceof Error ? error.message : "Gagal memuat dampak penghapusan modul.");
    }
  };

  const confirmDeleteCourse = async () => {
    if (!courseToDelete || !courseImpact) return;
    setIsDeletingCourse(true);
    try {
      const result = await deleteCourse(courseToDelete.id);
      setCourses((current) => current.filter((course) => course.id !== courseToDelete.id));
      setCourseToDelete(null);
      if (result.cleanupFailed) {
        toast.warning(`Modul dihapus, tetapi ${result.cleanupFailed} file belum terhapus dari penyimpanan. Hubungi dukungan.`);
      } else {
        toast.success("Modul dan file terkait berhasil dihapus.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus modul belajar.");
    } finally {
      setIsDeletingCourse(false);
    }
  };

  // Classroom sync handlers
  async function handleSyncClassroom() {
    if (!showClassroomSelect) {
      setIsLoadingCourses(true);
      try {
        const res = await fetch("/api/classroom/courses");
        if (res.ok) {
          const data = await res.json();
          setClassroomCourses(data.courses || []);
          if (data.courses?.length === 0) {
            toast.info("Tidak ada kelas yang ditemukan di Google Classroom.");
            return;
          }
        } else {
          const { signIn } = await import("next-auth/react");
          await signIn("google", { callbackUrl: "/app/courses" });
          return;
        }
      } catch (e) {
        toast.error("Gagal mengambil daftar kelas dari Google Classroom.");
        return;
      } finally {
        setIsLoadingCourses(false);
      }
    }
    setShowClassroomSelect(!showClassroomSelect);
  }

  async function executeClassroomSync() {
    if (selectedClassroomCourses.length === 0) {
      toast.error("Pilih minimal satu kelas untuk disinkronkan.");
      return;
    }

    setShowClassroomSelect(false);
    setIsSyncing(true);
    try {
      const res = await fetch("/api/classroom/sync-materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseIds: selectedClassroomCourses }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message || `Berhasil menyinkronkan ${result.syncedDocuments} materi dari ${result.syncedCourses} kelas.`);
        window.location.reload();
      } else if (!result.connected) {
        toast.info("Menghubungkan akun Google Classroom...");
        const { signIn } = await import("next-auth/react");
        await signIn("google", { callbackUrl: "/app/courses" });
      } else {
        toast.info(result.message || "Tidak ada materi baru dari Google Classroom.");
      }
    } catch (e: any) {
      toast.error(e.message || "Gagal menyinkronkan materi.");
    } finally {
      setIsSyncing(false);
      setSelectedClassroomCourses([]);
    }
  }

  function toggleClassroomCourse(courseId: string) {
    setSelectedClassroomCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  }

  return (
    <div className="w-full">
      {!selectedCourse && (
        <div className="mb-4">
          <PageShell title="Belajar" desc="Modul mata kuliah, materi dari Classroom, dan catatanmu.">
            <Tabs
              label="Bagian Belajar"
              options={learnTabs}
              value={activeTab}
              onChange={setActiveTab}
              className="w-full md:max-w-[360px] [&>button]:min-h-10 [&>button]:flex-1"
            />
          </PageShell>
        </div>
      )}

      {/* Classroom Selection Modal */}
      <AnimatePresence>
        {showClassroomSelect && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 bg-[var(--color-surface)] border border-[var(--color-border)] p-5 rounded-[22px]"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[var(--color-text)] flex items-center gap-2">
                <IconGoogleLogo size={16} className="text-[var(--color-link)]" />
                Pilih Kelas Google Classroom
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--color-text-muted)]">
                  {selectedClassroomCourses.length} dipilih
                </span>
                <button
                  onClick={executeClassroomSync}
                  disabled={selectedClassroomCourses.length === 0 || isSyncing}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-full hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50"
                >
                  {isSyncing ? (
                    <IconArrowsClockwise size={12} className="animate-spin" />
                  ) : (
                    <IconArrowsClockwise size={12} />
                  )}
                  Sinkronkan
                </button>
                <button
                  onClick={() => {
                    setShowClassroomSelect(false);
                    setSelectedClassroomCourses([]);
                  }}
                  className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                >
                  <IconX size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {classroomCourses.map((course) => (
                <label
                  key={course.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] hover:border-[var(--color-primary)] cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedClassroomCourses.includes(course.id)}
                    onChange={() => toggleClassroomCourse(course.id)}
                    className="w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary-text)] focus:ring-[var(--color-primary)]"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-[var(--color-text)]">{course.name}</p>
                    {course.section && (
                      <p className="text-[10px] text-[var(--color-text-muted)]">{course.section}</p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {activeTab === "modul" && !selectedCourse && (
        <section aria-label="Daftar modul" className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2 md:flex">
            <Button variant="secondary" loading={isLoadingCourses || isSyncing} onClick={handleSyncClassroom} className="px-2 md:px-[22px]">
              {isLoadingCourses ? "Memuat..." : "Sync Classroom"}
            </Button>
            <Button onClick={() => setCreateOpen(true)} className="px-2 md:px-[22px]">Tambah Modul</Button>
          </div>
          {courses.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {courses.map((course) => (
                <div key={course.id} className="relative flex rounded-[18px] border border-line bg-surface">
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(course)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-[18px] py-3.5 pl-4 pr-2 text-left hover:bg-[var(--color-surface-hover)]"
                  >
                    <span className="flex min-w-0 flex-col gap-1.5">
                      <span className="t-title break-words">{course.title}</span>
                      <span className="t-label text-text-secondary">{course.documentCount} materi</span>
                      {course.courseId ? (
                        <span className="t-label flex items-center gap-1 py-1 text-link">
                          <IconChalkboardTeacher size={14} aria-hidden="true" /> Dari Classroom
                        </span>
                      ) : (
                        <span className="t-label flex items-center gap-1 text-text-secondary">
                          <IconNotePencil size={14} aria-hidden="true" /> Manual
                        </span>
                      )}
                    </span>
                    <IconCaretRight size={24} className="ml-11 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={(event) => handleDelete(course, event)}
                    className="absolute right-9 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full hover:bg-bg"
                    aria-label={`Hapus modul ${course.title}`}
                  >
                    <IconTrash size={22} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<IconGraduationCap size={24} />} title="Belum ada modul" description="Tambah modul sendiri atau sinkronkan materi dari Classroom." />
          )}
        </section>
      )}

      <Modal title="Tambah Modul" open={createOpen} onClose={() => setCreateOpen(false)}>
        <div className="flex flex-col gap-4">
          <Input label="Nama mata kuliah atau topik" placeholder="Contoh: Kalkulus 2" value={title} onChange={(event) => setTitle(event.target.value)} />
          <Textarea label="Deskripsi (opsional)" placeholder="Contoh: Materi pertemuan 1 sampai 7" value={desc} onChange={(event) => setDesc(event.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button loading={isCreating} disabled={!title.trim()} onClick={handleCreate}>
              {isCreating ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal title="Hapus Modul?" open={Boolean(courseToDelete)} onClose={() => { if (!isDeletingCourse) setCourseToDelete(null); }}>
        {courseImpact ? (
          <div className="space-y-4">
            <p className="t-body">Modul <strong>{courseImpact.title}</strong> akan dihapus bersama {courseImpact.documents} dokumen dan {courseImpact.flashcards} kartu belajar.</p>
            <p className="text-sm text-text-secondary">{courseImpact.tasks} tugas, {courseImpact.notes} catatan, dan {courseImpact.events} jadwal yang terhubung ke modul tetap ada, tetapi tidak lagi terhubung ke modul ini.</p>
            <p className="text-sm text-text-secondary">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" disabled={isDeletingCourse} onClick={() => setCourseToDelete(null)}>Batal</Button>
              <Button variant="danger" loading={isDeletingCourse} onClick={confirmDeleteCourse}>Hapus Modul</Button>
            </div>
          </div>
        ) : <p role="status" className="t-body">Menghitung data yang akan dihapus...</p>}
      </Modal>

      {selectedCourse && (
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setSelectedCourse(null)}
              className="t-label flex min-h-11 items-center gap-3 self-start rounded-full pr-3 text-text-secondary"
              aria-label="Kembali ke Belajar"
            >
              <span className="grid size-11 place-items-center text-text"><IconArrowLeft size={22} aria-hidden="true" /></span>
              Belajar
            </button>
            <h1 className="type-headline">{selectedCourse.title}</h1>
            {selectedCourse.description && <p className="t-body text-text-secondary">{selectedCourse.description}</p>}
            {selectedCourse.courseId && (
              <span className="t-label flex items-center gap-1 py-1 text-link">
                <IconChalkboardTeacher size={14} aria-hidden="true" /> Dari Classroom
              </span>
            )}
          </div>

          <section aria-labelledby="course-materials-heading" className="flex flex-col gap-4">
            <label className={buttonClass("secondary", "md", "relative w-full cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link")}>
              Tambah Materi Manual
              <input
                type="file"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file || !selectedCourse) return;
                  try {
                    validateDocumentSize(file.size);
                  } catch (error) {
                    toast.error((error as Error).message);
                    e.target.value = "";
                    return;
                  }
                  const fd = new FormData();
                  fd.append("file", file);
                  fd.append("courseId", selectedCourse.id);
                  const toastId = toast.loading("Mengunggah materi...");
                  try {
                    const { uploadDocument } = await import("@/lib/actions");
                    await uploadDocument(fd);
                    toast.success("Materi berhasil ditambahkan!");
                    window.location.reload();
                  } catch (err: any) {
                    toast.error(err.message || "Gagal mengunggah materi.");
                  } finally {
                    toast.dismiss(toastId);
                    e.target.value = "";
                  }
                }}
              />
            </label>
            <h2 id="course-materials-heading" className="type-headline">Materi</h2>
            {selectedCourse.documents.length > 0 ? (
              <div className="flex flex-col gap-4">
                {selectedCourse.documents.map((doc) => {
                  const FileIcon = doc.mimeType === "application/pdf" ? IconFilePdf : doc.mimeType === "text/html" ? IconLink : IconFileText;
                  const metadata = [
                    !doc.classroomId && "Manual",
                    doc.createdAtFormatted,
                    doc.fileSize && formatMaterialSize(doc.fileSize),
                  ].filter(Boolean).join(" · ");
                  return (
                    <div key={doc.id} className="flex items-center gap-3 rounded-[18px] border border-line bg-surface py-3 pl-3.5 pr-1.5">
                      <FileIcon size={24} className="shrink-0" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="t-title truncate" title={doc.title}>{doc.title}</p>
                        <p className="t-label mt-1 text-text-secondary">{metadata}</p>
                        {doc.classroomId && (
                          <span className="t-label mt-1 flex items-center gap-1 py-1 text-link">
                            <IconChalkboardTeacher size={14} aria-hidden="true" /> Dari Classroom
                          </span>
                        )}
                      </div>
                      {doc.fileUrl && (
                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" aria-label={`Buka ${doc.title}`} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-bg">
                          <IconArrowSquareOut size={22} aria-hidden="true" />
                        </a>
                      )}
                      {doc.classroomUrl && (
                        <a href={doc.classroomUrl} target="_blank" rel="noopener noreferrer" aria-label={`Buka ${doc.title} di Classroom`} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-bg">
                          <IconChalkboardTeacher size={22} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState icon={<IconFileText size={24} />} title="Belum ada materi" description="Tambah materi manual atau sinkronkan materi dari Classroom." />
            )}
          </section>
        </div>
      )}

      {/* CATATAN TAB */}
      <AnimatePresence>
        {activeTab === "catatan" && !selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex h-[calc(100vh-220px)] min-h-[400px] overflow-hidden rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
          >
            {/* Notes Sidebar */}
            <div
              className={`flex w-full flex-col border-r border-[var(--color-border)] md:w-[300px] lg:w-[340px] ${
                selectedNote ? "hidden md:flex" : "flex"
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--color-border)] p-4">
                <div>
                  <h2 className="text-sm font-bold text-[var(--color-text)]">Catatan</h2>
                  <p className="text-xs text-[var(--color-text-muted)]">{notes.length} catatan</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={createNewNote}
                  className="flex items-center justify-center rounded-xl bg-[var(--color-primary)] p-2 text-[var(--color-on-primary)] shadow-sm hover:bg-[var(--color-primary-hover)] transition-colors"
                  aria-label="Catatan baru"
                >
                  <IconPlus size={18} />
                </motion.button>
              </div>

              {/* Search & Filters */}
              <div className="p-3 space-y-2">
                <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2">
                  <IconMagnifyingGlass size={16} className="text-[var(--color-text-muted)]" />
                  <input
                    type="text"
                    value={noteSearch}
                    onChange={(e) => setNoteSearch(e.target.value)}
                    placeholder="Cari catatan..."
                    className="flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] outline-none"
                  />
                </div>

                {/* Course Filter */}
                <select
                  value={noteCourseFilter}
                  onChange={(e) => setNoteCourseFilter(e.target.value)}
                  className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[12px] px-3 py-2 text-xs text-[var(--color-text)] outline-none"
                >
                  <option value="all">Semua Modul</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>

                {/* Visibility Filter */}
                <div className="flex items-center gap-1.5">
                  {[
                    { id: "all", label: "Semua" },
                    { id: "private", label: "Privat" },
                    { id: "public", label: "Publik" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setVisibilityFilter(tab.id as any)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        visibilityFilter === tab.id
                          ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                          : "bg-[var(--color-bg)] text-[var(--color-text-muted)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes List */}
              <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5">
                <AnimatePresence>
                  {filteredNotes.map((note, i) => (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, delay: i * 0.02 }}
                      onClick={() => openNote(note)}
                      className={`group w-full rounded-xl p-3 text-left transition-colors cursor-pointer ${
                        selectedNote?.id === note.id
                          ? "bg-[var(--color-primary-light)] border border-[var(--color-primary)]/20"
                          : "hover:bg-[var(--color-surface-hover)] border border-transparent"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm font-semibold truncate flex-1 ${
                            selectedNote?.id === note.id ? "text-[var(--color-primary-text)]" : "text-[var(--color-text)]"
                          }`}
                        >
                          {note.title}
                        </p>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleVisibility(note.id);
                            }}
                            className={`h-5 w-5 flex items-center justify-center rounded-md transition-colors ${
                              note.visibility === "public"
                                ? "text-[var(--color-primary-text)]"
                                : "text-[var(--color-text-muted)]"
                            }`}
                            title={note.visibility === "public" ? "Publik" : "Privat"}
                          >
                            {note.visibility === "public" ? <IconEye size={12} /> : <IconEyeSlash size={12} />}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNote(note.id);
                            }}
                            className="hidden h-5 w-5 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-error)] group-hover:flex transition-colors"
                          >
                            <IconTrash size={13} />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)] line-clamp-2">
                        {note.content ? note.content.slice(0, 80) : "(Catatan kosong)"}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--color-text-muted)]">
                        <span className="rounded-full bg-[var(--color-bg)] px-2 py-0.5 font-medium border border-[var(--color-border)]">
                          {note.subject}
                        </span>
                        <span>{note.updatedAt}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {filteredNotes.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <IconNotebook size={40} className="text-[var(--color-text-muted)] mb-2 opacity-50" />
                    <p className="text-sm font-medium text-[var(--color-text-muted)]">
                      {notes.length === 0 ? "Belum ada catatan" : "Tidak ada catatan ditemukan"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Editor Area */}
            <div className={`flex flex-1 flex-col ${!selectedNote ? "hidden md:flex" : "flex"}`}>
              {selectedNote ? (
                <>
                  {/* Editor Header */}
                  <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 md:px-6 py-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <button
                        onClick={() => setSelectedNote(null)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] md:hidden"
                      >
                        <IconArrowLeft size={18} />
                      </button>
                      <input
                        type="text"
                        value={editorTitle}
                        onChange={(e) => {
                          setEditorTitle(e.target.value);
                          triggerDebouncedSave(e.target.value, editorContent);
                        }}
                        placeholder="Judul Catatan..."
                        className="text-base md:text-lg font-bold text-[var(--color-text)] bg-transparent outline-none flex-1 min-w-0 placeholder:text-[var(--color-text-muted)]"
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <div className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
                        {saveStatus === "saving" && (
                          <span className="inline-flex items-center gap-1 text-[var(--color-link)]">
                            <IconClock size={13} className="animate-spin" /> Menyimpan...
                          </span>
                        )}
                        {saveStatus === "saved" && (
                          <span className="inline-flex items-center gap-1 text-[var(--color-primary-text)]">
                            <IconCheckCircle size={13} /> Tersimpan
                          </span>
                        )}
                        {saveStatus === "error" && (
                          <span className="inline-flex items-center gap-1 text-[var(--color-error)]">
                            <IconWarningCircle size={13} /> Gagal
                          </span>
                        )}
                        {saveStatus === "idle" && <span className="text-[11px] opacity-70">Autosave</span>}
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSummarize}
                        disabled={isSummarizing || !editorContent.trim()}
                        className="flex items-center gap-1 px-2 md:px-3 py-1.5 rounded-xl bg-[var(--color-ai)]/10 text-[var(--color-ai)] hover:bg-[var(--color-ai)]/20 text-xs font-semibold disabled:opacity-50"
                      >
                        <IconSparkle size={14} className={isSummarizing ? "animate-spin" : ""} />
                        <span className="hidden sm:inline">{isSummarizing ? "Meringkas..." : "AI"}</span>
                      </motion.button>

                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => performSave(selectedNote.id, editorTitle, editorContent)}
                        className="flex items-center gap-1 px-2 md:px-3 py-1.5 rounded-full bg-[var(--color-primary)] text-[var(--color-on-primary)] text-xs font-semibold"
                      >
                        <FloppyDisk size={14} weight="bold" />
                        <span className="hidden sm:inline">Simpan</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Editor Body */}
                  <div className="flex-1 overflow-y-auto p-4 md:p-6">
                    <textarea
                      value={editorContent}
                      onChange={(e) => {
                        setEditorContent(e.target.value);
                        triggerDebouncedSave(editorTitle, e.target.value);
                      }}
                      placeholder="Tulis catatan materi kuliah di sini..."
                      className="h-full w-full resize-none bg-transparent text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] outline-none font-sans min-h-[200px]"
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center text-center p-8">
                  <IconNotebook size={56} className="text-[var(--color-text-muted)] mb-3 opacity-40" />
                  <p className="text-base font-semibold text-[var(--color-text)]">
                    Pilih catatan untuk mengedit
                  </p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)] max-w-sm">
                    Atau klik tombol "+" untuk membuat catatan baru.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
