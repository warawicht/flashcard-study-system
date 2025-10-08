import React from 'react';
import { useKeyboardShortcuts } from './KeyboardShortcutsProvider';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { Button } from './Button';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KeyboardShortcutsHelp({ isOpen, onClose }: KeyboardShortcutsHelpProps) {
  const { shortcuts } = useKeyboardShortcuts();

  if (!isOpen) return null;

  const shortcutCategories = [
    {
      title: 'Study Session',
      shortcuts: [
        { key: shortcuts.showAnswer, description: 'Show answer' },
        { key: shortcuts.flipCard, description: 'Flip card' },
        { key: shortcuts.rateAgain, description: 'Rate card "Again"' },
        { key: shortcuts.rateHard, description: 'Rate card "Hard"' },
        { key: shortcuts.rateGood, description: 'Rate card "Good"' },
        { key: shortcuts.rateEasy, description: 'Rate card "Easy"' },
        { key: shortcuts.nextCard, description: 'Next card' },
        { key: shortcuts.previousCard, description: 'Previous card' },
        { key: shortcuts.pauseSession, description: 'Pause session' },
        { key: shortcuts.exitSession, description: 'Exit session' },
      ]
    },
    {
      title: 'Navigation',
      shortcuts: [
        { key: 'Ctrl + /', description: 'Show keyboard shortcuts help' },
        { key: 'Ctrl + D', description: 'Toggle dark mode' },
        { key: 'Ctrl + K', description: 'Quick search (coming soon)' },
      ]
    },
    {
      title: 'Card Creation',
      shortcuts: [
        { key: 'Ctrl + Enter', description: 'Save card' },
        { key: 'Ctrl + N', description: 'New card' },
        { key: 'Tab', description: 'Next field' },
        { key: 'Shift + Tab', description: 'Previous field' },
      ]
    },
    {
      title: 'General',
      shortcuts: [
        { key: 'Escape', description: 'Close modal/dialog' },
        { key: 'Enter', description: 'Confirm action' },
        { key: 'Space', description: 'Toggle/Expand (when not in study session)' },
      ]
    }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal max-w-2xl max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Keyboard className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Keyboard Shortcuts</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="modal-content space-y-6">
          {shortcutCategories.map((category) => (
            <Card key={category.title}>
              <CardHeader>
                <CardTitle className="text-base">{category.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {category.shortcuts.map((shortcut, index) => (
                    <div key={index} className="flex items-center justify-between py-1">
                      <span className="text-sm">{shortcut.description}</span>
                      <kbd className="keyboard-shortcut">
                        {shortcut.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          <div className="bg-muted/50 rounded-lg p-4">
            <h3 className="font-medium mb-2">Tips:</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Most shortcuts work anywhere in the application</li>
              <li>• Study session shortcuts only work during active study sessions</li>
              <li>• You can customize shortcuts in Settings (coming soon)</li>
              <li>• Press Ctrl+/ anytime to show this help dialog</li>
            </ul>
          </div>
        </div>

        <div className="modal-footer">
          <Button onClick={onClose}>
            Got it!
          </Button>
        </div>
      </div>
    </div>
  );
}
