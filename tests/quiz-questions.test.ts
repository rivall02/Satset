import { strict as assert } from "node:assert";
import { parseQuizQuestions } from "../src/lib/quiz-questions";

const valid = {
  question: "Berapa hasil 2 + 2?",
  options: ["A. 2", "B. 3", "C. 4", "D. 5"],
  correctAnswer: "C",
};

assert.equal(parseQuizQuestions([valid]).length, 1);
assert.equal(parseQuizQuestions([{ ...valid, correctAnswer: "E" }]).length, 0);
assert.equal(parseQuizQuestions([{ ...valid, options: ["A. 2", "B. 2", "C. 4", "D. 5"] }]).length, 0);
assert.equal(parseQuizQuestions([{ ...valid, options: ["A. 2", "B. 3", "C. 4"] }]).length, 0);
assert.equal(parseQuizQuestions({ question: valid.question }).length, 0);
console.log("Quiz question validation tests passed");
