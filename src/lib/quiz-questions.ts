export type QuizQuestion = {
  question: string;
  options: [string, string, string, string];
  correctAnswer: "A" | "B" | "C" | "D";
};

export function parseQuizQuestions(value: unknown): QuizQuestion[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 5).flatMap((item): QuizQuestion[] => {
    if (!item || typeof item !== "object") return [];
    const question = "question" in item && typeof item.question === "string" ? item.question.trim() : "";
    const options = "options" in item ? item.options : null;
    const answer = "correctAnswer" in item ? item.correctAnswer : null;
    if (!question || question.length > 500 || !Array.isArray(options) || options.length !== 4 || !["A", "B", "C", "D"].includes(answer)) return [];
    const normalized = options.map((option) => typeof option === "string" ? option.trim() : "");
    if (normalized.some((option, index) => option.length < 4 || option.length > 300 || !option.startsWith(`${"ABCD"[index]}. `))) return [];
    if (new Set(normalized.map((option) => option.slice(3).toLowerCase())).size !== 4) return [];
    return [{ question, options: normalized as QuizQuestion["options"], correctAnswer: answer as QuizQuestion["correctAnswer"] }];
  });
}
