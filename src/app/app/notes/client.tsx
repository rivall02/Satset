"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import {
  createNote,
  updateNote,
  deleteNote as deleteNoteAction,
  summarizeContent,
  toggleNoteVisibility,
  setNoteCourse,
} from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { ChipFilter } from "@/components/ui/filters";
import { IconArrowLeft, IconCheckCircle, IconClock, IconGlobe, IconLock, IconMagnifyingGlass, IconNotebook, IconTrash, IconWarningCircle } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";
import { Select } from "@/components/ui/form";

interface Note {
  id: string;
  title: string;
  content: string;
  preview: string;
  subject: string;
  courseId?: string | null;
  visibility?: "public" | "private";
  updatedAt: string;
}

type SaveStatus = "idle" | "saving" | "saved" | "error";
const visibilityOptions = [
  { value: "all", label: "Semua" },
  { value: "private", label: "Privat" },
  { value: "public", label: "Publik" },
] as const;

export default function NotesClient({ initialNotes, courses }: { initialNotes: Note[]; courses: { id: string; title: string }[] }) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [search, setSearch] = useState("");
  const [mobileEditorOpen, setMobileEditorOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(
    initialNotes.length > 0 ? initialNotes[0] : null
  );

  // Editor State
  const [editorTitle, setEditorTitle] = useState(
    initialNotes.length > 0 ? initialNotes[0].title : ""
  );
  const [editorContent, setEditorContent] = useState(
    initialNotes.length > 0 ? initialNotes[0].content : ""
  );
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "public" | "private">("all");

  // Save timeout ref for debouncing
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const latestContentRef = useRef({ title: editorTitle, content: editorContent });

  useEffect(() => {
    latestContentRef.current = { title: editorTitle, content: editorContent };
  }, [editorTitle, editorContent]);

  const filtered = notes.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.subject.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (visibilityFilter === "all") return true;
    return (n.visibility || "private") === visibilityFilter;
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

        // Update in notes list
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

  // Autosave trigger on editor change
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
    // If there is an unsaved pending save for current note, flush it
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
    };

    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
    setMobileEditorOpen(true);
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

  async function handleCourseChange(note: Note, courseId: string | null) {
    const subject = courses.find((course) => course.id === courseId)?.title ?? "Umum";
    setNotes((current) => current.map((item) => item.id === note.id ? { ...item, courseId, subject } : item));
    setSelectedNote((current) => current?.id === note.id ? { ...current, courseId, subject } : current);
    try {
      await setNoteCourse(note.id, courseId);
      toast.success(courseId ? "Catatan ditautkan ke modul." : "Tautan modul dihapus.");
    } catch (error) {
      setNotes((current) => current.map((item) => item.id === note.id ? note : item));
      setSelectedNote((current) => current?.id === note.id ? note : current);
      toast.error(error instanceof Error ? error.message : "Gagal menautkan catatan.");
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

  const showMobileEditor = mobileEditorOpen && selectedNote !== null;
  const saveLabel = saveStatus === "saving" ? "Menyimpan..." : saveStatus === "error" ? "Gagal simpan" : "Tersimpan";

  return (
    <div
      data-note-editor={showMobileEditor || undefined}
      className={showMobileEditor ? "[&>div>header]:max-md:hidden" : undefined}
    >
      <PageShell title="Catatan" desc="Tulis, simpan, dan ringkas materi kuliah.">
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
          <section aria-label="Daftar catatan" className={`min-w-0 flex-col gap-4 ${showMobileEditor ? "hidden md:flex" : "flex"}`}>
            <Button onClick={createNewNote} className="md:self-start">Catatan Baru</Button>
            <label className="relative block">
              <span className="sr-only">Cari catatan</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari catatan..."
                className="h-12 w-full rounded-[12px] border-[1.5px] border-text-secondary bg-surface px-4 pr-11 text-[15px] placeholder:text-text-secondary"
              />
              <IconMagnifyingGlass size={20} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
            </label>
            <ChipFilter
              label="Visibilitas catatan"
              options={visibilityOptions}
              value={visibilityFilter}
              onChange={setVisibilityFilter}
              className="flex-wrap overflow-visible pb-0 [&>button]:min-h-10"
            />
            {filtered.map((note) => {
              const isPublic = note.visibility === "public";
              return (
                <div key={note.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-pressed={selectedNote?.id === note.id}
                    onClick={() => {
                      openNote(note);
                      setMobileEditorOpen(true);
                    }}
                    className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[18px] border border-line bg-surface p-3.5 text-left hover:border-text-secondary"
                  >
                    <span className="t-title line-clamp-2">{note.title}</span>
                    <span className="t-body line-clamp-2 text-text-secondary">{note.content || "Catatan kosong"}</span>
                    <span className="t-label flex items-center gap-1.5 text-text-secondary">
                      {isPublic ? <IconGlobe size={20} aria-hidden="true" /> : <IconLock size={14} aria-hidden="true" />}
                      {isPublic ? "Publik, dibagikan ke Komunitas" : "Privat"} · {note.updatedAt}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus catatan ${note.title}`}
                    className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface"
                    onClick={() => handleDeleteNote(note.id)}
                  >
                    <IconTrash size={22} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <EmptyState
                icon={search ? <IconMagnifyingGlass size={24} /> : <IconNotebook size={24} />}
                title={notes.length === 0 ? "Belum ada catatan" : "Tidak ada catatan yang cocok"}
                description={notes.length === 0 ? "Tulis catatan pertama dari materi kuliah hari ini." : "Coba kata lain atau ganti filter."}
              />
            )}
          </section>

          <section aria-label="Editor catatan" className={`min-w-0 flex-col gap-4 ${showMobileEditor ? "flex" : "hidden md:flex"}`}>
            {selectedNote ? (
              <>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Kembali ke daftar catatan"
                    className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface md:hidden"
                    onClick={() => setMobileEditorOpen(false)}
                  >
                    <IconArrowLeft size={22} aria-hidden="true" />
                  </button>
                  <span
                    role="status"
                    className={`t-label flex flex-1 items-center gap-1.5 ${saveStatus === "error" ? "text-error" : saveStatus === "saving" ? "text-text-secondary" : "text-success-text"}`}
                  >
                    {saveStatus === "error" ? <IconWarningCircle size={16} aria-hidden="true" /> : saveStatus === "saving" ? <IconClock size={16} aria-hidden="true" /> : <IconCheckCircle size={16} aria-hidden="true" />}
                    {saveLabel}
                  </span>
                  <button
                    type="button"
                    aria-pressed={selectedNote.visibility === "public"}
                    aria-label="Publikasikan catatan"
                    className="t-label min-h-10 rounded-full border-[1.5px] border-text-secondary px-4 hover:border-text"
                    onClick={() => handleToggleVisibility(selectedNote.id)}
                  >
                    {selectedNote.visibility === "public" ? "Publik" : "Privat"}
                  </button>
                </div>
                <input
                  aria-label="Judul catatan"
                  value={editorTitle}
                  onChange={(e) => {
                    setEditorTitle(e.target.value);
                    triggerDebouncedSave(e.target.value, editorContent);
                  }}
                  placeholder="Judul catatan"
                  className="t-title w-full rounded-sm bg-transparent"
                />
                <p className="t-label text-text-secondary">{selectedNote.subject} · Diubah {notes.find((note) => note.id === selectedNote.id)?.updatedAt ?? selectedNote.updatedAt}</p>
                <Select label="Modul catatan" value={selectedNote.courseId ?? ""} disabled={selectedNote.id.startsWith("temp-")} onChange={(event) => handleCourseChange(selectedNote, event.target.value || null)}>
                  <option value="">Tanpa modul</option>
                  {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
                </Select>
                <div className="rounded-[18px] border border-line bg-surface p-4">
                  <textarea
                    aria-label="Isi catatan"
                    value={editorContent}
                    onChange={(e) => {
                      setEditorContent(e.target.value);
                      triggerDebouncedSave(editorTitle, e.target.value);
                    }}
                    placeholder="Tulis catatanmu di sini..."
                    className="t-body block min-h-32 w-full resize-none rounded-sm bg-transparent [field-sizing:content] placeholder:text-text-secondary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 md:flex">
                  <Button variant="secondary" loading={isSummarizing} disabled={!editorContent.trim()} onClick={handleSummarize}>
                    {isSummarizing ? "Meringkas..." : "Ringkas"}
                  </Button>
                  <Button onClick={() => performSave(selectedNote.id, editorTitle, editorContent)}>Simpan</Button>
                </div>
              </>
            ) : (
              <EmptyState icon={<IconNotebook size={24} />} title="Pilih catatan untuk mulai menulis" />
            )}
          </section>
        </div>
      </PageShell>
    </div>
  );
}
