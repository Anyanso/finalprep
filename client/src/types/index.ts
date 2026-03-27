export interface Course {
  _id: string;
  name: string;
  code?: string;
  description?: string;
  color: string;
  materialCount?: number;
  sessionCount?: number;
  lastSession?: { score: number; completedAt: string } | null;
  createdAt: string;
}

export interface Material {
  _id: string;
  courseId: string;
  name: string;
  type: "PAST_QUESTION" | "COURSE_MATERIAL" | "NOTES";
  content: string;
  fileSize?: number;
  originalName?: string;
  createdAt: string;
}

export interface Question {
  _id?: string;
  type: "mcq" | "short";
  question: string;
  options?: string[];
  correct?: string;
  modelAnswer?: string;
  keywords?: string[];
  explanation?: string;
  source?: string;
  ordinalIndex: number;
  userAnswer?: string;
  isCorrect?: boolean;
  aiGradeFeedback?: string;
  answeredAt?: string;
}

export interface Session {
  _id: string;
  courseId: Course | string;
  title: string;
  difficulty: "easy" | "medium" | "hard" | "mixed";
  questionType: "mcq" | "short" | "mixed";
  questions: Question[];
  totalQ: number;
  correctQ: number;
  wrongQ: number;
  score?: number;
  completed: boolean;
  currentIndex: number;
  createdAt: string;
  completedAt?: string;
}

export interface AnswerResult {
  isCorrect: boolean;
  feedback: string;
  explanation?: string;
  modelAnswer?: string;
  correctAnswer?: string;
  correctOption?: string;
  keywords?: string[];
}

export interface Stats {
  totalCourses: number;
  totalMaterials: number;
  totalSessions: number;
  completedSessions: number;
  avgScore: number;
  scoreHistory: { date: string; score: number }[];
  courseStats: {
    courseId: string;
    courseName: string;
    courseCode?: string;
    color: string;
    sessionCount: number;
    avgScore: number | null;
  }[];
}
