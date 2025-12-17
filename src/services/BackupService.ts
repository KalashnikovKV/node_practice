import { promises as fs } from 'fs';
import path from 'path';
import { StudentService } from './StudentService';
import { logger } from '../utils/logger';
import { AppError, ValidationError, NotFoundError } from '../errors/AppError';

export class BackupService {
  private studentService: StudentService;
  private backupDir: string;
  private intervalMs: number;
  private intervalId: NodeJS.Timeout | null = null;
  private isBackupInProgress: boolean = false;
  private pendingIntervalsCount: number = 0;
  private readonly maxPendingIntervals: number = 3;

  constructor(studentService: StudentService, backupDir: string = 'backups', intervalMs: number = 30000) {
    this.studentService = studentService;
    this.backupDir = path.join(process.cwd(), backupDir);
    this.intervalMs = intervalMs;
  }

  private async ensureBackupDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.backupDir, { recursive: true });
    } catch (error) {
      logger.error('Failed to create backup directory', { error });
      throw error;
    }
  }

  private generateBackupFileName(): string {
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, '-');
    return path.join(this.backupDir, `${timestamp}.backup.json`);
  }

  async performBackup(): Promise<void> {
    if (this.isBackupInProgress) {
      this.pendingIntervalsCount++;
      
      if (this.pendingIntervalsCount >= this.maxPendingIntervals) {
        const error = new AppError(`Backup operation timeout: ${this.maxPendingIntervals} pending intervals exceeded`, 408);
        logger.error('Backup timeout', { pendingIntervals: this.pendingIntervalsCount });
        throw error;
      }
      
      logger.warn('Backup skipped: previous operation still in progress', { 
        pendingIntervals: this.pendingIntervalsCount 
      });
      return;
    }

    this.isBackupInProgress = true;
    this.pendingIntervalsCount = 0;

    try {
      await this.ensureBackupDirectory();
      
      const students = await this.studentService.getAllStudents();
      const backupFilePath = this.generateBackupFileName();
      
      await fs.writeFile(backupFilePath, JSON.stringify(students, null, 2), 'utf-8');
      
      logger.info('Backup created successfully', {
        filePath: backupFilePath,
        studentsCount: students.length
      });
    } catch (error) {
      logger.error('Backup failed', { error });
      throw error;
    } finally {
      this.isBackupInProgress = false;
    }
  }

  start(): void {
    if (this.intervalId !== null) {
      logger.warn('Backup already running');
      return;
    }

    logger.info('Starting backup service', { intervalMs: this.intervalMs });
    
    this.performBackup().catch(err => {
      logger.error('Initial backup failed', { error: err });
    });

    this.intervalId = setInterval(() => {
      this.performBackup().catch(err => {
        logger.error('Periodic backup failed', { error: err });
      });
    }, this.intervalMs);
  }

  stop(): void {
    if (this.intervalId === null) {
      logger.warn('Backup is not running');
      return;
    }

    clearInterval(this.intervalId);
    this.intervalId = null;
    logger.info('Backup service stopped');
  }

  getStatus(): { running: boolean; intervalMs: number; isBackupInProgress: boolean } {
    return {
      running: this.intervalId !== null,
      intervalMs: this.intervalMs,
      isBackupInProgress: this.isBackupInProgress
    };
  }

  async getBackupContent(fileName: string): Promise<any> {
    try {
      const filePath = path.join(this.backupDir, fileName);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (error: any) {
      logger.error('Failed to read backup file', { error, fileName });
      if (error.code === 'ENOENT') {
        throw new NotFoundError('Backup file', fileName);
      }
      throw new AppError(`Failed to read backup file: ${error.message}`, 500);
    }
  }

  async getBackupList(): Promise<Array<{ fileName: string; size: number; date: string }>> {
    try {
      await this.ensureBackupDirectory();
      const files = await fs.readdir(this.backupDir);
      const backupFiles = files.filter(file => file.endsWith('.backup.json'));
      
      const backups = await Promise.all(
        backupFiles.map(async (file) => {
          const filePath = path.join(this.backupDir, file);
          const stats = await fs.stat(filePath);
          return {
            fileName: file,
            size: stats.size,
            date: stats.mtime.toISOString()
          };
        })
      );

      return backups.sort((a, b) => b.date.localeCompare(a.date));
    } catch (error) {
      logger.error('Failed to read backup list', { error });
      return [];
    }
  }

  async deleteBackup(fileName: string): Promise<void> {
    try {
      if (!fileName.endsWith('.backup.json')) {
        throw new ValidationError('Invalid file name: must be a backup file');
      }

      const filePath = path.join(this.backupDir, fileName);
      
      await fs.access(filePath);
      
      await fs.unlink(filePath);
      
      logger.info('Backup file deleted', { fileName });
    } catch (error: any) {
      logger.error('Failed to delete backup file', { error, fileName });
      if (error instanceof ValidationError) {
        throw error;
      }
      if (error.code === 'ENOENT') {
        throw new NotFoundError('Backup file', fileName);
      }
      throw new AppError(`Failed to delete backup file: ${error.message}`, 500);
    }
  }
}

