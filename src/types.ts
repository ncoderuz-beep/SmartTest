/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  points: number;
  recommendedTimeSeconds: number;
}

export interface QuizCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  questions: Question[];
  color: string;
  difficulty: 'Oson' | 'O\'rtacha' | 'Qiyin' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  isCustom?: boolean;
}

export interface UserProfile {
  name: string;
  avatarSeed: string; // Used to generate unique avatar colors/shapes
  targetAccuracy: number; // e.g. 80 for 80% accuracy
  dailyGoalQuizCount: number; // e.g. 3 sessions
  level: number;
  xp: number;
  streakDays: number;
  lastSolvedDate: string | null; // For streak calculation
  totalSolvedQuestions: number;
  totalCorrectAnswers: number;
  timeSpentTotal: number; // in seconds
}

export interface TestResult {
  id: string;
  date: string;
  categoryName: string;
  categoryId: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracy: number;
  avgTimePerQuestion: number; // seconds
  pointsGained: number;
  studentId?: string;
  studentName?: string;
  studentClass?: string;
  isExcluded?: boolean;
}

export interface ActiveSession {
  category: QuizCategory;
  currentQuestionIndex: number;
  answers: {
    questionId: number;
    selectedIndex: number;
    isCorrect: boolean;
    timeSpent: number; // in seconds
  }[];
  timeLeft: number;
  timeStarted: number;
}
