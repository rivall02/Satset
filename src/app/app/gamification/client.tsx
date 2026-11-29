"use client";

import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { recordFocusSessionXP, getDailyQuiz, answerDailyQuiz } from "@/lib/actions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { IconCheck, IconSpinner, IconTimer, IconTrophy, IconWarningCircle } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";
import { ProgressBar } from "@/components/ui/progress-bar";

export default function GamificationClient({
  initialUsers,
  currentUserXp,
  currentUserLevel,
  currentUserId,
}: {
  initialUsers: any[];
  currentUserXp: number;
  currentUserLevel: number;
  currentUserId: string;
}) {
  const [xp, setXp] = useState(currentUserXp);
  const [level, setLevel] = useState(currentUserLevel);
  const [clickCount, setClickCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);

  // Daily Quiz State
  const [dailyQuiz, setDailyQuiz] = useState<any>(null);
  const [quizLoading, setQuizLoading] = useState(true);
  const [quizAttempted, setQuizAttempted] = useState(false);
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<{ isCorrect: boolean; gainedXp: number; correctAnswer: string } | null>(null);
  const [quizTimeTaken, setQuizTimeTaken] = useState(0);
  const [quizDifficulty, setQuizDifficulty] = useState<string>("HARD");
  const [quizBaseXp, setQuizBaseXp] = useState<number>(20);

  // Load daily quiz
  useEffect(() => {
    async function loadQuiz() {
      try {
        const result = await getDailyQuiz();
        setDailyQuiz(result.quiz);
        setQuizAttempted(result.alreadyAttempted);
        setQuizDifficulty(result.difficulty || "HARD");
        setQuizBaseXp(result.baseXp || 20);
        if (result.alreadyAttempted && result.isCorrect !== null) {
          const baseXp = result.baseXp || 20;
          setQuizResult({ isCorrect: result.isCorrect, gainedXp: result.isCorrect ? baseXp : 0, correctAnswer: result.quiz.correctAnswer });
        }
      } catch (err) {
        console.error("Failed to load daily quiz", err);
      } finally {
        setQuizLoading(false);
      }
    }
    loadQuiz();
  }, []);

  // Focus Game logic
  useEffect(() => {
    let timer: any;
    if (isPlaying && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (isPlaying && timeLeft === 0) {
      setIsPlaying(false);
      finishGame();
    }
    return () => clearTimeout(timer);
  }, [isPlaying, timeLeft]);

  const startGame = () => {
    setClickCount(0);
    setTimeLeft(15);
    setIsPlaying(true);
  };

  const handleClick = () => {
    if (isPlaying) {
      setClickCount((prev) => prev + 1);
    }
  };

  const finishGame = async () => {
    if (clickCount >= 10) {
      try {
        const res = await recordFocusSessionXP(10);
        setXp(res.xp);
        setLevel(res.level);
        toast.success(`Latihan konsentrasi selesai! +${res.gainedXp} XP diperoleh.`);
      } catch (err: any) {
        toast.error(err.message || "Gagal mengklaim XP.");
      }
    } else {
      toast.info("Latihan selesai. Terus tingkatkan konsentrasi belajarmu!");
    }
  };

  // Quiz timer
  useEffect(() => {
    if (dailyQuiz && !quizAttempted && !quizResult) {
      const interval = setInterval(() => {
        setQuizTimeTaken((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [dailyQuiz, quizAttempted, quizResult]);

  const handleQuizAnswer = async (answer: string) => {
    if (quizAttempted || !dailyQuiz) return;
    setSelectedQuizAnswer(answer);

    try {
      const result = await answerDailyQuiz(dailyQuiz.id, answer, quizTimeTaken);
      setQuizResult(result);
      setQuizAttempted(true);
      if (result.isCorrect) {
        setXp((prev) => prev + result.gainedXp);
        const newLevel = Math.floor((xp + result.gainedXp) / 1000) + 1;
        if (newLevel > level) setLevel(newLevel);
        toast.success(`Benar! +${result.gainedXp} XP`);
      } else {
        toast.info(`Jawaban: ${result.correctAnswer}. Coba lagi besok!`);
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal menyimpan jawaban.");
    }
  };

  const xpForNextLevel = 1000;
  const xpProgress = Math.min(100, Math.round(((xp % xpForNextLevel) / xpForNextLevel) * 100));

  const topicLabels: Record<string, string> = {
    matematika: "Matematika",
    sejarah: "Sejarah",
    umum: "Umum",
    sains: "Sains",
    bahasa: "Bahasa",
  };

  const cardClass = "flex flex-col gap-3 rounded-lg border border-line bg-surface p-5";
  const options: string[] = Array.isArray(dailyQuiz?.options) ? dailyQuiz.options : [];

  return (
    <PageShell title="Gamifikasi & Peringkat" desc="Kumpulkan XP dari tugas, kuis, dan latihan fokus.">
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-md border border-line bg-surface p-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-sm bg-accent text-on-accent">
              <IconTrophy />
            </span>
            <div className="min-w-0 flex-1">
              <p className="t-title">Level {level}</p>
              <ProgressBar value={xpProgress} label="Kemajuan XP" />
              <p className="t-label text-text-secondary">{xp % xpForNextLevel}/{xpForNextLevel} XP</p>
            </div>
          </div>

          <section className={cardClass}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="t-headline">Kuis Harian</h2>
              <span className="inline-flex min-h-9 items-center rounded-full border-[1.5px] border-text-secondary px-4 text-xs font-semibold">
                {quizDifficulty === "ADVANCED" ? "ADVANCED" : "HARD"}
              </span>
            </div>
            {quizLoading ? (
              <div className="grid place-items-center py-6" role="status" aria-label="Memuat kuis">
                <IconSpinner className="animate-spin" />
              </div>
            ) : dailyQuiz ? (
              <>
                <p className="t-label flex items-center gap-1.5 text-text-secondary">
                  <IconTimer size={16} />
                  Topik: {topicLabels[dailyQuiz.topic] || dailyQuiz.topic}
                  {!quizAttempted ? ` · ${quizTimeTaken} dtk` : ""} · +{quizBaseXp} XP
                </p>
                <p className="t-title">{dailyQuiz.question}</p>
                {options.map((opt) => {
                  const letter = opt.charAt(0);
                  const right = quizAttempted && letter === dailyQuiz.correctAnswer;
                  const wrong = quizAttempted && selectedQuizAnswer === letter && !right;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleQuizAnswer(letter)}
                      disabled={quizAttempted}
                      className={cn(
                        "flex min-h-[52px] items-center gap-3 rounded-[14px] border-[1.5px] px-3.5 py-2 text-left font-medium transition-colors",
                        right ? "border-accent bg-accent text-on-accent" : wrong ? "border-error text-error" : "border-text-secondary enabled:hover:border-text"
                      )}
                    >
                      <b className="w-4 shrink-0">{letter}</b>
                      <span>{opt.replace(/^[A-D][.)]\s*/, "")}{right ? " · Benar" : wrong ? " · Salah" : ""}</span>
                    </button>
                  );
                })}
                {quizAttempted && quizResult && (
                  <p className={cn("t-title flex items-center gap-2 rounded-sm border-[1.5px] p-3", quizResult.isCorrect ? "border-accent text-success-text" : "border-error text-error")}>
                    {quizResult.isCorrect ? <IconCheck size={20} /> : <IconWarningCircle size={20} />}
                    {quizResult.isCorrect ? `Benar! +${quizResult.gainedXp} XP` : `Belum tepat. Jawabannya ${quizResult.correctAnswer}. Besok ada kuis baru.`}
                  </p>
                )}
              </>
            ) : (
              <p className="t-body text-text-secondary">Tidak ada kuis hari ini.</p>
            )}
          </section>

          <section className={cardClass}>
            <h2 className="t-headline">Latihan Refleks & Fokus</h2>
            {!isPlaying && timeLeft === 15 ? (
              <>
                <p className="t-body text-text-secondary">Klik tombol sebanyak mungkin dalam 15 detik. Minimal 10 klik untuk dapat XP.</p>
                <Button className="w-full" onClick={startGame}>Mulai Sesi Fokus</Button>
              </>
            ) : isPlaying ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="t-display !text-[3rem]">{timeLeft}</span>
                  <span className="t-title">Klik: {clickCount}</span>
                </div>
                <button type="button" onClick={handleClick} className="grid h-36 place-items-center rounded-full bg-accent text-on-accent transition-transform active:scale-[0.97]">
                  <span className="t-headline">KLIK!</span>
                </button>
                <p className="t-label text-text-secondary">Minimal 10 klik untuk dapat XP.</p>
              </>
            ) : (
              <>
                <p className={cn("t-title flex items-center gap-2 rounded-sm border-[1.5px] p-3", clickCount >= 10 ? "border-accent text-success-text" : "border-line")}>
                  <IconCheck size={20} />
                  Selesai. {clickCount} klik.
                </p>
                <Button variant="secondary" className="w-full" onClick={startGame}>Coba Lagi</Button>
              </>
            )}
          </section>
        </div>

        <section className="flex flex-col content-start gap-3">
          <h2 className="t-headline">Peringkat Mahasiswa</h2>
          <p className="t-label text-text-secondary">Top 10 pengguna</p>
          {initialUsers.length === 0 && <p className="t-body text-text-secondary">Belum ada data peringkat.</p>}
          {initialUsers.map((user: any, i: number) => {
            const mine = user.id === currentUserId;
            return (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className={cn("flex items-center gap-3 rounded-[14px] bg-surface px-3.5 py-2.5", mine ? "ring-[1.5px] ring-accent" : "border border-line")}
              >
                <span className="w-5 text-text-secondary">{i + 1}</span>
                <span className="t-title min-w-0 flex-1 truncate">{user.name || "Anonim"}{mine ? " (Kamu)" : ""}</span>
                <span className="t-label text-text-secondary">Lv {user.level} · {(mine ? xp : user.xp).toLocaleString("id-ID")} XP</span>
              </motion.div>
            );
          })}
        </section>
      </div>
    </PageShell>
  );
}
