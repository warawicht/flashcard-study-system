import { useEffect, useCallback } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { useKeyboardShortcuts } from '@/components/KeyboardShortcutsProvider';

export function useKeyboardShortcutsForStudy(
  onShowAnswer: () => void,
  onRateAgain: () => void,
  onRateHard: () => void,
  onRateGood: () => void,
  onRateEasy: () => void,
  onFlipCard: () => void,
  onNextCard: () => void,
  onPreviousCard: () => void,
  onPauseSession: () => void,
  onExitSession: () => void
) {
  const { shortcuts } = useKeyboardShortcuts();

  // Show answer
  useHotkeys(shortcuts.showAnswer, onShowAnswer, {
    preventDefault: true,
    enableOnFormTags: false
  });

  // Rating shortcuts
  useHotkeys(shortcuts.rateAgain, onRateAgain, {
    preventDefault: true,
    enableOnFormTags: false
  });

  useHotkeys(shortcuts.rateHard, onRateHard, {
    preventDefault: true,
    enableOnFormTags: false
  });

  useHotkeys(shortcuts.rateGood, onRateGood, {
    preventDefault: true,
    enableOnFormTags: false
  });

  useHotkeys(shortcuts.rateEasy, onRateEasy, {
    preventDefault: true,
    enableOnFormTags: false
  });

  // Navigation shortcuts
  useHotkeys(shortcuts.flipCard, onFlipCard, {
    preventDefault: true,
    enableOnFormTags: false
  });

  useHotkeys(shortcuts.nextCard, onNextCard, {
    preventDefault: true,
    enableOnFormTags: false
  });

  useHotkeys(shortcuts.previousCard, onPreviousCard, {
    preventDefault: true,
    enableOnFormTags: false
  });

  // Session control
  useHotkeys(shortcuts.pauseSession, onPauseSession, {
    preventDefault: true,
    enableOnFormTags: false
  });

  useHotkeys(shortcuts.exitSession, onExitSession, {
    preventDefault: true,
    enableOnFormTags: false
  });
}

export function useKeyboardShortcutsForGlobal() {
  const { shortcuts } = useKeyboardShortcuts();

  // Global shortcuts
  useHotkeys('ctrl+/', () => {
    // Show keyboard shortcuts help
    const helpContent = `
Keyboard Shortcuts:

Study Session:
  Space - Show answer
  1 - Rate "Again"
  2 - Rate "Hard" 
  3 - Rate "Good"
  4 - Rate "Easy"
  F - Flip card
  N - Next card
  P - Previous card
  Escape - Pause/Exit session

Global:
  Ctrl+/ - Show this help
  Ctrl+D - Toggle dark mode
    `;
    alert(helpContent);
  }, {
    preventDefault: true,
    enableOnFormTags: false
  });

  // Theme toggle
  useHotkeys('ctrl+d', () => {
    document.documentElement.classList.toggle('dark');
  }, {
    preventDefault: true,
    enableOnFormTags: false
  });
}
