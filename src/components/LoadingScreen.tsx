import React from 'react';
import { Brain } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Brain className="w-8 h-8 text-primary-foreground animate-pulse" />
            </div>
            <div className="absolute inset-0 w-16 h-16 bg-primary rounded-full animate-ping opacity-20" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Flashcard Study System</h1>
          <p className="text-muted-foreground">Loading your learning data...</p>
        </div>
        <div className="w-64 h-2 bg-muted rounded-full overflow-hidden mx-auto">
          <div className="h-full bg-primary rounded-full animate-slide-up" style={{ 
            animation: 'slideUp 1.5s ease-out infinite',
            width: '60%',
            marginLeft: '-60%',
            animationDelay: '0.2s'
          }} />
        </div>
      </div>
    </div>
  );
}
