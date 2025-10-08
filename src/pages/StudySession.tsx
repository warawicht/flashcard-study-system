import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDatabase } from '@/components/DatabaseProvider';
import { Button } from '@/components/Button';
import { Card, CardContent } from '@/components/Card';
import { ConfidenceLevel } from '@/types';
import { useKeyboardShortcutsForStudy } from '@/hooks/useKeyboardShortcuts';
import { ArrowLeft, RotateCcw, Volume2, Eye, EyeOff } from 'lucide-react';

export function StudySession() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const { flashcards, decks } = useDatabase();
  
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    totalCards: 0,
    correctAnswers: 0,
    startTime: new Date(),
    cardStartTime: new Date()
  });

  const deck = decks.find(d => d.id === deckId);
  const deckCards = flashcards.filter(card => card.deckId === deckId);
  const currentCard = deckCards[currentCardIndex];

  useEffect(() => {
    if (!deck) {
      navigate('/decks');
      return;
    }

    setSessionStats(prev => ({
      ...prev,
      totalCards: deckCards.length
    }));
  }, [deck, deckCards.length, navigate]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleRating = async (confidence: ConfidenceLevel) => {
    if (!currentCard) return;

    // TODO: Implement spaced repetition logic
    const timeSpent = Math.floor((Date.now() - sessionStats.cardStartTime.getTime()) / 1000);
    
    // Update stats
    setSessionStats(prev => ({
      ...prev,
      correctAnswers: confidence >= ConfidenceLevel.GOOD ? prev.correctAnswers + 1 : prev.correctAnswers,
      cardStartTime: new Date()
    }));

    // Move to next card
    if (currentCardIndex < deckCards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
    } else {
      // Session completed
      navigate('/decks', { 
        state: { 
          sessionCompleted: true,
          stats: sessionStats 
        } 
      });
    }
  };

  const handleExit = () => {
    if (window.confirm('Are you sure you want to exit this study session?')) {
      navigate('/decks');
    }
  };

  // Set up keyboard shortcuts
  useKeyboardShortcutsForStudy(
    handleFlip,
    () => handleRating(ConfidenceLevel.AGAIN),
    () => handleRating(ConfidenceLevel.HARD),
    () => handleRating(ConfidenceLevel.GOOD),
    () => handleRating(ConfidenceLevel.EASY),
    handleFlip,
    () => {
      if (currentCardIndex < deckCards.length - 1) {
        setCurrentCardIndex(prev => prev + 1);
        setIsFlipped(false);
      }
    },
    () => {
      if (currentCardIndex > 0) {
        setCurrentCardIndex(prev => prev - 1);
        setIsFlipped(false);
      }
    },
    () => {
      // Pause functionality (placeholder)
      console.log('Session paused');
    },
    handleExit
  );

  if (!deck || deckCards.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12 space-y-4">
          <h2 className="text-2xl font-semibold">No cards available</h2>
          <p className="text-muted-foreground">
            This deck doesn't have any cards to study.
          </p>
          <Button onClick={() => navigate('/decks')}>
            Back to Decks
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={handleExit}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Exit
            </Button>
            <div>
              <h1 className="text-xl font-semibold">{deck.name}</h1>
              <p className="text-sm text-muted-foreground">
                Card {currentCardIndex + 1} of {deckCards.length}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span>Correct: {sessionStats.correctAnswers}/{sessionStats.totalCards}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentCardIndex + 1) / deckCards.length) * 100}%` }}
          />
        </div>

        {/* Flashcard */}
        <div className="flex justify-center">
          <div className="flashcard" onClick={handleFlip}>
            <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>
              {/* Front of card */}
              <div className="flashcard-face flashcard-front">
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground uppercase tracking-wide">
                    Front
                  </div>
                  <div className="text-lg font-medium">
                    {currentCard?.front.text}
                  </div>
                  {currentCard?.front.image && (
                    <img 
                      src={currentCard.front.image} 
                      alt="Card front" 
                      className="max-w-xs max-h-48 mx-auto rounded-lg"
                    />
                  )}
                  {currentCard?.front.audio && (
                    <Button variant="ghost" size="sm">
                      <Volume2 className="h-4 w-4 mr-2" />
                      Play Audio
                    </Button>
                  )}
                </div>
              </div>

              {/* Back of card */}
              <div className="flashcard-face flashcard-back">
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground uppercase tracking-wide">
                    Back
                  </div>
                  <div className="text-lg font-medium">
                    {currentCard?.back.text}
                  </div>
                  {currentCard?.back.image && (
                    <img 
                      src={currentCard.back.image} 
                      alt="Card back" 
                      className="max-w-xs max-h-48 mx-auto rounded-lg"
                    />
                  )}
                  {currentCard?.back.audio && (
                    <Button variant="ghost" size="sm">
                      <Volume2 className="h-4 w-4 mr-2" />
                      Play Audio
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="text-center text-sm text-muted-foreground">
          {!isFlipped ? (
            <div className="flex items-center justify-center space-x-2">
              <EyeOff className="h-4 w-4" />
              <span>Click card to reveal answer</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <Eye className="h-4 w-4" />
              <span>How well did you know this?</span>
            </div>
          )}
        </div>

        {/* Rating Buttons */}
        {isFlipped && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => handleRating(ConfidenceLevel.AGAIN)}
              className="confidence-button confidence-again"
            >
              <div className="font-semibold">Again</div>
              <div className="text-xs opacity-90">Start over</div>
            </button>
            
            <button
              onClick={() => handleRating(ConfidenceLevel.HARD)}
              className="confidence-button confidence-hard"
            >
              <div className="font-semibold">Hard</div>
              <div className="text-xs opacity-90">Difficult</div>
            </button>
            
            <button
              onClick={() => handleRating(ConfidenceLevel.GOOD)}
              className="confidence-button confidence-good"
            >
              <div className="font-semibold">Good</div>
              <div className="text-xs opacity-90">Correct</div>
            </button>
            
            <button
              onClick={() => handleRating(ConfidenceLevel.EASY)}
              className="confidence-button confidence-easy"
            >
              <div className="font-semibold">Easy</div>
              <div className="text-xs opacity-90">Perfect</div>
            </button>
          </div>
        )}

        {/* Keyboard Shortcuts Hint */}
        <div className="text-center text-xs text-muted-foreground">
          <p>Press Space to show answer • 1-4 to rate • F to flip card</p>
        </div>
      </div>
    </div>
  );
}
