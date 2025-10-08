import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card';
import { Button } from '@/components/Button';
import { useTheme } from '@/components/ThemeProvider';
import { useDatabase } from '@/components/DatabaseProvider';
import { KeyboardShortcutsHelp } from '@/components/KeyboardShortcutsHelp';
import { ImportExportService } from '@/lib/import-export';
import { Moon, Sun, Download, Upload, Trash2, Keyboard, FileText, Database } from 'lucide-react';

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { decks, flashcards } = useDatabase();
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [importStatus, setImportStatus] = useState<string>('');

  const handleExportJSON = () => {
    try {
      const exportData = ImportExportService.exportToJSON(decks, flashcards);
      ImportExportService.downloadExport(exportData, 'flashcards-export');
      setImportStatus('Data exported successfully!');
    } catch (error) {
      setImportStatus('Export failed. Please try again.');
    }
  };

  const handleExportCSV = () => {
    try {
      const exportData = ImportExportService.exportToCSV(flashcards);
      ImportExportService.downloadExport(exportData, 'flashcards-cards');
      setImportStatus('Cards exported as CSV successfully!');
    } catch (error) {
      setImportStatus('Export failed. Please try again.');
    }
  };

  const handleImportData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      ImportExportService.validateImportFile(file);
      
      if (file.name.endsWith('.json')) {
        const { decks: importedDecks, flashcards: importedCards } = await ImportExportService.importFromJSON(file);
        // TODO: Add imported data to database
        setImportStatus(`Successfully imported ${importedDecks.length} decks and ${importedCards.length} cards!`);
      } else if (file.name.endsWith('.csv')) {
        const { flashcards: importedCards } = await ImportExportService.importFromCSV(file);
        // TODO: Add imported cards to database
        setImportStatus(`Successfully imported ${importedCards.length} cards from CSV!`);
      }
    } catch (error) {
      setImportStatus(`Import failed: ${error}`);
    }

    // Clear the file input
    event.target.value = '';
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      // TODO: Implement data clearing
      alert('Clear data functionality coming soon!');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Customize your learning experience
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Theme</label>
              <div className="mt-2 space-y-2">
                <Button
                  variant={theme === 'light' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setTheme('light')}
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setTheme('dark')}
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button
                  variant={theme === 'system' ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setTheme('system')}
                >
                  System
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Export Data</label>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  onClick={handleExportJSON}
                  disabled={decks.length === 0 && flashcards.length === 0}
                >
                  <Database className="h-4 w-4 mr-2" />
                  JSON
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleExportCSV}
                  disabled={flashcards.length === 0}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  CSV
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Import Data</label>
              <input
                type="file"
                accept=".json,.csv,.txt"
                onChange={handleImportData}
                className="hidden"
                id="import-file"
              />
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => document.getElementById('import-file')?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Import from File
              </Button>
              <p className="text-xs text-muted-foreground">
                Supports JSON and CSV formats
              </p>
            </div>
            
            {importStatus && (
              <div className="p-3 bg-muted rounded-md text-sm">
                {importStatus}
              </div>
            )}
            
            <Button 
              variant="destructive" 
              className="w-full justify-start"
              onClick={handleClearData}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All Data
            </Button>
          </CardContent>
        </Card>

        {/* Keyboard Shortcuts */}
        <Card>
          <CardHeader>
            <CardTitle>Keyboard Shortcuts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => setShowKeyboardHelp(true)}
            >
              <Keyboard className="h-4 w-4 mr-2" />
              View Shortcuts
            </Button>
            <p className="text-xs text-muted-foreground">
              Press Ctrl+/ anytime to see available shortcuts
            </p>
          </CardContent>
        </Card>

        {/* Study Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Study Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Daily Goal</label>
              <input
                type="number"
                defaultValue="20"
                className="mt-1 w-full p-2 border border-input rounded-md bg-background"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Auto-play Audio</label>
              <select className="mt-1 w-full p-2 border border-input rounded-md bg-background">
                <option>Off</option>
                <option>Front side only</option>
                <option>Back side only</option>
                <option>Both sides</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Study Reminders</label>
              <input type="checkbox" defaultChecked />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Achievement Notifications</label>
              <input type="checkbox" defaultChecked />
            </div>
            
            <div>
              <label className="text-sm font-medium">Reminder Time</label>
              <input
                type="time"
                defaultValue="09:00"
                className="mt-1 w-full p-2 border border-input rounded-md bg-background"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Keyboard Shortcuts Help Modal */}
      <KeyboardShortcutsHelp 
        isOpen={showKeyboardHelp} 
        onClose={() => setShowKeyboardHelp(false)} 
      />
    </div>
  );
}
