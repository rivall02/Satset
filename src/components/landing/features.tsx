import { IconCalendarBlank, IconChatCircleText, IconCheckSquare, IconMagnifyingGlass, IconMoon, IconNotePencil } from "@/components/ui/icons";

const features = [
  [IconNotePencil, "Catatan", "Tulis catatan, simpan materi, dan minta ringkasan AI."],
  [IconCheckSquare, "Tugas", "Pantau tugas dari Inbox sampai Selesai, lengkap dengan prioritas dan tenggat."],
  [IconCalendarBlank, "Jadwal", "Satukan kuliah, kegiatan, dan sesi belajar. Jadwal bentrok ketahuan."],
  [IconChatCircleText, "Asisten AI", "Tanya soal tugas dan materi kuliah."],
  [IconMagnifyingGlass, "Cari Cepat", "Pindah halaman dengan Ctrl K."],
  [IconMoon, "Tampilan", "Pilih mode terang atau gelap."],
] as const;

export function LandingFeatures() {
  return (
    <section id="features" className="flex scroll-mt-6 flex-col gap-4 lg:gap-8">
      <h2 className="type-headline">Satu tempat untuk semestermu</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {features.map(([Icon, title, description]) => (
          <article key={title} data-reveal className="rounded-[22px] border border-line bg-surface p-5">
            <span className="mb-3 grid size-10 place-items-center rounded-[12px] border-2 border-navy bg-white text-navy">
              <Icon size={22} aria-hidden="true" />
            </span>
            <h3 className="t-title mb-2">{title}</h3>
            <p className="t-body text-text-secondary">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
