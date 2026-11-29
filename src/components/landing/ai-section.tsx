import { Brain, Check } from "@phosphor-icons/react/dist/ssr";
import { DisplayHeading, KeyWord } from "@/components/ui/heading";

/* Identitas AI belum diputuskan, jadi bagian ini memakai gaya netral. */
const capabilities = [
  "Tanya soal tugas, ringkasan materi, atau ide belajar",
  "Minta ringkasan catatan",
  "Buat kuis dari teks materi",
  "Pilih model AI yang mau dipakai",
];

export function LandingAI() {
  return (
    <section id="ai" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2">
        <div data-reveal className="order-1 lg:order-2">
          <DisplayHeading as="h2" size="headline" className="text-[var(--color-text)] md:text-5xl">
            Bingung? <KeyWord>Tanya Satset</KeyWord>
          </DisplayHeading>
          <p className="mt-4 max-w-[50ch] text-base leading-relaxed text-[var(--color-text-secondary)] md:text-lg">
            Satset ikut melihat tugas aktif dan catatan terbarumu saat menjawab. Dia menawarkan langkah, kamu yang
            memutuskan.
          </p>
          <ul className="mt-8 space-y-3">
            {capabilities.map((c) => (
              <li key={c} className="flex items-start gap-3 text-sm font-semibold text-[var(--color-text)]">
                <Check size={18} weight="bold" className="mt-0.5 shrink-0 text-[var(--color-primary-text)]" />
                {c}
              </li>
            ))}
          </ul>
        </div>

        <figure data-reveal className="order-2 lg:order-1">
          <div className="rounded-[22px] border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
            <div className="flex items-center gap-3 border-b border-[var(--color-line)] pb-4">
              <span className="flex size-10 items-center justify-center rounded-[12px] border-2 border-current text-[var(--color-text)]">
                <Brain size={20} weight="bold" />
              </span>
              <p className="text-sm font-bold text-[var(--color-text)]">Tanya Satset</p>
            </div>
            <div className="mt-4 space-y-3">
              <p className="ml-auto w-fit max-w-[80%] rounded-[18px] rounded-br-md bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-[var(--color-on-primary)]">
                Jelaskan bedanya 2NF dan 3NF
              </p>
              <p className="w-fit max-w-[88%] rounded-[18px] rounded-bl-md border border-[var(--color-line)] bg-[var(--color-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                <strong className="text-[var(--color-text)]">2NF</strong> menghilangkan ketergantungan parsial pada
                sebagian kunci komposit. <strong className="text-[var(--color-text)]">3NF</strong> menghilangkan
                ketergantungan transitif antar atribut non-kunci.
              </p>
            </div>
          </div>
          <figcaption className="mt-3 text-center text-xs text-[var(--color-text-secondary)]">Contoh percakapan</figcaption>
        </figure>
      </div>
    </section>
  );
}
