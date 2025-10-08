// Core types for the flashcard study system

export interface Flashcard {
  id: string;
  front: {
    text: string;
    image?: string;
    audio?: string;
  };
  back: {
    text: string;
    image?: string;
    audio?: string;
  };
  deckId: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  difficulty: number; // 0-5 scale for SM-2 algorithm
  interval: number; // Days until next review
  repetitions: number; // Number of successful reviews
  easeFactor: number; // SM-2 ease factor
  nextReviewDate: Date;
  lastReviewDate?: Date;
  reviewHistory: ReviewRecord[];
}

export interface ReviewRecord {
  date: Date;
  quality: number; // 0-5 quality rating (SM-2)
  timeSpent: number; // Time in seconds
  confidence: ConfidenceLevel;
}

export enum ConfidenceLevel {
  AGAIN = 0,    // Complete blackout
  HARD = 1,     // Incorrect response, but the correct one seemed easy to recall
  GOOD = 2,     // Correct response recalled with serious difficulty
  EASY = 3,     // Correct response after a hesitation
  PERFECT = 4   // Perfect response
}

export interface Deck {
  id: string;
  name: string;
  description: string;
  color: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  cardCount: number;
  newCards: number;
  learningCards: number;
  reviewCards: number;
  settings: DeckSettings;
}

export interface DeckSettings {
  newCardsPerDay: number;
  maxReviewsPerDay: number;
  easeFactor: number;
  startingInterval: number;
  graduatingInterval: number;
  easyInterval: number;
  intervalModifier: number;
  hardInterval: number;
}

export interface StudySession {
  id: string;
  deckId: string;
  startTime: Date;
  endTime?: Date;
  cardsStudied: number;
  correctAnswers: number;
  totalTimeSpent: number; // in seconds
  averageResponseTime: number; // in seconds
  cardsReviewed: string[]; // Array of card IDs
  sessionType: SessionType;
}

export enum SessionType {
  NEW = 'new',
  REVIEW = 'review',
  MIXED = 'mixed',
  PRACTICE = 'practice'
}

export interface StudyStats {
  totalCards: number;
  cardsStudiedToday: number;
  cardsStudiedThisWeek: number;
  cardsStudiedThisMonth: number;
  accuracyRate: number;
  averageResponseTime: number;
  streakDays: number;
  longestStreak: number;
  studyTimeToday: number;
  studyTimeThisWeek: number;
  studyTimeThisMonth: number;
  retentionRate: number;
  difficultyDistribution: Record<number, number>;
}

export interface UserSettings {
  theme: Theme;
  language: string;
  autoPlayAudio: boolean;
  showCardCounts: boolean;
  keyboardShortcuts: KeyboardShortcuts;
  notificationSettings: NotificationSettings;
  studyGoals: StudyGoals;
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system'
}

export interface KeyboardShortcuts {
  showAnswer: string;
  rateAgain: string;
  rateHard: string;
  rateGood: string;
  rateEasy: string;
  flipCard: string;
  nextCard: string;
  previousCard: string;
  pauseSession: string;
  exitSession: string;
}

export interface NotificationSettings {
  studyReminders: boolean;
  reminderTime: string;
  reviewNotifications: boolean;
  achievementNotifications: boolean;
}

export interface StudyGoals {
  dailyCards: number;
  dailyMinutes: number;
  weeklyCards: number;
  weeklyMinutes: number;
}

export interface ImportExportFormat {
  format: 'anki' | 'csv' | 'json';
  data: any;
  metadata?: {
    version: string;
    exportedAt: Date;
    sourceApp: string;
  };
}

export interface SearchFilters {
  query: string;
  deckIds: string[];
  tags: string[];
  difficulty: number[];
  cardType: 'new' | 'learning' | 'review' | 'all';
  hasImages: boolean;
  hasAudio: boolean;
  dateRange: {
    start?: Date;
    end?: Date;
  };
}

export interface StudyProgress {
  deckId: string;
  cardId: string;
  progress: number; // 0-100 percentage
  lastStudied: Date;
  totalReviews: number;
  correctReviews: number;
  averageTimeSpent: number;
  masteryLevel: MasteryLevel;
}

export enum MasteryLevel {
  NEW = 'new',
  LEARNING = 'learning',
  YOUNG = 'young',
  MATURE = 'mature',
  RELEARN = 'relearn'
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  progress: number;
  maxProgress: number;
  category: 'streaks' | 'volume' | 'accuracy' | 'consistency' | 'special';
}

export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: AppError;
  meta?: {
    timestamp: Date;
    requestId: string;
  };
}
