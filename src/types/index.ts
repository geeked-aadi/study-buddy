// ===== Auth =====
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ===== Timetable =====
export interface TimetableSlot {
  id: string;
  day: string;
  time: string;
  subject: string;
  room: string;
}

export type WeeklyGrid = TimetableSlot[];

// ===== Syllabus =====
export interface Topic {
  id: string;
  title: string;
  textSnippet?: string;
  notesId?: string;
}

export interface Chapter {
  id: string;
  title: string;
  topics: Topic[];
}

export interface Subject {
  id: string;
  title: string;
  chapters: Chapter[];
}

export interface SyllabusParseResult {
  subjects: Subject[];
  parsed: boolean;
}

// ===== Notes =====
export interface Highlight {
  id: string;
  text: string;
  color: string;
}

export interface Note {
  id: string;
  title: string;
  subjectId: string;
  chapterId: string;
  content: string;
  bookmarked: boolean;
  highlights: Highlight[];
  tags?: string[];
}

// ===== Quiz =====
export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: QuizOption[];
  correctOptionId: string;
  difficulty: "beginner" | "intermediate" | "hard";
  sourceNoteId: string;
}

export interface QuizAnswer {
  questionId: string;
  selectedOptionId: string;
}

export interface QuizResult {
  score: number;
  total: number;
  details: {
    questionId: string;
    selectedOptionId: string;
    correctOptionId: string;
    correct: boolean;
  }[];
}

// ===== Progress =====
export interface ProgressData {
  weeklyScores: { week: string; score: number }[];
  accuracy: number;
  totalQuizzes: number;
  streak: number;
  badges: { id: string; title: string; icon: string }[];
  leaderboard: { rank: number; name: string; score: number }[];
}
