import { CalendarDots, CheckSquare, GraduationCap, Notebook, UsersThree, Brain } from "@phosphor-icons/react/dist/ssr";
import { FolderCard, type FolderTone } from "@/components/ui/folder-card";
import { DisplayHeading, KeyWord } from "@/components/ui/heading";

/* Tiga fitur utama sebagai kartu map, sisanya daftar. Hanya fitur yang sudah ada. */
const main: Array<{ tone: FolderTone; tab: string; title: string; description: string }> = [
  {
    tone: "green",
    tab: "Tugas",
    title: "Lacak tugas sampai selesai",
    description: "Atur prioritas, mata kuliah, dan tenggat. Tugas dari Google Classroom bisa disinkronkan.",
  },
  {
    tone: "blue",
    tab: "Jadwal",
    title: "Jadwal tanpa bentrok",
    description: "Kalender bulanan yang memberi tahu saat waktunya bentrok. Jadwal juga bisa diimpor dari PDF atau foto.",
  },
  {
    tone: "mint",
    tab: "Catatan",
    title: "Catatan yang tersimpan sendiri",
    description: "Tulis, cari, dan minta ringkasannya. Kalau mau, bagikan ke komunitas.",
  },
];

const more = [
  { icon: GraduationCap, title: "Mata kuliah", description: "Kumpulkan materi per mata kuliah, termasuk dari Google Classroom." },
  { icon: UsersThree, title: "Komunitas kampus", description: "Diskusikan tugas, cari teman belajar, dan berbagi info kampus." },
  { icon: Brain, title: "Tanya Satset", description: "Asisten belajar untuk bertanya soal tugas, materi, dan ide." },
  { icon: CheckSquare, title: "XP dan level", description: "Tugas selesai dan kuis harian menambah XP." },
  { icon: CalendarDots, title: "Sesi per semester", description: "Pisahkan data tiap semester supaya tetap rapi." },
  { icon: Notebook, title: "Dokumen kuliah", description: "Simpan berkas kuliah dan buat kuis dari teks materinya." },
];

export function LandingFeatures() {
  return (
    <section id="features" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <DisplayHeading as="h2" size="headline" className="text-[var(--color-text)] md:text-5xl">
          Semua urusan kuliah, <KeyWord>satu tempat</KeyWord>
        </DisplayHeading>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {main.map((f) => (
            <div key={f.title} data-reveal className="satset-lift">
              <FolderCard tone={f.tone} tab={f.tab} className="h-full">
                <h3 className="type-headline">{f.title}</h3>
                <p className="mt-3 text-sm font-medium leading-relaxed">{f.description}</p>
              </FolderCard>
            </div>
          ))}
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
          {more.map(({ icon: Icon, title, description }) => (
            <li key={title} data-reveal className="flex items-start gap-4 border-t border-[var(--color-line)] py-5">
              <Icon size={24} weight="bold" className="mt-0.5 shrink-0 text-[var(--color-primary-text)]" />
              <div>
                <h3 className="text-base font-bold text-[var(--color-text)]">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
