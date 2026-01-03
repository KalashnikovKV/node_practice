import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getService, SERVICE_IDS } from '../container/setup';
import { BackupService } from '../services/BackupService';
import { ValidationError } from '../errors/AppError';

export const backupController = {
  create: asyncHandler(async (_req: Request, res: Response) => {
    const backupService = getService<BackupService>(SERVICE_IDS.BackupService);
    await backupService.performBackup();
    
    res.json({
      message: 'Backup created successfully',
      status: backupService.getStatus()
    });
  }),

  start: asyncHandler(async (_req: Request, res: Response) => {
    const backupService = getService<BackupService>(SERVICE_IDS.BackupService);
    backupService.start();
    
    res.json({
      message: 'Backup service started',
      status: backupService.getStatus()
    });
  }),

  stop: asyncHandler(async (_req: Request, res: Response) => {
    const backupService = getService<BackupService>(SERVICE_IDS.BackupService);
    backupService.stop();
    
    res.json({
      message: 'Backup service stopped',
      status: backupService.getStatus()
    });
  }),

  getStatus: asyncHandler(async (_req: Request, res: Response) => {
    const backupService = getService<BackupService>(SERVICE_IDS.BackupService);
    const status = backupService.getStatus();
    const backups = await backupService.getBackupList();
    
    const latestBackup = backups.length > 0 
      ? backups[0].fileName
      : null;
    
    res.json({
      status,
      backupFilesCount: backups.length,
      latestBackup
    });
  }),

  getList: asyncHandler(async (_req: Request, res: Response) => {
    const backupService = getService<BackupService>(SERVICE_IDS.BackupService);
    const backups = await backupService.getBackupList();
    
    res.json({
      backups
    });
  }),

  getContent: asyncHandler(async (req: Request, res: Response) => {
    const { fileName } = req.params;
    const backupService = getService<BackupService>(SERVICE_IDS.BackupService);
    
    if (!fileName.endsWith('.backup.json')) {
      throw new ValidationError('Invalid file name', { message: 'File must be a backup file' });
    }
    
    const content = await backupService.getBackupContent(fileName);
    
    res.json({
      fileName,
      content
    });
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    const { fileName } = req.params;
    const backupService = getService<BackupService>(SERVICE_IDS.BackupService);
    
    await backupService.deleteBackup(fileName);
    
    res.json({
      message: 'Backup deleted successfully',
      fileName
    });
  })
};

