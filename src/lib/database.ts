import Dexie, { Table } from 'dexie';
import { Flashcard, Deck, StudySession, UserSettings, StudyStats, Achievement } from '@/types';

export class FlashcardDatabase extends Dexie {
  flashcards!: Table<Flashcard>;
  decks!: Table<Deck>;
  studySessions!: Table<StudySession>;
  userSettings!: Table<UserSettings>;
  stats!: Table<StudyStats>;
  achievements!: Table<Achievement>;

  constructor() {
    super('FlashcardStudySystem');
    
    this.version(1).stores({
      flashcards: '++id, deckId, tags, nextReviewDate, difficulty, createdAt, updatedAt',
      decks: '++id, name, tags, createdAt, updatedAt',
      studySessions: '++id, deckId, startTime, endTime, sessionType',
      userSettings: '++id, theme, language',
      stats: '++id, date',
      achievements: '++id, unlockedAt, category'
    });

    // Add hooks for automatic timestamp updates
    this.flashcards.hook('creating', (primKey, obj, trans) => {
      obj.createdAt = new Date();
      obj.updatedAt = new Date();
    });

    this.flashcards.hook('updating', (modifications, primKey, obj, trans) => {
      modifications.updatedAt = new Date();
    });

    this.decks.hook('creating', (primKey, obj, trans) => {
      obj.createdAt = new Date();
      obj.updatedAt = new Date();
    });

    this.decks.hook('updating', (modifications, primKey, obj, trans) => {
      modifications.updatedAt = new Date();
    });
  }

  // Flashcard operations
  async getFlashcardsByDeck(deckId: string): Promise<Flashcard[]> {
    return this.flashcards.where('deckId').equals(deckId).toArray();
  }

  async getDueFlashcards(deckId?: string): Promise<Flashcard[]> {
    const now = new Date();
    let query = this.flashcards.where('nextReviewDate').belowOrEqual(now);
    
    if (deckId) {
      query = query.and(card => card.deckId === deckId);
    }
    
    return query.toArray();
  }

  async getNewFlashcards(deckId: string, limit: number = 20): Promise<Flashcard[]> {
    return this.flashcards
      .where('deckId')
      .equals(deckId)
      .and(card => card.repetitions === 0)
      .limit(limit)
      .toArray();
  }

  async searchFlashcards(query: string, deckIds?: string[]): Promise<Flashcard[]> {
    let collection = this.flashcards.toCollection();
    
    if (deckIds && deckIds.length > 0) {
      collection = this.flashcards.where('deckId').anyOf(deckIds);
    }
    
    return collection.filter(card => 
      card.front.text.toLowerCase().includes(query.toLowerCase()) ||
      card.back.text.toLowerCase().includes(query.toLowerCase()) ||
      card.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    ).toArray();
  }

  async updateFlashcardProgress(cardId: string, updates: Partial<Flashcard>): Promise<void> {
    await this.flashcards.update(cardId, updates);
  }

  // Deck operations
  async getDeckStats(deckId: string): Promise<{
    total: number;
    new: number;
    learning: number;
    review: number;
  }> {
    const cards = await this.getFlashcardsByDeck(deckId);
    const now = new Date();
    
    const stats = cards.reduce((acc, card) => {
      acc.total++;
      
      if (card.repetitions === 0) {
        acc.new++;
      } else if (card.nextReviewDate <= now) {
        acc.review++;
      } else if (card.repetitions < 3) {
        acc.learning++;
      }
      
      return acc;
    }, { total: 0, new: 0, learning: 0, review: 0 });
    
    return stats;
  }

  async updateDeckCardCount(deckId: string): Promise<void> {
    const stats = await this.getDeckStats(deckId);
    await this.decks.update(deckId, {
      cardCount: stats.total,
      newCards: stats.new,
      learningCards: stats.learning,
      reviewCards: stats.review
    });
  }

  // Study session operations
  async createStudySession(session: Omit<StudySession, 'id'>): Promise<string> {
    const id = await this.studySessions.add(session);
    return id.toString();
  }

