import { HighlightPill } from "@/components/ui/heading";
import { IconCheckCircle } from "@/components/ui/icons";

const capabilities = [
  "Rangkum materi",
  "Jelaskan konsep sulit",
  "Buat kuis dari materi",
  "Bantu atur jadwal belajar",
];

export function LandingAI() {
  return (
    <section id="ai" className="grid scroll-mt-6 items-center gap-5 lg:grid-cols-2 lg:gap-8">
      <div data-reveal className="flex min-w-0 flex-col gap-4">
        <h2 className="type-headline max-w-[17ch] text-[32px] lg:text-[clamp(44px,4.45vw,64px)]">
          Tanya apa saja soal <span className="block"><HighlightPill>Belajarmu</HighlightPill></span>
        </h2>
        <ul className="flex flex-col gap-4">
          {capabilities.map((capability) => (
            <li key={capability} className="t-body flex items-center gap-2.5">
              <IconCheckCircle size={22} className="shrink-0 text-success-text" aria-hidden="true" />
              {capability}
            </li>
          ))}
        </ul>
      </div>

      <figure data-reveal aria-label="Contoh percakapan dengan Satset" className="flex min-w-0 flex-col gap-3 rounded-[22px] border border-line bg-surface p-4">
        <p className="t-body ml-auto w-fit max-w-full rounded-[18px] rounded-br-sm bg-accent px-3.5 py-2.5 text-on-accent">
          Jelaskan perbedaan 2NF dan 3NF
        </p>
        <div className="rounded-[18px] rounded-bl-sm border border-line px-3.5 py-2.5">
          <p className="t-label mb-1 text-text-secondary">Satset</p>
          <p className="t-body">2NF menghapus ketergantungan parsial pada kunci gabungan. 3NF menghapus ketergantungan transitif antaratribut non-kunci.</p>
        </div>
      </figure>
    </section>
  );
}
