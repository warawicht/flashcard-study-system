import { db } from '@/lib/database';
import { ImportExportService } from '@/lib/import-export';

export class BackupService {
  // Create automatic backup
  static async createAutoBackup(): Promise<void> {
    try {
      const decks = await db.decks.toArray();
      const flashcards = await db.flashcards.toArray();
      const settings = await db.getUserSettings();
      const studySessions = await db.studySessions.toArray();

      const backupData = {
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        type: 'auto-backup',
        data: {
          decks,
          flashcards,
          settings,
          studySessions
        }
      };

      // Store backup in IndexedDB
      await this.storeBackup(backupData);

      // Keep only last 10 backups
      await this.cleanupOldBackups(10);
    } catch (error) {
      console.error('Failed to create automatic backup:', error);
    }
  }

  // Create manual backup
  static async createManualBackup(): Promise<string> {
    try {
      const decks = await db.decks.toArray();
      const flashcards = await db.flashcards.toArray();
      const settings = await db.getUserSettings();
      const studySessions = await db.studySessions.toArray();

      const backupData = {
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        type: 'manual-backup',
        data: {
          decks,
          flashcards,
          settings,
          studySessions
        }
      };

      const backupJson = JSON.stringify(backupData, null, 2);
      
      // Download the backup
      const blob = new Blob([backupJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `flashcard-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      return 'Backup created successfully';
    } catch (error) {
      throw new Error(`Failed to create backup: ${error}`);
    }
  }

  // Restore from backup
  static async restoreFromBackup(file: File): Promise<string> {
    try {
      const text = await file.text();
      const backupData = JSON.parse(text);

      // Validate backup format
      if (!backupData.data || !backupData.data.decks || !backupData.data.flashcards) {
        throw new Error('Invalid backup file format');
      }

      // Clear existing data
      await db.transaction('rw', db.decks, db.flashcards, db.studySessions, db.userSettings, async () => {
        await db.decks.clear();
        await db.flashcards.clear();
        await db.studySessions.clear();
        await db.userSettings.clear();

        // Restore data
        await db.decks.bulkAdd(backupData.data.decks);
        await db.flashcards.bulkAdd(backupData.data.flashcards);
        
        if (backupData.data.studySessions) {
          await db.studySessions.bulkAdd(backupData.data.studySessions);
        }
        
        if (backupData.data.settings) {
          await db.userSettings.add(backupData.data.settings);
        }
      });

      return `Backup restored successfully. Restored ${backupData.data.decks.length} decks and ${backupData.data.flashcards.length} flashcards.`;
    } catch (error) {
      throw new Error(`Failed to restore backup: ${error}`);
    }
  }

  // Get backup history
  static async getBackupHistory(): Promise<Array<{
    id: string;
    timestamp: Date;
    type: string;
    size: number;
  }>> {
    try {
      const backups = await db.table('backups').toArray();
      return backups.map((backup: any) => ({
        id: backup.id,
        timestamp: new Date(backup.timestamp),
        type: backup.type,
        size: JSON.stringify(backup).length
      }));
    } catch (error) {
      console.error('Failed to get backup history:', error);
      return [];
    }
  }

  // Delete backup
  static async deleteBackup(backupId: string): Promise<void> {
    try {
      await db.table('backups').delete(backupId);
    } catch (error) {
      throw new Error(`Failed to delete backup: ${error}`);
    }
  }

  // Setup automatic backups
  static setupAutoBackup(): void {
    // Create backup every day at midnight
    const scheduleBackup = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const msUntilMidnight = tomorrow.getTime() - now.getTime();

      setTimeout(() => {
        this.createAutoBackup();
        scheduleBackup(); // Schedule next backup
      }, msUntilMidnight);
    };

    scheduleBackup();
  }

  // Sync with cloud (placeholder for future implementation)
  static async syncWithCloud(): Promise<string> {
    try {
      // This would integrate with services like:
      // - Google Drive
      // - Dropbox
      // - iCloud
      // - Custom sync service
      
      // For now, just create a local backup
      await this.createAutoBackup();
      return 'Local backup created. Cloud sync coming soon!';
    } catch (error) {
      throw new Error(`Sync failed: ${error}`);
    }
  }

  // Check for conflicts during sync
  static async checkSyncConflicts(): Promise<boolean> {
    try {
      // This would compare local data with cloud data
      // For now, return false (no conflicts)
      return false;
    } catch (error) {
      console.error('Failed to check sync conflicts:', error);
      return false;
    }
  }

  // Resolve sync conflicts
  static async resolveSyncConflicts(strategy: 'local' | 'remote' | 'merge'): Promise<void> {
    try {
      // This would implement conflict resolution strategies
      console.log(`Resolving conflicts with strategy: ${strategy}`);
    } catch (error) {
      throw new Error(`Failed to resolve conflicts: ${error}`);
    }
  }

  // Get backup statistics
  static async getBackupStats(): Promise<{
    totalBackups: number;
    totalSize: number;
    lastBackup: Date | null;
    autoBackupEnabled: boolean;
  }> {
    try {
      const backups = await this.getBackupHistory();
      const totalSize = backups.reduce((sum, backup) => sum + backup.size, 0);
      const lastBackup = backups.length > 0 ? backups[0].timestamp : null;

      return {
        totalBackups: backups.length,
        totalSize,
        lastBackup,
        autoBackupEnabled: true // This would be stored in settings
      };
    } catch (error) {
      console.error('Failed to get backup stats:', error);
      return {
        totalBackups: 0,
        totalSize: 0,
        lastBackup: null,
        autoBackupEnabled: true
      };
    }
  }

  // Private helper methods
  private static async storeBackup(backupData: any): Promise<void> {
    try {
      // Create a table for backups if it doesn't exist
      if (!db.table('backups')) {
        db.version(2).stores({
          ...db.tables.map((table: any) => ({ [table.name]: table.schema })),
          backups: '++id, timestamp, type'
        });
      }

      await db.table('backups').add(backupData);
    } catch (error) {
      console.error('Failed to store backup:', error);
    }
  }

  private static async cleanupOldBackups(keepCount: number): Promise<void> {
    try {
      const backups = await db.table('backups').orderBy('timestamp').reverse().toArray();
      
      if (backups.length > keepCount) {
        const backupsToDelete = backups.slice(keepCount);
        const idsToDelete = backupsToDelete.map((backup: any) => backup.id);
        await db.table('backups').bulkDelete(idsToDelete);
      }
    } catch (error) {
      console.error('Failed to cleanup old backups:', error);
    }
  }

  // Validate backup file
  static validateBackupFile(file: File): boolean {
    const maxSize = 50 * 1024 * 1024; // 50MB
    
    if (file.size > maxSize) {
      throw new Error('Backup file is too large (max 50MB)');
    }

    if (!file.name.endsWith('.json')) {
      throw new Error('Backup file must be a JSON file');
    }

    return true;
  }
}
