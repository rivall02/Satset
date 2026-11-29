"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState, useMemo, useRef } from "react";
import { toast } from "sonner";
import {
  createEvent,
  deleteEvent as deleteEventAction,
  autoScheduleStudy,
  extractScheduleFromDocument,
} from "@/lib/actions";
import { logger } from "@/lib/logger";
import { IconCalendarBlank, IconCaretLeft, IconCaretRight, IconCheckCircle, IconClock, IconFilePdf, IconFileText, IconFlag, IconFlagFill, IconPlus, IconSparkle, IconSpinner, IconTrash, IconUploadSimple, IconWarningCircle, IconX } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { BottomSheet, Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/feedback";
import { ChipFilter } from "@/components/ui/filters";
import { Checkbox, Input, Textarea } from "@/components/ui/form";
import { IconCheck } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";
import { ScheduleRow } from "@/components/ui/rows";

interface ScheduleEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  time: string;
  type: "class" | "study" | "meeting" | "exam";
  date: string; // YYYY-MM-DD
  location?: string;
}

interface DeadlineTask {
  id: string;
  title: string;
  dueDate?: string;
  priority?: string;
}

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAYS_HEADER = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const uploadOptions = [
  { value: "schedule", label: "Upload Jadwal" },
  { value: "calendar", label: "Kalender Akademik" },
] as const;

