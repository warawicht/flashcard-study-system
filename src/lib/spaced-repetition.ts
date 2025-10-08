import { Flashcard, ReviewRecord, ConfidenceLevel } from '@/types';

export interface SpacedRepetitionResult {
  nextReviewDate: Date;
  interval: number;
  easeFactor: number;
  repetitions: number;
  difficulty: number;
}

export class SpacedRepetitionAlgorithm {
  // SM-2 Algorithm implementation
  static calculateNextReview(
    card: Flashcard,
    quality: number, // 0-5 quality rating
    timeSpent: number, // Time in seconds
    confidence: ConfidenceLevel
  ): SpacedRepetitionResult {
    let { interval, repetitions, easeFactor, difficulty } = card;
    
    // Update ease factor based on quality
    const newEaseFactor = Math.max(1.3, 
      easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );
    
    // Update repetitions and interval based on quality
    let newRepetitions = repetitions;
    let newInterval = interval;
    let newDifficulty = difficulty;
    
    if (quality >= 3) {
      // Correct response
      newRepetitions = repetitions + 1;
      
      if (newRepetitions === 1) {
        newInterval = 1;
      } else if (newRepetitions === 2) {
        newInterval = 6;
      } else {
        newInterval = Math.round(interval * newEaseFactor);
      }
    } else {
      // Incorrect response
      newRepetitions = 0;
      newInterval = 1;
    }
    
    // Adjust difficulty based on performance and time spent
    const expectedTime = this.getExpectedResponseTime(difficulty);
    const timeRatio = timeSpent / expectedTime;
    
    if (quality >= 4 && timeRatio < 0.5) {
      // Very fast and correct - decrease difficulty
      newDifficulty = Math.max(0, difficulty - 1);
    } else if (quality <= 2 || timeRatio > 2) {
      // Slow or incorrect - increase difficulty
      newDifficulty = Math.min(5, difficulty + 1);
    }
    
    // Apply confidence modifier
    const confidenceModifier = this.getConfidenceModifier(confidence);
    newInterval = Math.max(1, Math.round(newInterval * confidenceModifier));
    
    // Calculate next review date
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);
    
