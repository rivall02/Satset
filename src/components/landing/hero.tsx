"use client";

import { motion } from "motion/react";
import { ButtonLink } from "@/components/ui/button";
import { Sticker } from "@/components/ui/decor";
import { FolderCard } from "@/components/ui/folder-card";
import { DisplayHeading, KeyWord } from "@/components/ui/heading";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ScheduleRow } from "@/components/ui/rows";

/* Judul masuk per baris */
const line = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.45, delay: i * 0.08 } }),
};

export function LandingHero() {
  return (
    <section className="pb-16 pt-28 md:pb-24 md:pt-36">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="relative">
          <span aria-hidden="true" className="absolute -top-8 right-4">
            <Sticker shape="star" size={30} />
          </span>
          <DisplayHeading className="text-[var(--color-text)]">
            <motion.span className="block" custom={0} variants={line} initial="hidden" animate="show">
              Tugas dan jadwal,
            </motion.span>
            <motion.span className="mt-1 block" custom={1} variants={line} initial="hidden" animate="show">
              <KeyWord>beres satset.</KeyWord>
            </motion.span>
          </DisplayHeading>
          <motion.div custom={2} variants={line} initial="hidden" animate="show">
            <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-[var(--color-text-secondary)] md:text-lg">
              Catatan, tugas, jadwal, dan mata kuliah dalam satu tempat, ditemani asisten belajar yang bisa kamu tanya
              kapan saja.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/register">Mulai Gratis</ButtonLink>
              <ButtonLink href="/login" variant="secondary">
                Masuk
              </ButtonLink>
            </div>
          </motion.div>
        </div>

        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="relative mx-auto w-full max-w-md"
        >
          <span aria-hidden="true" className="absolute -right-3 -top-4">
            <Sticker shape="planet" color="blue" size={40} />
          </span>
          <FolderCard tone="green" tab="Lanjutkan tugas">
            <p className="type-headline">Laporan basis data</p>
            <p className="mt-2 text-sm font-medium">Kumpul besok pukul 10.00</p>
            <ProgressBar value={60} fill="blue" label="Contoh kemajuan tugas" className="mt-4" />
          </FolderCard>
          <div className="mt-4 space-y-3">
            <ScheduleRow time="08.00" title="Basis Data" detail="Ruang 3.2" />
            <ScheduleRow time="10.00" tone="green" title="Kalkulus II" detail="Ruang 1.1" />
            <ScheduleRow time="14.00" tone="mint" title="Pemrograman Web" detail="Lab 2" />
          </div>
          <figcaption className="mt-3 text-center text-xs text-[var(--color-text-secondary)]">Contoh tampilan</figcaption>
        </motion.figure>
      </div>
    </section>
  );
}
