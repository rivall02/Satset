import { ButtonLink } from "@/components/ui/button";
import { Sticker } from "@/components/ui/decor";
import { FolderCard } from "@/components/ui/folder-card";

export function LandingCTA() {
  return (
    <section id="about" className="scroll-mt-24 py-20 md:py-28">
      <div data-reveal className="mx-auto max-w-7xl px-6">
        <FolderCard tone="green" tab="Mulai hari ini">
          <div className="relative py-4 md:px-6 md:py-8">
            <span aria-hidden="true" className="absolute right-2 top-0 text-[var(--color-navy)] md:right-10">
              <Sticker shape="cap" size={44} className="!text-[var(--color-navy)]" />
            </span>
            <h2 className="type-headline max-w-[18ch] pr-14 md:text-5xl">Siap bikin urusan kuliah beres?</h2>
            <p className="mt-4 max-w-[48ch] text-base font-medium leading-relaxed">
              Mulai dari satu hal dulu: catatan, tugas, atau jadwal kuliah.
            </p>
            <div className="mt-6">
              <ButtonLink href="/register" variant="dark">
                Mulai Gratis
              </ButtonLink>
            </div>
          </div>
        </FolderCard>
      </div>
    </section>
  );
}