export default function ScheduleClient({
  initialEvents,
  initialDeadlines,
}: {
  initialEvents: ScheduleEvent[];
  initialDeadlines: DeadlineTask[];
}) {
  const today = useMemo(() => new Date(), []);
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(today.getDate());

  const [events, setEvents] = useState<ScheduleEvent[]>(initialEvents);
  const [isAutoScheduling, setIsAutoScheduling] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [newTitle, setNewTitle] = useState("");
  const [newStartTime, setNewStartTime] = useState("09:00");
  const [newEndTime, setNewEndTime] = useState("10:30");
  const [newDescription, setNewDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conflictInfo, setConflictInfo] = useState<string | null>(null);
  const [durationError, setDurationError] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [importedFilename, setImportedFilename] = useState("");
  const [extractedEvents, setExtractedEvents] = useState<any[]>([]);
  const [uploadType, setUploadType] = useState<"schedule" | "calendar">("schedule");
  const [uploadAttempt, setUploadAttempt] = useState(0);
  const [showUploadTypeMenu, setShowUploadTypeMenu] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: "", end: "" });

  // Calculate days in current selected month
  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate();
  }, [currentYear, currentMonth]);

  const firstDayOfWeek = useMemo(() => {
    return new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
  }, [currentYear, currentMonth]);

  // Selected date formatted as YYYY-MM-DD
  const selectedDateStr = useMemo(() => {
    const m = String(currentMonth + 1).padStart(2, "0");
    const d = String(selectedDate).padStart(2, "0");
    return `${currentYear}-${m}-${d}`;
  }, [currentYear, currentMonth, selectedDate]);

  // Filter events for selected date
  const todayEvents = useMemo(() => {
    return events.filter((e) => e.date === selectedDateStr);
  }, [events, selectedDateStr]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const checkConflicts = (startTime: string, endTime: string) => {
    // Check duration
    const [startH, startM] = startTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);
    const duration = (endH * 60 + endM) - (startH * 60 + startM);

    if (duration < 30) {
      setDurationError("Durasi minimal 30 menit.");
    } else if (duration > 240) {
      setDurationError("Durasi maksimal 4 jam per kegiatan.");
    } else {
      setDurationError(null);
    }

    // Check conflicts
    const conflict = todayEvents.find((ev) => {
      if (!ev.startTime || !ev.endTime) return false;
      return ev.startTime < endTime && startTime < ev.endTime;
    });

    if (conflict) {
      setConflictInfo(`Jam ini sudah ditempati jadwal: "${conflict.title}" (${conflict.startTime} - ${conflict.endTime})`);
    } else {
      setConflictInfo(null);
    }
  };

  // Check conflicts when time changes
  const handleTimeChange = (field: 'start' | 'end', value: string) => {
    if (field === 'start') {
      setNewStartTime(value);
      checkConflicts(value, newEndTime);
    } else {
      setNewEndTime(value);
      checkConflicts(newStartTime, value);
    }
  };

  const openAddModal = () => {
    setNewTitle("");
    setNewDescription("");
    setNewStartTime("09:00");
    setNewEndTime("10:30");
    setConflictInfo(null);
    setDurationError(null);
    setShowAddModal(true);
  };

  const handleAddEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error("Judul kegiatan wajib diisi.");
      return;
    }

    if (newStartTime >= newEndTime) {
      toast.error("Waktu selesai harus lebih lambat dari waktu mulai.");
      return;
    }

    // Final validation check
    checkConflicts(newStartTime, newEndTime);
    if (conflictInfo || durationError) {
      toast.error(conflictInfo || durationError);
      return;
    }

    setIsSubmitting(true);
    const tempId = `temp-${Date.now()}`;
    const newEv: ScheduleEvent = {
      id: tempId,
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      startTime: newStartTime,
      endTime: newEndTime,
      time: `${newStartTime} - ${newEndTime}`,
      type: "class",
      date: selectedDateStr,
    };

    setEvents([...events, newEv]);
    setShowAddModal(false);
    setNewTitle("");
    setNewDescription("");

    try {
      const saved = await createEvent({
        title: newEv.title,
        date: new Date(selectedDateStr),
        startTime: newEv.startTime,
        endTime: newEv.endTime,
        description: newEv.description,
      });

      setEvents((current) =>
        current.map((ev) => (ev.id === tempId ? { ...ev, id: saved.id } : ev))
      );
      toast.success("Kegiatan berhasil ditambahkan ke jadwal!");
    } catch (err: any) {
      setEvents((current) => current.filter((ev) => ev.id !== tempId));
      toast.error(err.message || "Gagal membuat jadwal.");
    } finally {
      setIsSubmitting(false);
    }
  };

  async function handleDeleteEvent(id: string) {
    const previous = [...events];
    setEvents(events.filter((e) => e.id !== id));

    try {
      await deleteEventAction(id);
      toast.success("Jadwal kegiatan berhasil dihapus.");
    } catch (err: any) {
      setEvents(previous);
      toast.error(err.message || "Gagal menghapus kegiatan.");
    }
  }

  const handleAutoSchedule = async () => {
    setIsAutoScheduling(true);
    try {
      const result = await autoScheduleStudy(selectedDateStr);
      if (result.success && result.event) {
        const d = new Date(result.event.date);
        const dStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const newEv: ScheduleEvent = {
          id: result.event.id,
          title: result.event.title,
          description: result.event.description || undefined,
          startTime: result.event.startTime || "",
          endTime: result.event.endTime || "",
          time: `${result.event.startTime} - ${result.event.endTime}`,
          type: "study",
          date: dStr,
        };
        setEvents((curr) => [...curr, newEv]);
        toast.success(result.message);
      } else {
        toast.info(result.message || "Sesi belajar sudah tersedia.");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal membuat jadwal belajar otomatis.");
    } finally {
      setIsAutoScheduling(false);
    }
  };

  // Handle file upload for PDF/foto import with retry logic
  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error(
        "Format file tidak didukung. Gunakan PDF atau gambar (PNG/JPG)."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File terlalu besar. Maksimal 10MB.");
      return;
    }

    setIsExtracting(true);
    setUploadAttempt(1);

    let lastError = "";

    // Retry logic - max 3 attempts
    for (let attempt = 1; attempt <= 3; attempt++) {
      setUploadAttempt(attempt);
      toast.info(`Mengupload dan menganalisis... (Attempt ${attempt}/3)`, { duration: 2 });

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("uploadType", uploadType); // "schedule" or "calendar"

        const res = await fetch("/api/schedule/upload", {
          method: "POST",
          body: formData,
        });

        const result = await res.json();

        if (result.success && result.extractedEvents && result.extractedEvents.length > 0) {
          setExtractedEvents(result.extractedEvents);
          setImportedFilename(file.name);
          setShowUploadTypeMenu(false);
          setShowImportModal(true);
          setIsExtracting(false);
          toast.success(`Berhasil menganalisis ${result.extractedEvents.length} jadwal!`);
          return;
        } else if (attempt < 3) {
          lastError = result.message || "Gagal menganalisis dokumen.";
          toast.warning(`Attempt ${attempt} gagal. Mencoba lagi...`);
          continue;
        } else {
          toast.error(
            result.message || "Gagal menganalisis dokumen setelah 3 percobaan. Pastikan teks terbaca jelas."
          );
        }
      } catch (err: any) {
        lastError = err.message || "Gagal mengupload file.";
        if (attempt < 3) {
          toast.warning(`Attempt ${attempt} gagal. Mencoba lagi...`);
          continue;
        } else {
          toast.error(lastError);
        }
      }
    }

    setIsExtracting(false);
  };

  // Accept extracted events and add to schedule
  const acceptExtractedEvents = async () => {
    try {
      for (const ev of extractedEvents) {
        await createEvent({
          title: ev.title,
          date: new Date(`${ev.date}T00:00:00`),
          startTime: ev.startTime || "09:00",
          endTime: ev.endTime || "10:30",
          description: ev.description,
        });
      }
      toast.success(
        `Berhasil menambahkan ${extractedEvents.length} jadwal ke kalender!`
      );
      setShowImportModal(false);
      setExtractedEvents([]);
    } catch (err: any) {
      toast.error(
        err.message || "Gagal menyimpan jadwal. Periksa konflik waktu."
      );
    }
  };

  const replaceImportedFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File terlalu besar. Maksimal 10MB.");
      return;
    }
    setIsExtracting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/schedule/upload", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || "Gagal memproses file.");
        return;
      }

      if (result.extractedEvents && result.extractedEvents.length > 0) {
        setExtractedEvents(result.extractedEvents);
        setImportedFilename(file.name);
        if (result.needsReview) {
          toast.warning(result.message || "Jadwal diekstrak, tetapi ada yang perlu direview.");
        } else {
          toast.success(`Berhasil mengekstrak ${result.extractedEvents.length} jadwal dari dokumen!`);
        }
      } else {
        toast.error(result.message || "Gagal menganalisis dokumen. Pastikan teks terbaca jelas.");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal mengupload file. Coba lagi.");
    } finally {
      setIsExtracting(false);
      e.target.value = "";
    }
  };

  const saveReviewedEvents = async () => {
    let addedCount = 0;

    // Helper: parse date string "YYYY-MM-DD" to local Date (avoid UTC timezone issues)
    const parseLocalDate = (dateStr: string): Date => {
      const [year, month, day] = dateStr.split("-").map(Number);
      return new Date(year, month - 1, day);
    };

    // Helper: expand a day name like "Monday" or "Monday, Wednesday" to all dates in range
    const expandDaysToDates = (dayInput: string, startDate: Date, endDate: Date): Date[] => {
      const dayMap: Record<string, number> = {
        "sunday": 0,
        "senin": 1, "monday": 1,
        "selasa": 2, "tuesday": 2,
        "rabu": 3, "wednesday": 3,
        "kamis": 4, "thursday": 4,
        "jumat": 5, "friday": 5,
        "sabtu": 6, "saturday": 6,
      };

      const results: Date[] = [];
      const days = dayInput.split(",").map(d => dayMap[d.trim().toLowerCase()]).filter(d => d !== undefined) as number[];
      if (days.length === 0) return results;

      const cur = new Date(startDate);
      cur.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(0, 0, 0, 0);

      while (cur <= end) {
        if (days.includes(cur.getDay())) {
          results.push(new Date(cur));
        }
        cur.setDate(cur.getDate() + 1);
      }
      return results;
    };

    for (const ev of extractedEvents) {
      try {
        const evDate = parseLocalDate(ev.date);

        if (!evDate || isNaN(evDate.getTime())) {
          toast.error(`Invalid date for "${ev.title}"`);
          continue;
        }

        // If dateRange.end is set AND event has a day pattern, expand to all matching days
        const hasDay = ev.day && ev.day.trim() !== "";
        const hasRangeEnd = dateRange.end && dateRange.end.trim() !== "";
        const rangeStart = dateRange.start ? parseLocalDate(dateRange.start) : null;
        const rangeEnd = dateRange.end ? parseLocalDate(dateRange.end) : null;

        if (hasDay && hasRangeEnd && rangeStart && rangeEnd) {
          // Expand: get all dates for each day in the range
          const dates = expandDaysToDates(ev.day, rangeStart, rangeEnd);
          for (const d of dates) {
            await createEvent({
              title: ev.title,
              date: d,
              startTime: ev.startTime || "09:00",
              endTime: ev.endTime || "10:00",
              description: ev.description || undefined,
            });
            addedCount++;
          }
        } else {
          // Single event
          await createEvent({
            title: ev.title,
            date: evDate,
            startTime: ev.startTime || "09:00",
            endTime: ev.endTime || "10:00",
            description: ev.description || undefined,
          });
          addedCount++;
        }
      } catch (err: any) {
        toast.error(`Gagal menambahkan "${ev.title}": ${err.message}`);
      }
    }
    if (addedCount > 0) {
      toast.success(`${addedCount} jadwal berhasil ditambahkan!`);
      window.location.reload();
    }
    setShowImportModal(false);
    setExtractedEvents([]);
  };

  if (showImportModal && extractedEvents.length > 0) {
    return (
      <PageShell title="Jadwal yang Ditemukan" desc="Cek dulu ya. Belum ada yang masuk kalender sebelum kamu setuju." narrow>
        <div className="flex flex-col gap-4">
          <p className="t-label text-text-secondary">
            {extractedEvents.length} jadwal{importedFilename && ` dari ${importedFilename}`}
          </p>
          <ul className="flex flex-col gap-2.5">
            {extractedEvents.map((event, index) => (
              <li key={index} className="flex items-center gap-3 rounded-[18px] border border-line bg-surface px-3.5 py-3">
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-[8px] bg-accent text-on-accent">
                  <IconCheck size={16} />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="t-title">{event.title}</p>
                  <p className="t-label text-text-secondary">
                    {event.day ? `Tiap ${event.day}` : event.date} · {event.startTime?.replace(":", ".")} sampai {event.endTime?.replace(":", ".")}
                  </p>
                  {event.description && <p className="t-label text-text-secondary">{event.description}</p>}
                </div>
              </li>
            ))}
          </ul>
          <h2 className="type-headline">Berlaku Selama</h2>
          <Input label="Dari" type="date" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} />
          <Input label="Sampai" type="date" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} />
          <Checkbox label="Aktif selamanya (tanpa batas akhir)" checked={!dateRange.end} onChange={(e) => {
            if (e.target.checked) setDateRange({ ...dateRange, end: "" });
          }} />
          <Button onClick={saveReviewedEvents}>Tambahkan {extractedEvents.length} Jadwal ke Kalender</Button>
          <Button variant="secondary" onClick={() => { setShowImportModal(false); setExtractedEvents([]); }}>Batal</Button>
          <label className="t-label relative flex min-h-11 cursor-pointer items-center justify-center rounded-full text-link focus-within:outline-2 focus-within:outline-link">
            {isExtracting ? "Membaca file..." : "Ganti file"}
            <input type="file" className="sr-only" accept=".pdf,.png,.jpg,.jpeg,.txt" disabled={isExtracting} onChange={replaceImportedFile} />
          </label>
        </div>
      </PageShell>
    );
  }

  return (
    <div className="max-w-none w-full ">
      {/* Header */}
      <header className="mb-6 md:pr-28">
        <h1 className="type-headline text-text">Jadwal & Kalender</h1>
        <p className="t-body mt-2 text-text-secondary">Kuliah, kegiatan, dan sesi belajar dalam satu kalender.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,38.75%)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-4">
        <div className="flex flex-wrap gap-2 self-start lg:col-start-1 lg:row-start-1 lg:gap-y-4">
          <Button variant="secondary" aria-expanded={showUploadTypeMenu} onClick={() => setShowUploadTypeMenu(!showUploadTypeMenu)}>
            {isExtracting && <IconSpinner size={20} className="animate-spin" />}
            {isExtracting ? `Membaca (${uploadAttempt}/3)` : "Import PDF / Foto"}
          </Button>
          <Button variant="secondary" onClick={handleAutoSchedule} disabled={isAutoScheduling}>
            {isAutoScheduling ? "Menganalisis..." : "Auto Schedule"}
          </Button>
          <div className="w-full">
            <Button className="w-full lg:w-auto" onClick={openAddModal}>Tambah Jadwal</Button>
          </div>
        </div>

        {/* Kalender bulanan */}
        <div className="flex flex-col gap-2 self-start rounded-[22px] border border-line bg-surface p-4 lg:col-start-1 lg:row-start-2">
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Bulan sebelumnya" onClick={handlePrevMonth} className="grid size-11 place-items-center rounded-full hover:bg-surface-hover">
              <IconCaretLeft size={20} />
            </button>
            <h2 className="t-headline">{MONTH_NAMES[currentMonth]} {currentYear}</h2>
            <button type="button" aria-label="Bulan berikutnya" onClick={handleNextMonth} className="grid size-11 place-items-center rounded-full hover:bg-surface-hover">
              <IconCaretRight size={20} />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center">
            {DAYS_HEADER.map((d) => (
              <span key={d} className="t-label py-1 text-text-secondary">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1">
            {Array.from({ length: firstDayOfWeek }, (_, i) => (
              <span key={"empty-" + i} aria-hidden="true" className="grid h-11 place-items-center text-[15px] font-bold text-text-secondary">
                {new Date(currentYear, currentMonth, i + 1 - firstDayOfWeek).getDate()}
              </span>
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const dayNum = i + 1;
              const iso = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
              const selected = selectedDate === dayNum;
              const busy = events.some((e) => e.date === iso);
              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDate(dayNum)}
                  aria-pressed={selected}
                  aria-label={`${dayNum} ${MONTH_NAMES[currentMonth]} ${currentYear}${busy ? ", ada kegiatan" : ""}`}
                  className="flex h-11 flex-col items-center justify-center gap-0.5"
                >
                  <span className={cn("grid size-10 place-items-center rounded-full text-[15px] font-bold transition-colors", selected ? "bg-accent text-on-accent" : "hover:bg-surface-hover")}>
                    {dayNum}
                  </span>
                  <span className={cn("-mt-1.5 size-1 rounded-full", busy ? (selected ? "bg-on-accent" : "bg-accent") : "bg-transparent")} />
                </button>
              );
            })}
            {Array.from({ length: (7 - ((firstDayOfWeek + daysInMonth) % 7)) % 7 }, (_, i) => (
              <span key={"next-" + i} aria-hidden="true" className="grid h-11 place-items-center text-[15px] font-bold text-text-secondary">
                {i + 1}
              </span>
            ))}
          </div>
          <p className="t-label flex items-center gap-1.5 text-text-secondary">
            <span className="size-1.5 rounded-full bg-accent" />
            Ada kegiatan
          </p>
        </div>
        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 className="t-headline">Tenggat Tugas Terdekat</h2>
          <div className="flex flex-col gap-2">
            {initialDeadlines.length > 0 ? (
              initialDeadlines.map((task) => (
                <div key={task.id} className="flex items-center gap-3 rounded-sm bg-surface px-3.5 py-2.5">
                  {task.priority === "HIGH" ? <IconFlagFill size={18} className="shrink-0" /> : <IconFlag size={18} className="shrink-0" />}
                  <span className="t-title min-w-0 flex-1 truncate">{task.title}</span>
                  <span className="t-label shrink-0 text-text-secondary">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) : "Fleksibel"}
                  </span>
                </div>
              ))
            ) : (
              <p className="t-body text-text-secondary">Tidak ada tenggat dalam waktu dekat.</p>
            )}
          </div>

          <h2 className="t-headline">
            {new Date(currentYear, currentMonth, selectedDate).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}
          </h2>
          <div className="flex flex-col gap-2.5">
            <AnimatePresence initial={false} mode="popLayout">
              {todayEvents.map((ev, i) => (
                <motion.div
                  key={ev.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  className="flex items-center gap-1"
                >
                  <ScheduleRow
                    className="min-w-0 flex-1"
                    time={ev.startTime ? ev.startTime.replace(":", ".") : "--.--"}
                    tone={(["blue", "green", "mint"] as const)[i % 3]}
                    title={ev.title}
                    detail={[
                      ev.startTime && ev.endTime ? `${ev.startTime.replace(":", ".")} sampai ${ev.endTime.replace(":", ".")}` : "Sepanjang hari",
                      ev.location || ev.description,
                    ].filter(Boolean).join(" · ")}
                  />
                  <button type="button" onClick={() => handleDeleteEvent(ev.id)} aria-label={"Hapus kegiatan " + ev.title} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-hover">
                    <IconTrash size={20} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {todayEvents.length === 0 && (
              <EmptyState
                icon={<IconCalendarBlank />}
                title="Belum ada jadwal di tanggal ini."
                description="Pas untuk mencicil tugas minggu ini."
                action={<Button variant="secondary" onClick={openAddModal}>Tambah Jadwal</Button>}
              />
            )}
          </div>
        </div>
      </div>

      {/* Tambah Jadwal */}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Tambah Jadwal">
        <form onSubmit={handleAddEventSubmit} className="space-y-3">
          <p className="t-label text-text-secondary">
            {new Date(currentYear, currentMonth, selectedDate).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <Input label="Judul" placeholder="Contoh: Kerja kelompok Basis Data" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} autoFocus />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Waktu mulai" type="time" value={newStartTime} onChange={(e) => handleTimeChange("start", e.target.value)} />
            <Input label="Waktu selesai" type="time" value={newEndTime} onChange={(e) => handleTimeChange("end", e.target.value)} />
          </div>
          {(conflictInfo || durationError) && (
            <p role="alert" className="flex items-start gap-2.5 rounded-sm border-[1.5px] border-error p-3 text-sm font-semibold text-error">
              <IconWarningCircle size={20} className="shrink-0" />
              {conflictInfo || durationError}
            </p>
          )}
          <Textarea label="Deskripsi (opsional)" placeholder="Tulis keterangan singkat (opsional)" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Batal</Button>
            <Button type="submit" disabled={isSubmitting || !!conflictInfo || !!durationError}>
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </Modal>

      <BottomSheet open={showUploadTypeMenu} onClose={() => setShowUploadTypeMenu(false)} title="Impor Jadwal">
        <div className="flex flex-col gap-3">
          <ChipFilter
            label="Jenis berkas jadwal"
            options={uploadOptions}
            value={uploadType}
            onChange={setUploadType}
            className="flex-wrap overflow-visible pb-0 [&>button]:min-h-10"
          />
          <label className="relative flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border-[1.5px] border-dashed border-text-secondary px-4 py-6 text-center focus-within:outline-2 focus-within:outline-link">
            {isExtracting ? <IconSpinner size={26} className="animate-spin" aria-hidden="true" /> : <IconUploadSimple size={26} aria-hidden="true" />}
            <span className="t-title">{isExtracting ? `Membaca file (${uploadAttempt}/3)` : "Pilih file"}</span>
            <span className="t-label text-text-secondary">PDF atau gambar, maks. 10 MB</span>
            <input
              type="file"
              className="sr-only"
              accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
              disabled={isExtracting}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
                e.target.value = "";
              }}
            />
          </label>
          <p className="t-label text-text-secondary">Satset membaca jadwalnya, lalu kamu tinjau dulu sebelum masuk kalender.</p>
          <Button variant="ghost" onClick={() => setShowUploadTypeMenu(false)}>Batal</Button>
        </div>
      </BottomSheet>
    </div>
  );
}