    return {
      nextReviewDate,
      interval: newInterval,
      easeFactor: newEaseFactor,
      repetitions: newRepetitions,
      difficulty: newDifficulty
    };
  }
  
  // Get expected response time based on difficulty
  private static getExpectedResponseTime(difficulty: number): number {
    const baseTimes = [30, 20, 15, 10, 8, 5]; // seconds
    return baseTimes[Math.min(difficulty, baseTimes.length - 1)];
  }
  
  // Get confidence modifier for interval adjustment
  private static getConfidenceModifier(confidence: ConfidenceLevel): number {
    const modifiers = {
      [ConfidenceLevel.AGAIN]: 0.5,    // Halve interval for "Again"
      [ConfidenceLevel.HARD]: 0.8,     // Reduce interval by 20% for "Hard"
      [ConfidenceLevel.GOOD]: 1.0,     // No change for "Good"
      [ConfidenceLevel.EASY]: 1.3,     // Increase interval by 30% for "Easy"
      [ConfidenceLevel.PERFECT]: 1.5   // Increase interval by 50% for "Perfect"
    };
    
    return modifiers[confidence];
  }
  
  // Convert confidence level to SM-2 quality rating
  static confidenceToQuality(confidence: ConfidenceLevel): number {
    const qualityMap = {
      [ConfidenceLevel.AGAIN]: 0,      // Complete blackout
      [ConfidenceLevel.HARD]: 2,       // Incorrect but close
      [ConfidenceLevel.GOOD]: 3,       // Correct with hesitation
      [ConfidenceLevel.EASY]: 4,       // Correct and easy
      [ConfidenceLevel.PERFECT]: 5     // Perfect recall
    };
    
    return qualityMap[confidence];
  }
  
  // Calculate card maturity level
  static getMaturityLevel(card: Flashcard): 'new' | 'learning' | 'young' | 'mature' {
    if (card.repetitions === 0) {
      return 'new';
    } else if (card.repetitions < 3) {
      return 'learning';
    } else if (card.interval < 21) {
      return 'young';
    } else {
      return 'mature';
    }
  }
  
  // Calculate retention rate for a deck
  static calculateRetentionRate(cards: Flashcard[]): number {
    if (cards.length === 0) return 0;
    
    const recentCards = cards.filter(card => {
      const daysSinceLastReview = card.lastReviewDate 
        ? Math.floor((Date.now() - card.lastReviewDate.getTime()) / (1000 * 60 * 60 * 24))
        : Infinity;
      
      // Only consider cards reviewed in the last 30 days
      return daysSinceLastReview <= 30;
    });
    
    if (recentCards.length === 0) return 0;
    
    const correctReviews = recentCards.reduce((sum, card) => {
      const recentReviews = card.reviewHistory.slice(-5); // Last 5 reviews
      const correctCount = recentReviews.filter(review => review.quality >= 3).length;
      return sum + (correctCount / Math.max(1, recentReviews.length));
    }, 0);
    
    return correctReviews / recentCards.length;
  }
  
  // Predict when cards will be due
  static predictDueCards(cards: Flashcard[], daysAhead: number = 7): {
    [date: string]: number
  } {
    const predictions: { [date: string]: number } = {};
    const now = new Date();
    
    for (let i = 0; i <= daysAhead; i++) {
      const date = new Date(now);
      date.setDate(now.getDate() + i);
      const dateKey = date.toISOString().split('T')[0];
      predictions[dateKey] = 0;
    }
    
    cards.forEach(card => {
      const daysUntilDue = Math.ceil((card.nextReviewDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDue >= 0 && daysUntilDue <= daysAhead) {
        const date = new Date(now);
        date.setDate(now.getDate() + daysUntilDue);
        const dateKey = date.toISOString().split('T')[0];
        predictions[dateKey] = (predictions[dateKey] || 0) + 1;
      }
    });
    
    return predictions;
  }
  
  // Optimize study schedule
  static optimizeStudySchedule(cards: Flashcard[], maxDailyCards: number): {
    today: Flashcard[];
    upcoming: Flashcard[];
    deferred: Flashcard[];
  } {
    const now = new Date();
    const dueCards = cards.filter(card => card.nextReviewDate <= now);
    const newCards = cards.filter(card => card.repetitions === 0);
    
    // Sort by priority (overdue cards first, then by difficulty)
    const sortedCards = [...dueCards, ...newCards].sort((a, b) => {
      // Priority 1: Overdue cards
      const aOverdue = (now.getTime() - a.nextReviewDate.getTime()) / (1000 * 60 * 60 * 24);
      const bOverdue = (now.getTime() - b.nextReviewDate.getTime()) / (1000 * 60 * 60 * 24);
      
      if (aOverdue > 0 && bOverdue <= 0) return -1;
      if (bOverdue > 0 && aOverdue <= 0) return 1;
      
      // Priority 2: Difficulty (easier cards first)
      return a.difficulty - b.difficulty;
    });
    
    const today = sortedCards.slice(0, maxDailyCards);
    const remaining = sortedCards.slice(maxDailyCards);
    
    // Split remaining into upcoming (next few days) and deferred
    const upcoming = remaining.filter(card => {
      const daysUntilDue = Math.ceil((card.nextReviewDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilDue <= 3;
    });
    
    const deferred = remaining.filter(card => !upcoming.includes(card));
    
    return {
      today,
      upcoming,
      deferred
    };
  }
  
  // Calculate learning efficiency
  static calculateLearningEfficiency(sessions: any[]): number {
    if (sessions.length === 0) return 0;
    
    const totalCards = sessions.reduce((sum, session) => sum + session.cardsStudied, 0);
    const totalTime = sessions.reduce((sum, session) => sum + session.totalTimeSpent, 0);
    const correctAnswers = sessions.reduce((sum, session) => sum + session.correctAnswers, 0);
    
    const cardsPerMinute = totalCards / (totalTime / 60);
    const accuracyRate = correctAnswers / totalCards;
    
    // Efficiency score: cards per minute * accuracy rate
    return cardsPerMinute * accuracyRate;
  }
}
