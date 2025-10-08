import { Flashcard, Deck, ImportExportFormat } from '@/types';
import { readFileAsText, readFileAsDataURL, downloadFile } from '@/lib/utils';

export class ImportExportService {
  // Export to JSON format
  static exportToJSON(decks: Deck[], flashcards: Flashcard[]): ImportExportFormat {
    const exportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      sourceApp: 'Flashcard Study System',
      decks: decks.map(deck => ({
        id: deck.id,
        name: deck.name,
        description: deck.description,
        color: deck.color,
        tags: deck.tags,
        settings: deck.settings,
        createdAt: deck.createdAt.toISOString(),
        updatedAt: deck.updatedAt.toISOString()
      })),
      flashcards: flashcards.map(card => ({
        id: card.id,
        front: card.front,
        back: card.back,
        deckId: card.deckId,
        tags: card.tags,
        difficulty: card.difficulty,
        interval: card.interval,
        repetitions: card.repetitions,
        easeFactor: card.easeFactor,
        nextReviewDate: card.nextReviewDate.toISOString(),
        lastReviewDate: card.lastReviewDate?.toISOString(),
        reviewHistory: card.reviewHistory.map(review => ({
          date: review.date.toISOString(),
          quality: review.quality,
          timeSpent: review.timeSpent,
          confidence: review.confidence
        }))
      }))
    };