  async completeStudySession(sessionId: string, endTime: Date, totalTimeSpent: number): Promise<void> {
    await this.studySessions.update(sessionId, {
      endTime,
      totalTimeSpent
    });
  }

  // Statistics operations
  async getStudyStats(period: 'today' | 'week' | 'month'): Promise<StudyStats> {
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
    }
    
    const sessions = await this.studySessions
      .where('startTime')
      .between(startDate, now)
      .toArray();
    
    const totalCards = await this.flashcards.count();
    const cardsStudied = sessions.reduce((sum, session) => sum + session.cardsStudied, 0);
    const correctAnswers = sessions.reduce((sum, session) => sum + session.correctAnswers, 0);
    const totalTimeSpent = sessions.reduce((sum, session) => sum + session.totalTimeSpent, 0);
    
    // Calculate streak days
    const streakDays = await this.calculateStreakDays();
    
    return {
      totalCards,
      cardsStudiedToday: period === 'today' ? cardsStudied : 0,
      cardsStudiedThisWeek: period === 'week' ? cardsStudied : 0,
      cardsStudiedThisMonth: period === 'month' ? cardsStudied : 0,
      accuracyRate: cardsStudied > 0 ? correctAnswers / cardsStudied : 0,
      averageResponseTime: cardsStudied > 0 ? totalTimeSpent / cardsStudied : 0,
      streakDays,
      longestStreak: 0, // TODO: Implement longest streak calculation
      studyTimeToday: period === 'today' ? totalTimeSpent : 0,
      studyTimeThisWeek: period === 'week' ? totalTimeSpent : 0,
      studyTimeThisMonth: period === 'month' ? totalTimeSpent : 0,
      retentionRate: 0, // TODO: Implement retention rate calculation
      difficultyDistribution: {} // TODO: Implement difficulty distribution
    };
  }

  private async calculateStreakDays(): Promise<number> {
    const sessions = await this.studySessions
      .orderBy('startTime')
      .reverse()
      .limit(30)
      .toArray();
    
    if (sessions.length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < sessions.length; i++) {
      const sessionDate = new Date(sessions[i].startTime);
      sessionDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      
      if (sessionDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  }

  // User settings operations
  async getUserSettings(): Promise<UserSettings> {
    const settings = await this.userSettings.limit(1).toArray();
    if (settings.length === 0) {
      // Create default settings
      const defaultSettings: UserSettings = {
        theme: 'system' as any,
        language: 'en',
        autoPlayAudio: false,
        showCardCounts: true,
        keyboardShortcuts: {
          showAnswer: 'Space',
          rateAgain: '1',
          rateHard: '2',
          rateGood: '3',
          rateEasy: '4',
          flipCard: 'f',
          nextCard: 'n',
          previousCard: 'p',
          pauseSession: 'Escape',
          exitSession: 'q'
        },
        notificationSettings: {
          studyReminders: true,
          reminderTime: '09:00',
          reviewNotifications: true,
          achievementNotifications: true
        },
        studyGoals: {
          dailyCards: 20,
          dailyMinutes: 30,
          weeklyCards: 100,
          weeklyMinutes: 180
        }
      };
      
      const id = await this.userSettings.add(defaultSettings);
      return { ...defaultSettings, id: id.toString() };
    }
    
    return settings[0];
  }

  async updateUserSettings(settings: Partial<UserSettings>): Promise<void> {
    const currentSettings = await this.userSettings.limit(1).toArray();
    if (currentSettings.length > 0) {
      await this.userSettings.update(currentSettings[0].id!, settings);
    }
  }

  // Achievement operations
  async unlockAchievement(achievementId: string): Promise<void> {
    await this.achievements.update(achievementId, {
      unlockedAt: new Date()
    });
  }

  async getAchievements(): Promise<Achievement[]> {
    return this.achievements.toArray();
  }
}

export const db = new FlashcardDatabase();
