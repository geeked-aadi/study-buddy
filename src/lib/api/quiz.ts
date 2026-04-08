import { QuizQuestion, QuizAnswer, QuizResult, ProgressData } from "@/types";

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const QUESTION_BANK: QuizQuestion[] = [
  {
    id: "q1", text: "What is the discriminant of ax² + bx + c = 0?",
    options: [{ id: "a1", text: "b² - 4ac" }, { id: "a2", text: "2ac" }, { id: "a3", text: "b² + 4ac" }, { id: "a4", text: "4ab" }],
    correctOptionId: "a1", difficulty: "beginner", sourceNoteId: "note-2",
  },
  {
    id: "q2", text: "What is Newton's Second Law?",
    options: [{ id: "a5", text: "F = ma" }, { id: "a6", text: "E = mc²" }, { id: "a7", text: "a² + b² = c²" }, { id: "a8", text: "P = IV" }],
    correctOptionId: "a5", difficulty: "beginner", sourceNoteId: "note-3",
  },
  {
    id: "q3", text: "Which hydrocarbon has the formula CₙH₂ₙ₊₂?",
    options: [{ id: "a9", text: "Alkanes" }, { id: "a10", text: "Alkenes" }, { id: "a11", text: "Alkynes" }, { id: "a12", text: "Aromatics" }],
    correctOptionId: "a9", difficulty: "beginner", sourceNoteId: "note-4",
  },
  {
    id: "q4", text: "What is the slope-intercept form of a linear equation?",
    options: [{ id: "a13", text: "y = mx + b" }, { id: "a14", text: "Ax + By = C" }, { id: "a15", text: "y - y₁ = m(x - x₁)" }, { id: "a16", text: "ax + b = 0" }],
    correctOptionId: "a13", difficulty: "beginner", sourceNoteId: "note-1",
  },
  {
    id: "q5", text: "L'Hôpital's Rule applies when the limit is of the form:",
    options: [{ id: "a17", text: "0/0 or ∞/∞" }, { id: "a18", text: "1/0" }, { id: "a19", text: "0 × ∞" }, { id: "a20", text: "∞ - ∞" }],
    correctOptionId: "a17", difficulty: "intermediate", sourceNoteId: "note-5",
  },
  {
    id: "q6", text: "The First Law of Thermodynamics states:",
    options: [{ id: "a21", text: "ΔU = Q - W" }, { id: "a22", text: "S → max" }, { id: "a23", text: "T → 0, S → min" }, { id: "a24", text: "F = ma" }],
    correctOptionId: "a21", difficulty: "intermediate", sourceNoteId: "note-6",
  },
  {
    id: "q7", text: "For ax² + bx + c = 0, if D < 0 then the roots are:",
    options: [{ id: "a25", text: "Complex conjugates" }, { id: "a26", text: "Real and equal" }, { id: "a27", text: "Real and distinct" }, { id: "a28", text: "Undefined" }],
    correctOptionId: "a25", difficulty: "intermediate", sourceNoteId: "note-2",
  },
  {
    id: "q8", text: "Entropy of an isolated system always:",
    options: [{ id: "a29", text: "Increases" }, { id: "a30", text: "Decreases" }, { id: "a31", text: "Stays constant" }, { id: "a32", text: "Oscillates" }],
    correctOptionId: "a29", difficulty: "hard", sourceNoteId: "note-6",
  },
  {
    id: "q9", text: "In Newton's Third Law, the action and reaction forces:",
    options: [{ id: "a33", text: "Act on different bodies" }, { id: "a34", text: "Act on the same body" }, { id: "a35", text: "Cancel each other" }, { id: "a36", text: "Are unequal" }],
    correctOptionId: "a33", difficulty: "hard", sourceNoteId: "note-3",
  },
  {
    id: "q10", text: "Alkenes contain which type of bond?",
    options: [{ id: "a37", text: "Double bond" }, { id: "a38", text: "Single bond" }, { id: "a39", text: "Triple bond" }, { id: "a40", text: "Ionic bond" }],
    correctOptionId: "a37", difficulty: "hard", sourceNoteId: "note-4",
  },
];

export async function generateFromNotes(
  noteIds: string[],
  difficulty: "beginner" | "intermediate" | "hard"
): Promise<QuizQuestion[]> {
  await delay(800);
  let questions = QUESTION_BANK.filter(
    (q) => noteIds.includes(q.sourceNoteId) && q.difficulty === difficulty
  );
  if (questions.length === 0) {
    questions = QUESTION_BANK.filter((q) => q.difficulty === difficulty);
  }
  if (questions.length === 0) {
    questions = QUESTION_BANK.slice(0, 5);
  }
  return questions;
}

export async function submitQuiz(
  questions: QuizQuestion[],
  answers: QuizAnswer[]
): Promise<QuizResult> {
  await delay();
  const details = questions.map((q) => {
    const ans = answers.find((a) => a.questionId === q.id);
    return {
      questionId: q.id,
      selectedOptionId: ans?.selectedOptionId || "",
      correctOptionId: q.correctOptionId,
      correct: ans?.selectedOptionId === q.correctOptionId,
    };
  });
  return {
    score: details.filter((d) => d.correct).length,
    total: questions.length,
    details,
  };
}

export async function getProgress(): Promise<ProgressData> {
  await delay();
  return {
    weeklyScores: [
      { week: "Week 1", score: 65 },
      { week: "Week 2", score: 72 },
      { week: "Week 3", score: 78 },
      { week: "Week 4", score: 85 },
      { week: "Week 5", score: 80 },
      { week: "Week 6", score: 90 },
    ],
    accuracy: 78,
    totalQuizzes: 24,
    streak: 7,
    badges: [
      { id: "b1", title: "First Quiz", icon: "🏆" },
      { id: "b2", title: "5-Day Streak", icon: "🔥" },
      { id: "b3", title: "Perfect Score", icon: "⭐" },
      { id: "b4", title: "Speed Demon", icon: "⚡" },
    ],
    leaderboard: [
      { rank: 1, name: "Priya Patel", score: 950 },
      { rank: 2, name: "Aarav Sharma", score: 920 },
      { rank: 3, name: "Rohan Gupta", score: 890 },
      { rank: 4, name: "Ananya Singh", score: 860 },
      { rank: 5, name: "Vikram Reddy", score: 830 },
    ],
  };
}