    return {
      format: 'json',
      data: exportData,
      metadata: {
        version: '1.0.0',
        exportedAt: new Date(),
        sourceApp: 'Flashcard Study System'
      }
    };
  }

  // Export to CSV format
  static exportToCSV(flashcards: Flashcard[]): ImportExportFormat {
    const headers = ['Front Text', 'Back Text', 'Tags', 'Deck', 'Difficulty', 'Interval', 'Repetitions'];
    const csvRows = [headers.join(',')];

    flashcards.forEach(card => {
      const row = [
        `"${this.escapeCsvField(card.front.text)}"`,
        `"${this.escapeCsvField(card.back.text)}"`,
        `"${card.tags.join('; ')}"`,
        `"${card.deckId}"`,
        card.difficulty,
        card.interval,
        card.repetitions
      ];
      csvRows.push(row.join(','));
    });

    return {
      format: 'csv',
      data: csvRows.join('\n')
    };
  }

  // Export to Anki format (basic)
  static exportToAnki(flashcards: Flashcard[]): ImportExportFormat {
    const ankiData = flashcards.map(card => ({
      front: card.front.text,
      back: card.back.text,
      tags: card.tags.join(' ')
    }));

    return {
      format: 'anki',
      data: ankiData
    };
  }

  // Import from JSON
  static async importFromJSON(file: File): Promise<{
    decks: Deck[];
    flashcards: Flashcard[];
  }> {
    try {
      const content = await readFileAsText(file);
      const data = JSON.parse(content);

      // Validate data structure
      if (!data.decks || !data.flashcards) {
        throw new Error('Invalid file format: missing decks or flashcards');
      }

      const decks = data.decks.map((deck: any) => ({
        ...deck,
        id: this.generateNewId(deck.id),
        createdAt: new Date(deck.createdAt),
        updatedAt: new Date(deck.updatedAt),
        cardCount: 0,
        newCards: 0,
        learningCards: 0,
        reviewCards: 0
      }));

      const flashcards = data.flashcards.map((card: any) => ({
        ...card,
        id: this.generateNewId(card.id),
        deckId: this.mapDeckId(card.deckId, data.decks, decks),
        createdAt: new Date(),
        updatedAt: new Date(),
        nextReviewDate: new Date(card.nextReviewDate),
        lastReviewDate: card.lastReviewDate ? new Date(card.lastReviewDate) : undefined,
        reviewHistory: card.reviewHistory.map((review: any) => ({
          ...review,
          date: new Date(review.date)
        }))
      }));

      return { decks, flashcards };
    } catch (error) {
      throw new Error(`Failed to import JSON file: ${error}`);
    }
  }

  // Import from CSV
  static async importFromCSV(file: File): Promise<{
    flashcards: Flashcard[];
  }> {
    try {
      const content = await readFileAsText(file);
      const lines = content.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        throw new Error('CSV file must contain at least a header and one data row');
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const flashcards: Flashcard[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = this.parseCsvLine(lines[i]);
        
        if (values.length < 2) continue; // Skip invalid rows

        const flashcard: Flashcard = {
          id: this.generateId(),
          front: {
            text: this.unescapeCsvField(values[0]),
            image: '',
            audio: ''
          },
          back: {
            text: this.unescapeCsvField(values[1]),
            image: '',
            audio: ''
          },
          deckId: 'default', // Will need to be assigned to a deck
          tags: values[2] ? values[2].split(';').map(t => t.trim()) : [],
          difficulty: parseInt(values[3]) || 2,
          interval: parseInt(values[4]) || 1,
          repetitions: parseInt(values[5]) || 0,
          easeFactor: 2.5,
          nextReviewDate: new Date(),
          reviewHistory: [],
          createdAt: new Date(),
          updatedAt: new Date()
        };

        flashcards.push(flashcard);
      }

      return { flashcards };
    } catch (error) {
      throw new Error(`Failed to import CSV file: ${error}`);
    }
  }

  // Download exported data
  static downloadExport(exportFormat: ImportExportFormat, filename?: string) {
    const defaultFilename = `flashcards-export-${new Date().toISOString().split('T')[0]}`;
    const finalFilename = filename || defaultFilename;

    switch (exportFormat.format) {
      case 'json':
        downloadFile(
          JSON.stringify(exportFormat.data, null, 2),
          `${finalFilename}.json`,
          'application/json'
        );
        break;
      case 'csv':
        downloadFile(
          exportFormat.data,
          `${finalFilename}.csv`,
          'text/csv'
        );
        break;
      case 'anki':
        downloadFile(
          JSON.stringify(exportFormat.data, null, 2),
          `${finalFilename}.anki.json`,
          'application/json'
        );
        break;
    }
  }

  // Helper methods
  private static escapeCsvField(field: string): string {
    return field.replace(/"/g, '""').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
  }

  private static unescapeCsvField(field: string): string {
    return field.replace(/^"|"$/g, '').replace(/""/g, '"').replace(/\\n/g, '\n').replace(/\\r/g, '\r');
  }

  private static parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    let i = 0;

    while (i < line.length) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i += 2;
        } else {
          inQuotes = !inQuotes;
          i++;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
        i++;
      } else {
        current += char;
        i++;
      }
    }

    result.push(current.trim());
    return result;
  }

  private static generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  private static generateNewId(oldId: string): string {
    return this.generateId();
  }

  private static mapDeckId(oldDeckId: string, oldDecks: any[], newDecks: Deck[]): string {
    const oldDeck = oldDecks.find((d: any) => d.id === oldDeckId);
    if (!oldDeck) return 'default';
    
    const newDeck = newDecks.find(d => d.name === oldDeck.name);
    return newDeck?.id || 'default';
  }

  // Validation methods
  static validateImportFile(file: File): boolean {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'application/json',
      'text/csv',
      'text/plain',
      'application/vnd.ms-excel'
    ];

    if (file.size > maxSize) {
      throw new Error('File size exceeds 10MB limit');
    }

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(json|csv|txt)$/i)) {
      throw new Error('Invalid file type. Only JSON, CSV, and TXT files are supported');
    }

    return true;
  }

  // Get import statistics
  static getImportStats(data: { decks?: Deck[]; flashcards: Flashcard[] }): {
    deckCount: number;
    cardCount: number;
    tagCount: number;
    mediaCount: number;
  } {
    const { decks = [], flashcards } = data;
    
    const uniqueTags = new Set<string>();
    let mediaCount = 0;

    flashcards.forEach(card => {
      card.tags.forEach(tag => uniqueTags.add(tag));
      if (card.front.image || card.front.audio || card.back.image || card.back.audio) {
        mediaCount++;
      }
    });

    return {
      deckCount: decks.length,
      cardCount: flashcards.length,
      tagCount: uniqueTags.size,
      mediaCount
    };
  }
}
