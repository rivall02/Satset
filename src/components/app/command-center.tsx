"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IconCalendarBlank, IconChatCircleText, IconCheckSquare, IconFolder, IconHouse, IconMagnifyingGlass, IconNotePencil } from "@/components/ui/icons";
import { cn } from "@/components/ui/cn";

const navigation = [
  { name: "Beranda", searchName: "Beranda Dashboard", href: "/app", icon: IconHouse },
  { name: "Catatan", searchName: "Catatan Kuliah", href: "/app/notes", icon: IconNotePencil },
  { name: "Tugas", searchName: "Daftar Tugas", href: "/app/tasks", icon: IconCheckSquare },
  { name: "Jadwal", searchName: "Jadwal & Kalender", href: "/app/schedule", icon: IconCalendarBlank },
  { name: "Dokumen", searchName: "Dokumen Berkas File", href: "/app/files", icon: IconFolder },
  { name: "Tanya Satset", searchName: "Tanya Satset", href: "/app/ai", icon: IconChatCircleText },
];

export const OPEN_COMMAND_CENTER_EVENT = "satset:open-command-center";

const actions = [
  { name: "Buat Catatan", searchName: "Buat Catatan Baru", href: "/app/notes", icon: IconNotePencil },
  { name: "Tambah Tugas", searchName: "Tambah Tugas Baru", href: "/app/tasks", icon: IconCheckSquare },
  { name: "Tambah Jadwal", searchName: "Tambah Jadwal Baru", href: "/app/schedule", icon: IconCalendarBlank },
];

export function CommandCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen((open) => !open);
        setQuery("");
        setSelectedIndex(0);
      }
    };
    document.addEventListener("keydown", down);
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_COMMAND_CENTER_EVENT, open);
    return () => {
      document.removeEventListener("keydown", down);
      window.removeEventListener(OPEN_COMMAND_CENTER_EVENT, open);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }

  function handleNavigate(href: string) {
    router.push(href);
    close();
  }

  const keyword = query.trim().toLowerCase();
  const groups = [
    { label: "Aksi Cepat", results: actions.filter((item) => item.searchName.toLowerCase().includes(keyword)) },
    { label: "Navigasi", results: navigation.filter((item) => item.searchName.toLowerCase().includes(keyword)) },
  ];
  const results = groups.flatMap((group) => group.results);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command Center"
      onClose={close}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
      onClick={(event) => event.target === event.currentTarget && close()}
      className="satset-pop mx-auto mb-auto mt-[min(120px,14vh)] max-h-[78dvh] w-[calc(100%-3rem)] max-w-[640px] overflow-hidden rounded-[22px] border border-line bg-surface p-0 text-text backdrop:bg-scrim"
    >
      <div className="flex max-h-[78dvh] flex-col gap-2 p-3">
        <label className="relative block">
          <span className="sr-only">Cari menu atau aksi cepat</span>
          <input
            ref={inputRef}
            type="search"
            placeholder="Cari menu atau aksi cepat..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (results.length) {
                  setSelectedIndex((index) => (index + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
                }
              } else if (event.key === "Enter" && results[selectedIndex]) {
                event.preventDefault();
                handleNavigate(results[selectedIndex].href);
              }
            }}
            className="h-12 w-full rounded-[12px] border-[1.5px] border-text-secondary bg-surface px-4 pr-11 text-[15px] placeholder:text-text-secondary"
          />
          <IconMagnifyingGlass size={24} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        </label>
        <span className="sr-only" role="status">{results[selectedIndex] ? `Pilihan: ${results[selectedIndex].name}` : "Tidak ada hasil"}</span>
        <button type="button" onClick={close} className="sr-only focus:not-sr-only">Tutup pencarian</button>
        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
          {groups.map(({ label, results: groupResults }, groupIndex) => groupResults.length > 0 && (
            <div key={label} role="group" aria-label={label} className="flex flex-col gap-2">
              <p className="t-label text-text-secondary">{label}</p>
              {groupResults.map(({ name, href, icon: Icon }, index) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleNavigate(href)}
                  onMouseEnter={() => setSelectedIndex(groups.slice(0, groupIndex).reduce((total, group) => total + group.results.length, 0) + index)}
                  className={cn("t-title flex min-h-11 items-center gap-3 rounded-[12px] px-3 text-left hover:bg-bg focus-visible:bg-bg", selectedIndex === groups.slice(0, groupIndex).reduce((total, group) => total + group.results.length, 0) + index && "bg-bg")}
                >
                  <Icon size={24} aria-hidden="true" />
                  {name}
                </button>
              ))}
            </div>
          ))}
          {groups.every((group) => group.results.length === 0) && (
            <p role="status" className="t-body p-6 text-center text-text-secondary">Tidak ada hasil untuk “{query}”</p>
          )}
        </div>
        <div className="t-label flex flex-wrap justify-end gap-4 px-3 pb-1 pt-2 text-text-secondary">
          <span>Esc untuk tutup</span>
          <span>Enter untuk pilih</span>
        </div>
      </div>
    </dialog>
  );
}
