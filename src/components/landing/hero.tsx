import { ButtonLink } from "@/components/ui/button";
import { Sticker } from "@/components/ui/decor";
import { HighlightPill } from "@/components/ui/heading";
import { IconGraduationCap, IconLock } from "@/components/ui/icons";
import { ScheduleRow } from "@/components/ui/rows";

export function LandingHero() {
  return (
    <section className="grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)] xl:gap-16">
      <div className="relative flex min-w-0 flex-col gap-5 lg:gap-6">
        <h1 className="type-display text-[clamp(32px,11.28vw,44px)] [text-wrap:wrap] lg:text-[clamp(48px,6.1vw,88px)]">
          <span className="block">Tugas dan jadwal,</span>
          <span className="mt-1 flex flex-wrap items-baseline gap-2.5">Beres <HighlightPill>Satset.</HighlightPill></span>
        </h1>
        <p className="t-body text-text-secondary">Catatan, tugas, jadwal, dan mata kuliah kamu terkumpul di satu tempat.</p>
        <div className="grid grid-cols-2 gap-2 lg:flex lg:gap-3">
          <ButtonLink href="/register">Mulai Gratis</ButtonLink>
          <ButtonLink href="/login" variant="secondary">Masuk</ButtonLink>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden xl:block">
          <Sticker shape="star" size={36} className="absolute -right-1 top-0" />
          <Sticker shape="planet" size={64} className="absolute -right-2 top-[42%]" />
          <span className="absolute bottom-5 right-[17%] grid size-14 place-items-center rounded-full border-2 border-navy bg-mint text-navy">
            <IconGraduationCap size={32} />
          </span>
        </div>
      </div>

      <figure aria-label="Contoh tampilan Satset" className="flex min-w-0 flex-col gap-3 rounded-[22px] border border-line bg-surface p-4">
        <p className="t-label text-text-secondary">Catatan Terkini</p>
        <div className="flex flex-col gap-1.5 rounded-[18px] border border-line p-3.5">
          <p className="t-title">Normalisasi 1NF sampai 3NF</p>
          <p className="t-body line-clamp-2 text-text-secondary">1NF: nilai atomik. 2NF: tanpa ketergantungan parsial. 3NF: tanpa ketergantungan transitif.</p>
          <p className="t-label flex items-center gap-1.5 text-text-secondary"><IconLock size={14} aria-hidden="true" /> Privat · Kemarin</p>
        </div>
        <p className="t-label text-text-secondary">Jadwal Hari Ini</p>
        <ScheduleRow time="10.00" tone="green" title="Statistika" detail="10.00 sampai 11.40 · Kampus" />
        <p className="t-label text-text-secondary">Asisten AI</p>
        <div className="rounded-[18px] rounded-bl-sm border border-line px-3.5 py-2.5">
          <p className="t-label mb-1 text-text-secondary">Satset</p>
          <p className="t-body">Hari ini ada 3 tugas. Tenggat terdekat besok.</p>
        </div>
      </figure>
    </section>
  );
}
