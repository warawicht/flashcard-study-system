import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '@/lib/database';
import { Flashcard, Deck, UserSettings, StudyStats } from '@/types';

interface DatabaseContextType {
  isLoading: boolean;
  error: Error | null;
  flashcards: Flashcard[];
  decks: Deck[];
  settings: UserSettings | null;
  stats: StudyStats | null;
  refreshData: () => Promise<void>;
  createDeck: (deck: Omit<Deck, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateDeck: (id: string, updates: Partial<Deck>) => Promise<void>;
  deleteDeck: (id: string) => Promise<void>;
  createFlashcard: (card: Omit<Flashcard, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateFlashcard: (id: string, updates: Partial<Flashcard>) => Promise<void>;
  deleteFlashcard: (id: string) => Promise<void>;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [stats, setStats] = useState<StudyStats | null>(null);

  const refreshData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [flashcardsData, decksData, settingsData, statsData] = await Promise.all([
        db.flashcards.toArray(),
        db.decks.toArray(),
        db.getUserSettings(),
        db.getStudyStats('today')
      ]);

      setFlashcards(flashcardsData);
      setDecks(decksData);
      setSettings(settingsData);
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Database error'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const createDeck = async (deck: Omit<Deck, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const id = await db.decks.add(deck as any);
      await refreshData();
      return id.toString();
    } catch (err) {
      throw new Error('Failed to create deck');
    }
  };

  const updateDeck = async (id: string, updates: Partial<Deck>) => {
    try {
      await db.decks.update(id, updates);
      await refreshData();
    } catch (err) {
      throw new Error('Failed to update deck');
    }
  };

  const deleteDeck = async (id: string) => {
    try {
      await db.transaction('rw', db.decks, db.flashcards, async () => {
        await db.decks.delete(id);
        await db.flashcards.where('deckId').equals(id).delete();
      });
      await refreshData();
    } catch (err) {
      throw new Error('Failed to delete deck');
    }
  };

  const createFlashcard = async (card: Omit<Flashcard, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const id = await db.flashcards.add(card as any);
      await db.updateDeckCardCount(card.deckId);
      await refreshData();
      return id.toString();
    } catch (err) {
      throw new Error('Failed to create flashcard');
    }
  };

  const updateFlashcard = async (id: string, updates: Partial<Flashcard>) => {
    try {
      await db.flashcards.update(id, updates);
      
      // Update deck card count if needed
      if (updates.deckId) {
        const card = flashcards.find(c => c.id === id);
        if (card && card.deckId !== updates.deckId) {
          await db.updateDeckCardCount(card.deckId);
          await db.updateDeckCardCount(updates.deckId);
        }
      }
      
      await refreshData();
    } catch (err) {
      throw new Error('Failed to update flashcard');
    }
  };

  const deleteFlashcard = async (id: string) => {
    try {
      const card = flashcards.find(c => c.id === id);
      if (card) {
        await db.flashcards.delete(id);
        await db.updateDeckCardCount(card.deckId);
        await refreshData();
      }
    } catch (err) {
      throw new Error('Failed to delete flashcard');
    }
  };

  return (
    <DatabaseContext.Provider value={{
      isLoading,
      error,
      flashcards,
      decks,
      settings,
      stats,
      refreshData,
      createDeck,
      updateDeck,
      deleteDeck,
      createFlashcard,
      updateFlashcard,
      deleteFlashcard
    }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}
