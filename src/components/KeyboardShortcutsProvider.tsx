import React, { createContext, useContext, useEffect, useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { KeyboardShortcuts } from '@/types';

interface KeyboardShortcutsContextType {
  shortcuts: KeyboardShortcuts;
  registerShortcut: (action: string, keys: string, callback: () => void) => void;
  unregisterShortcut: (action: string) => void;
}

const KeyboardShortcutsContext = createContext<KeyboardShortcutsContextType | undefined>(undefined);

const defaultShortcuts: KeyboardShortcuts = {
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
};

export function KeyboardShortcutsProvider({ children }: { children: React.ReactNode }) {
  const [registeredCallbacks, setRegisteredCallbacks] = useState<Map<string, () => void>>(new Map());

  const registerShortcut = (action: string, keys: string, callback: () => void) => {
    setRegisteredCallbacks(prev => new Map(prev).set(action, callback));
  };

  const unregisterShortcut = (action: string) => {
    setRegisteredCallbacks(prev => {
      const newMap = new Map(prev);
      newMap.delete(action);
      return newMap;
    });
  };

  // Register global shortcuts
  useHotkeys('ctrl+/', (e) => {
    e.preventDefault();
    // Show keyboard shortcuts help
    console.log('Keyboard shortcuts help');
  }, {
    enableOnFormTags: true
  });

  useHotkeys('ctrl+d', (e) => {
    e.preventDefault();
    // Toggle dark mode
    document.documentElement.classList.toggle('dark');
  }, {
    enableOnFormTags: false
  });

  return (
    <KeyboardShortcutsContext.Provider value={{
      shortcuts: defaultShortcuts,
      registerShortcut,
      unregisterShortcut
    }}>
      {children}
    </KeyboardShortcutsContext.Provider>
  );
}

export function useKeyboardShortcuts() {
  const context = useContext(KeyboardShortcutsContext);
  if (context === undefined) {
    throw new Error('useKeyboardShortcuts must be used within a KeyboardShortcutsProvider');
  }
  return context;
}
