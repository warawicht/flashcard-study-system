import { describe, it, expect } from 'vitest';
import { SpacedRepetitionAlgorithm } from '@/lib/spaced-repetition';
import { Flashcard, ConfidenceLevel } from '@/types';

describe('SpacedRepetitionAlgorithm', () => {
  const createMockCard = (overrides: Partial<Flashcard> = {}): Flashcard => ({
    id: 'test-card-1',
    front: { text: 'Question', image: '', audio: '' },
    back: { text: 'Answer', image: '', audio: '' },
    deckId: 'test-deck-1',
    tags: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    difficulty: 2,
    interval: 1,
    repetitions: 0,
    easeFactor: 2.5,
    nextReviewDate: new Date(),
    reviewHistory: [],
    ...overrides
  });

  describe('calculateNextReview', () => {
    it('should handle first correct response', () => {
      const card = createMockCard({ repetitions: 0 });
      const result = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        3, // Good quality
        10, // 10 seconds
        ConfidenceLevel.GOOD
      );

      expect(result.repetitions).toBe(1);
      expect(result.interval).toBe(1);
      expect(result.nextReviewDate).toBeInstanceOf(Date);
    });

    it('should handle second correct response', () => {
      const card = createMockCard({ repetitions: 1 });
      const result = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        3, // Good quality
        8, // 8 seconds
        ConfidenceLevel.GOOD
      );

      expect(result.repetitions).toBe(2);
      expect(result.interval).toBe(6);
    });

    it('should handle third correct response', () => {
      const card = createMockCard({ repetitions: 2, easeFactor: 2.5 });
      const result = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        3, // Good quality
        15, // 15 seconds
        ConfidenceLevel.GOOD
      );

      expect(result.repetitions).toBe(3);
      expect(result.interval).toBe(15); // 6 * 2.5
    });

    it('should reset repetitions on incorrect response', () => {
      const card = createMockCard({ repetitions: 3, interval: 15 });
      const result = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        1, // Poor quality
        30, // 30 seconds (slow)
        ConfidenceLevel.AGAIN
      );

      expect(result.repetitions).toBe(0);
      expect(result.interval).toBe(1);
    });

    it('should adjust difficulty based on response time', () => {
      const card = createMockCard({ difficulty: 2 });
      
      // Fast correct response should decrease difficulty
      const fastResult = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        5, // Perfect quality
        3, // Very fast (3 seconds)
        ConfidenceLevel.PERFECT
      );

      expect(fastResult.difficulty).toBeLessThan(2);

      // Slow incorrect response should increase difficulty
      const slowResult = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        0, // Complete blackout
        45, // Very slow (45 seconds)
        ConfidenceLevel.AGAIN
      );

      expect(slowResult.difficulty).toBeGreaterThan(2);
    });

    it('should apply confidence modifiers to intervals', () => {
      const card = createMockCard({ repetitions: 2, interval: 6 });
      
      const easyResult = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        4,
        10,
        ConfidenceLevel.EASY
      );

      const goodResult = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        3,
        10,
        ConfidenceLevel.GOOD
      );

      const hardResult = SpacedRepetitionAlgorithm.calculateNextReview(
        card,
        2,
        10,
        ConfidenceLevel.HARD
      );

      expect(easyResult.interval).toBeGreaterThan(goodResult.interval);
      expect(goodResult.interval).toBeGreaterThan(hardResult.interval);
    });
  });

  describe('confidenceToQuality', () => {
    it('should map confidence levels to SM-2 quality ratings', () => {
      expect(SpacedRepetitionAlgorithm.confidenceToQuality(ConfidenceLevel.AGAIN)).toBe(0);
      expect(SpacedRepetitionAlgorithm.confidenceToQuality(ConfidenceLevel.HARD)).toBe(2);
      expect(SpacedRepetitionAlgorithm.confidenceToQuality(ConfidenceLevel.GOOD)).toBe(3);
      expect(SpacedRepetitionAlgorithm.confidenceToQuality(ConfidenceLevel.EASY)).toBe(4);
      expect(SpacedRepetitionAlgorithm.confidenceToQuality(ConfidenceLevel.PERFECT)).toBe(5);
    });
  });

  describe('getMaturityLevel', () => {
    it('should determine correct maturity levels', () => {
      const newCard = createMockCard({ repetitions: 0 });
      expect(SpacedRepetitionAlgorithm.getMaturityLevel(newCard)).toBe('new');

      const learningCard = createMockCard({ repetitions: 1 });
      expect(SpacedRepetitionAlgorithm.getMaturityLevel(learningCard)).toBe('learning');

      const youngCard = createMockCard({ repetitions: 2, interval: 10 });
      expect(SpacedRepetitionAlgorithm.getMaturityLevel(youngCard)).toBe('young');

      const matureCard = createMockCard({ repetitions: 5, interval: 30 });
      expect(SpacedRepetitionAlgorithm.getMaturityLevel(matureCard)).toBe('mature');
    });
  });

  describe('calculateRetentionRate', () => {
    it('should calculate retention rate correctly', () => {
      const cards: Flashcard[] = [
        createMockCard({
          reviewHistory: [
            { date: new Date(), quality: 5, timeSpent: 5, confidence: ConfidenceLevel.PERFECT },
            { date: new Date(), quality: 3, timeSpent: 10, confidence: ConfidenceLevel.GOOD }
          ]
        }),
        createMockCard({
          reviewHistory: [
            { date: new Date(), quality: 2, timeSpent: 15, confidence: ConfidenceLevel.HARD },
            { date: new Date(), quality: 4, timeSpent: 8, confidence: ConfidenceLevel.EASY }
          ]
        }),
        createMockCard({
          reviewHistory: [
            { date: new Date(), quality: 0, timeSpent: 30, confidence: ConfidenceLevel.AGAIN },
            { date: new Date(), quality: 1, timeSpent: 25, confidence: ConfidenceLevel.HARD }
          ]
        })
      ];

      const retentionRate = SpacedRepetitionAlgorithm.calculateRetentionRate(cards);
      
      // Card 1: (5 + 3) / 2 = 4.0 / 5 = 0.8
      // Card 2: (2 + 4) / 2 = 3.0 / 5 = 0.6  
      // Card 3: (0 + 1) / 2 = 0.5 / 5 = 0.1
      // Average: (0.8 + 0.6 + 0.1) / 3 = 0.5
      
      expect(retentionRate).toBeCloseTo(0.5, 1);
    });

    it('should handle empty cards array', () => {
      const retentionRate = SpacedRepetitionAlgorithm.calculateRetentionRate([]);
      expect(retentionRate).toBe(0);
    });
  });

  describe('predictDueCards', () => {
    it('should predict due cards correctly', () => {
      const now = new Date();
      const cards: Flashcard[] = [
        createMockCard({ nextReviewDate: new Date(now.getTime() + 24 * 60 * 60 * 1000) }), // Tomorrow
        createMockCard({ nextReviewDate: new Date(now.getTime() + 48 * 60 * 60 * 1000) }), // Day after
        createMockCard({ nextReviewDate: new Date(now.getTime() + 72 * 60 * 60 * 1000) }), // 3 days
      ];

      const predictions = SpacedRepetitionAlgorithm.predictDueCards(cards, 3);
      
      expect(Object.keys(predictions)).toHaveLength(4); // Today + 3 days
      expect(predictions[Object.keys(predictions)[1]]).toBe(1); // Tomorrow: 1 card
      expect(predictions[Object.keys(predictions)[2]]).toBe(1); // Day after: 1 card
      expect(predictions[Object.keys(predictions)[3]]).toBe(1); // 3 days: 1 card
    });
  });

  describe('optimizeStudySchedule', () => {
    it('should optimize study schedule based on due cards and limits', () => {
      const now = new Date();
      const cards: Flashcard[] = [
        createMockCard({ 
          nextReviewDate: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Overdue
          difficulty: 1
        }),
        createMockCard({ 
          nextReviewDate: now, // Due today
          difficulty: 2
        }),
        createMockCard({ 
          nextReviewDate: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
          difficulty: 0
        }),
        createMockCard({ 
          nextReviewDate: new Date(now.getTime() + 48 * 60 * 60 * 1000), // Day after
          difficulty: 3
        }),
      ];

      const schedule = SpacedRepetitionAlgorithm.optimizeStudySchedule(cards, 2);
      
      expect(schedule.today).toHaveLength(2);
      expect(schedule.today[0].difficulty).toBeLessThanOrEqual(schedule.today[1].difficulty); // Easier cards first
      expect(schedule.upcoming).toHaveLength(1); // Tomorrow's card
      expect(schedule.deferred).toHaveLength(1); // Day after card
    });
  });
});
