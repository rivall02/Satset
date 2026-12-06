"use client";

import { SpinnerGap } from "@phosphor-icons/react";
import { useState, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { validateDocumentSize } from "@/lib/document-upload";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/feedback";
import { FolderCard } from "@/components/ui/folder-card";
import { Input } from "@/components/ui/form";
import { PageShell } from "@/components/ui/page-shell";
import {
  uploadDocument,
  deleteDocument,
  summarizeContent,
  generateQuizFromContent,
  createCourse,
  syncClassroomMaterials,
} from "@/lib/actions";
import { IconBrain, IconChalkboardTeacher, IconFilePdf, IconFileText, IconGameController, IconLightning, IconMagnifyingGlass, IconTrash, IconUploadSimple } from "@/components/ui/icons";

type FileDoc = {
  id: string;
  name: string;
  size: string;
  type: string;
  content: string;
  date: string;
  downloadUrl?: string;
  fromClassroom?: boolean;
};

type Course = {
  id: string;
  title: string;
  description: string;
  flashcardCount: number;
};

type QuizQuestion = {
  question: string;
  options: string[];
  correctAnswer: string;
};

function FolderTool({ icon, title, caption }: { icon: ReactNode; title: string; caption: string }) {
  return (
    <span className="flex min-w-0 flex-col gap-2">
      <span aria-hidden="true" className="grid size-10 place-items-center rounded-[12px] border-2 border-navy bg-white text-navy">{icon}</span>
      <span className="t-title break-words">{title}</span>
      <span className="t-label">{caption}</span>
    </span>
  );
}

export default function FilesClient({
  initialFiles,
  initialCourses,
}: {
  initialFiles: FileDoc[];
  initialCourses: Course[];
}) {
  const [files, setFiles] = useState<FileDoc[]>(initialFiles);
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [search, setSearch] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // AI Feature modals
  const [activeFeature, setActiveFeature] = useState<"summary" | "quiz" | "game" | null>(null);
  const [selectedFileForAI, setSelectedFileForAI] = useState<FileDoc | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [summaryResult, setSummaryResult] = useState("");
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);

  // Course modal
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      validateDocumentSize(file.size);
    } catch (error) {
      toast.error((error as Error).message);
      e.target.value = "";
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading("Mengunggah dan mengamankan dokumen...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadDocument(formData);

      if (res.success && res.document) {
        const newDoc: FileDoc = {
          id: res.document.id,
          name: res.document.title,
          size: `${Math.round(file.size / 1024)} KB`,
          type: file.type.includes("pdf") ? "pdf" : "text",
          content: res.document.content || "",
          date: "Hari ini",
          downloadUrl: `/api/documents/${res.document.id}/download`,
        };
        setFiles([newDoc, ...files]);
        toast.success("Dokumen berhasil diunggah!", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal mengunggah dokumen.", { id: toastId });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const previous = [...files];
    setFiles(files.filter((f) => f.id !== id));

    try {
      await deleteDocument(id);
      toast.success("Dokumen berhasil dihapus.");
    } catch (err: any) {
      setFiles(previous);
      toast.error(err.message || "Gagal menghapus dokumen.");
    }
  };

  // AI Features
  const handleSummarize = async (file: FileDoc) => {
    setSelectedFileForAI(file);
    setActiveFeature("summary");
    setIsProcessing(true);
    try {
      const content = file.content || "Tidak ada konten teks yang bisa dianalisis dari file ini.";
      const result = await summarizeContent(content);
      setSummaryResult(result);
    } catch (err: any) {
      setSummaryResult("Gagal membuat ringkasan. " + (err.message || ""));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateQuiz = async (file: FileDoc) => {
    setSelectedFileForAI(file);
    setActiveFeature("quiz");
    setIsProcessing(true);
    try {
      const content = file.content || "";
      if (!content.trim()) {
        setQuizQuestions([]);
        toast.error("File ini tidak memiliki konten teks yang cukup untuk membuat kuis.");
        return;
      }
      const result = await generateQuizFromContent(content);
      if (result.success && result.questions) {
        setQuizQuestions(result.questions);
        setCurrentQuizIndex(0);
        setQuizScore(0);
        setSelectedAnswer(null);
        setShowQuizResult(false);
      } else {
        toast.error(result.message || "Gagal membuat kuis.");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal membuat kuis.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnswerQuiz = (answer: string) => {
    setSelectedAnswer(answer);
    setShowQuizResult(true);
    if (answer === quizQuestions[currentQuizIndex]?.correctAnswer) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const nextQuizQuestion = () => {
    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowQuizResult(false);
    }
  };

  const handleCreateCourse = async () => {
    if (!newCourseName.trim()) {
      toast.error("Nama mata kuliah tidak boleh kosong.");
      return;
    }
    try {
      await createCourse(newCourseName);
      setNewCourseName("");
      setShowCourseModal(false);
      toast.success("Mata kuliah baru berhasil dibuat!");
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || "Gagal membuat mata kuliah.");
    }
  };

  const quizQuestion = quizQuestions[currentQuizIndex];
  const closeSummary = () => { setActiveFeature(null); setSummaryResult(""); };
  const closeQuiz = () => { setActiveFeature(null); setQuizQuestions([]); };

  return (
    <PageShell title="Dokumen" desc="Kelola dokumen, rangkum materi, dan belajar dengan kuis.">
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-2 md:flex">
            <input type="file" ref={fileInputRef} hidden onChange={handleFileChange} accept=".pdf,.txt,.md,.docx" />
            <Button onClick={handleUploadClick} loading={isUploading} className="px-2 md:px-[22px]">
              {isUploading ? "Mengunggah..." : "Unggah File"}
            </Button>
            <Button
              variant="secondary"
              className="px-2 md:px-[22px]"
              onClick={async () => {
                const loadingToast = toast.loading("Menyinkronkan materi Classroom...");
                try {
                  const res = await syncClassroomMaterials();
                  toast.dismiss(loadingToast);
                  if (res.success) {
                    toast.success(res.message);
                    window.location.reload();
                  } else {
                    toast.error(res.message);
                  }
                } catch {
                  toast.dismiss(loadingToast);
                  toast.error("Gagal menyinkronkan materi.");
                }
              }}
            >
              Sync Classroom
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <FolderCard
              size="sm"
              tone="green"
              onClick={() => files.length > 0 ? handleSummarize(files[0]) : toast.info("Unggah file terlebih dahulu.")}
            >
              <FolderTool icon={<IconFileText size={22} />} title="Rangkum Materi" caption="Pilih dokumen" />
            </FolderCard>
            <FolderCard
              size="sm"
              tone="blue"
              onClick={() => files.length > 0 ? handleGenerateQuiz(files[0]) : toast.info("Unggah file terlebih dahulu.")}
            >
              <FolderTool icon={<IconBrain size={22} />} title="Persiapan Ujian" caption="Kuis dari materi" />
            </FolderCard>
            <FolderCard size="sm" tone="mint" onClick={() => setActiveFeature("game")}>
              <FolderTool icon={<IconGameController size={22} />} title="Mini Games" caption="Ke Gamifikasi" />
            </FolderCard>
          </div>

          <label className="relative block">
            <span className="sr-only">Cari dokumen</span>
            <input
              type="search"
              placeholder="Cari dokumen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-[12px] border-[1.5px] border-text-secondary bg-surface px-4 pr-11 text-[15px] placeholder:text-text-secondary"
            />
            <IconMagnifyingGlass size={20} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
          </label>

          <h2 className="type-headline">File</h2>
          {filteredFiles.map((file) => {
            const FileIcon = file.type === "pdf" ? IconFilePdf : IconFileText;
            return (
              <article key={file.id} className="flex min-w-0 flex-col gap-3 rounded-[18px] border border-line bg-surface p-3.5">
                <div className="flex items-center gap-3">
                  <FileIcon size={24} className="shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    {file.downloadUrl ? (
                      <a href={file.downloadUrl} target="_blank" rel="noopener noreferrer" className="t-title block truncate hover:underline" title={file.name}>{file.name}</a>
                    ) : (
                      <p className="t-title truncate" title={file.name}>{file.name}</p>
                    )}
                    <p className="t-label mt-1 text-text-secondary">{file.size} · {file.date}</p>
                    {file.fromClassroom && (
                      <span className="t-label mt-2 flex items-center gap-1 text-link">
                        <IconChalkboardTeacher size={14} aria-hidden="true" /> Dari Classroom
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1 md:justify-start">
                  <Button variant="ghost" onClick={() => handleSummarize(file)}>Rangkum</Button>
                  <Button variant="ghost" onClick={() => handleGenerateQuiz(file)}>Kuis</Button>
                  <button type="button" onClick={(event) => handleDelete(file.id, event)} aria-label={`Hapus ${file.name}`} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-bg">
                    <IconTrash size={22} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
          {filteredFiles.length === 0 && (
            <EmptyState
              icon={<IconUploadSimple size={24} />}
              title={search ? "Tidak ada dokumen yang cocok" : "Belum ada dokumen"}
              description={search ? "Coba kata lain untuk mencari dokumen." : "Unggah PDF materi kuliah untuk dirangkum atau dijadikan kuis."}
            />
          )}
        </div>

        <section aria-labelledby="document-courses-heading" className="flex flex-col gap-4 xl:rounded-[22px] xl:border xl:border-line xl:bg-surface xl:p-5">
          <h2 id="document-courses-heading" className="type-headline">Mata Kuliah</h2>
          {courses.length ? (
            <ul className="flex flex-wrap gap-2">
              {courses.map((course) => (
                <li key={course.id} className="t-label flex min-h-10 items-center rounded-full border-[1.5px] border-text-secondary px-4">
                  {course.title}
                </li>
              ))}
            </ul>
          ) : (
            <p className="t-body text-text-secondary">Belum ada mata kuliah</p>
          )}
          <Button variant="secondary" onClick={() => setShowCourseModal(true)}>Tambah Mata Kuliah</Button>
        </section>
      </div>

      <Modal title="Rangkuman" open={activeFeature === "summary"} onClose={closeSummary} className="w-[calc(100%-3rem)]">
        <div className="flex flex-col gap-4">
          {selectedFileForAI && <p className="t-label text-text-secondary">{selectedFileForAI.name}</p>}
          {isProcessing ? (
            <p role="status" className="t-title flex items-center gap-2"><SpinnerGap size={20} className="animate-spin" aria-hidden="true" />Satset lagi merangkum materinya...</p>
          ) : (
            <p className="t-body whitespace-pre-wrap rounded-[12px] bg-bg p-3.5">{summaryResult}</p>
          )}
          <Button variant="secondary" className="self-end" onClick={closeSummary}>Tutup</Button>
        </div>
      </Modal>

      <Modal title="Kuis Cepat" open={activeFeature === "quiz"} onClose={closeQuiz} className="w-[calc(100%-3rem)]">
        <div className="flex flex-col gap-4">
          {isProcessing ? (
            <p role="status" className="t-title flex items-center gap-2"><SpinnerGap size={20} className="animate-spin" aria-hidden="true" />Satset lagi menyusun soal...</p>
          ) : quizQuestion ? (
            <>
              <p className="t-label text-text-secondary">Soal {currentQuizIndex + 1} dari {quizQuestions.length}</p>
              <p className="t-title">{quizQuestion.question}</p>
              <div className="flex flex-col gap-3">
                {quizQuestion.options.map((option, index) => {
                  const letter = option.charAt(0);
                  const label = option.replace(/^[A-Z]\.\s*/, "");
                  const correct = showQuizResult && option.startsWith(quizQuestion.correctAnswer + ".");
                  const wrong = showQuizResult && letter === selectedAnswer && !correct;
                  return (
                    <button
                      key={index}
                      type="button"
                      disabled={showQuizResult}
                      onClick={() => handleAnswerQuiz(letter)}
                      className={`t-body flex min-h-[52px] items-center gap-3 rounded-[14px] border-[1.5px] px-3.5 text-left ${correct ? "border-accent bg-accent text-on-accent" : wrong ? "border-error text-text" : "border-text-secondary enabled:hover:border-text"}`}
                    >
                      <span className={`t-title ${wrong ? "text-error" : correct ? "text-on-accent" : "text-text-secondary"}`}>{letter}</span>
                      <span>{label}{correct ? " · Benar" : wrong ? " · Salah" : ""}</span>
                    </button>
                  );
                })}
              </div>
              {showQuizResult && selectedAnswer !== quizQuestion.correctAnswer && (
                <p role="status" className="t-body text-error">
                  Belum tepat. Jawaban yang benar: {quizQuestion.options.find((option) => option.startsWith(quizQuestion.correctAnswer + ".")) ?? quizQuestion.correctAnswer}
                </p>
              )}
            </>
          ) : (
            <p className="t-body text-text-secondary">Tidak ada soal yang dihasilkan</p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={closeQuiz}>Tutup</Button>
            {!isProcessing && quizQuestion && (
              <Button disabled={!showQuizResult} onClick={currentQuizIndex < quizQuestions.length - 1 ? nextQuizQuestion : () => {
                toast.success(`Kuis selesai. Skor: ${quizScore}/${quizQuestions.length}`);
                closeQuiz();
              }}>
                {currentQuizIndex < quizQuestions.length - 1 ? "Soal Berikutnya" : "Selesai"}
              </Button>
            )}
          </div>
        </div>
      </Modal>

      <Modal title="Mini Game Edukatif" open={activeFeature === "game"} onClose={() => setActiveFeature(null)}>
        <div className="flex flex-col items-center gap-3 rounded-[18px] bg-bg p-5 text-center">
          <IconLightning size={28} aria-hidden="true" />
          <h3 className="t-title">Brain Teaser Harian</h3>
          <p className="t-body text-text-secondary">Jawab pertanyaan harian di halaman Gamifikasi</p>
          <Button onClick={() => {
            toast.info("Mini game harian tersedia di halaman Gamifikasi.");
            setActiveFeature(null);
          }}>
            Tutup
          </Button>
        </div>
      </Modal>

      <Modal title="Tambah Mata Kuliah" open={showCourseModal} onClose={() => setShowCourseModal(false)}>
        <div className="flex flex-col gap-4">
          <Input
            label="Nama mata kuliah"
            value={newCourseName}
            onChange={(event) => setNewCourseName(event.target.value)}
            placeholder="Contoh: Kalkulus 2"
            onKeyDown={(event) => event.key === "Enter" && handleCreateCourse()}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowCourseModal(false)}>Batal</Button>
            <Button onClick={handleCreateCourse}>Simpan</Button>
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}
