import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/components/ThemeProvider';
import { KeyboardShortcutsProvider } from '@/components/KeyboardShortcutsProvider';
import { DatabaseProvider } from '@/components/DatabaseProvider';
import { Layout } from '@/components/Layout';
import { Dashboard } from '@/pages/Dashboard';
import { Decks } from '@/pages/Decks';
import { StudySession } from '@/pages/StudySession';
import { CreateCard } from '@/pages/CreateCard';
import { Settings } from '@/pages/Settings';
import { Statistics } from '@/pages/Statistics';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { UserSettings, Theme } from '@/types';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [theme, setTheme] = useState<Theme>(Theme.SYSTEM);

  useEffect(() => {
    // Initialize app and load user settings
    const initializeApp = async () => {
      try {
        // This would typically load from your database or API
        const savedTheme = localStorage.getItem('theme') as Theme || Theme.SYSTEM;
        setTheme(savedTheme);
        
        // Simulate initialization delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement;
    
    if (theme === Theme.DARK) {
      root.classList.add('dark');
    } else if (theme === Theme.LIGHT) {
      root.classList.remove('dark');
    } else {
      // System theme
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? Theme.DARK : Theme.LIGHT;
      if (systemTheme === Theme.DARK) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme} setTheme={setTheme}>
        <KeyboardShortcutsProvider>
          <DatabaseProvider>
            <Router>
              <Layout>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/decks" element={<Decks />} />
                  <Route path="/study/:deckId" element={<StudySession />} />
                  <Route path="/create" element={<CreateCard />} />
                  <Route path="/create/:deckId" element={<CreateCard />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/statistics" element={<Statistics />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Layout>
            </Router>
          </DatabaseProvider>
        </KeyboardShortcutsProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
